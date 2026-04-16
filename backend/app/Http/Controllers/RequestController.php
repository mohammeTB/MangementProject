<?php

namespace App\Http\Controllers;

use App\Mail\WelcomeUserMail;
use App\Models\Contract;
use App\Models\Request as ModelsRequest;
use App\Models\Role;
use App\Models\User;
use App\Notifications\ContractGeneratedNotification;
use App\Notifications\NewHiringRequest;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use App\Services\ProjectService;
use Illuminate\Support\Facades\Log;

class RequestController extends Controller
{
    private function getAdmin(){
        $admin = User::whereHas('role', function($query) {
                $query->where('name', 'admin');
        })->first();
        if (!$admin) {
            Log::error("Admin role not found in the database. Please run seeders.");
        }
        return $admin;
    }
    // (done)
    public function submitHiring(Request $request) {
        $validated = $request->validate([
            'reason' => 'required|string|max:500',
            'payload.name' => 'required|string|max:255',
            'payload.email' => [
                'required', 
                'email', 
                'unique:users,email',
                function ($attribute, $value, $fail) {
                    if (ModelsRequest::where('type', 'hiring')
                        ->where('payload->email', $value)
                        ->where('status', 'pending')->exists()) {
                        $fail('A hiring request for this email is already under review.');
                    }
                },
            ],
            'payload.speciality' => 'required|string|in:developpment,design',
            'payload.role_id' => 'required|in:3,4',
            'payload.cv_link' => 'required|url',
        ]);
        $admin = $this->getAdmin();
        if (!$admin) {
            return response()->json(['error' => 'Admin account not found'], 404);
        }
        $safePayload = [
            'name' => $validated['payload']['name'],
            'email' => $validated['payload']['email'],
            'speciality' => $validated['payload']['speciality'],
            'role_id' => $validated['payload']['role_id'],
            'cv_link' => $validated['payload']['cv_link'],
        ];
        $req = ModelsRequest::create([
            'receiver_id' => $admin->id,
            'sender_id' => null,
            'reason' => $validated['reason'],
            'payload' => $safePayload,
            'type' => 'hiring',
            'status' => 'pending',
        ]);
        $admin->notify(new NewHiringRequest($req));
        return response()->json([
            'message' => 'Request sent successfully and Admin notified',
            'request' => $req
        ]);
    }
    // approve hiring
    public function approveHiring(Request $request, $id)
    {
        $admin = $request->user();
        $hiringRequest = ModelsRequest::where('id', $id)
            ->where('type', 'hiring')
            ->where('status', 'pending')
        ->firstOrFail();
        return DB::transaction(function () use ($hiringRequest, $admin, $id) {
            $temporaryPassword = \Illuminate\Support\Str::random(12);
            $data = $hiringRequest->payload;
            if (!in_array($data['role_id'], [3, 4])) {
                throw new \Exception("Invalid Role Assignment.");
            }
            $user = User::create([
                'name'     => $data['name'],
                'email'    => $data['email'],
                'password' => bcrypt($temporaryPassword), 
                'role_id'  => $data['role_id'],
                'status'   => 'active',
            ]);
            $userRole = Role::findOrFail($user->role_id);
            $salary = $userRole->base_salary;
            if ($salary <= 0) {
                throw new \Exception("Base salary for this role is not defined.");
            }
            $contract = Contract::create([
                'monthly_salary' => $salary,
                'start_date' => now()->toDateString(), 
                'user_id'  => $user->id,
                'status'   => 'active',
                'speciality'   => $data['speciality'],
            ]);
            $user->update(['salary' => $salary]);
            $hiringRequest->update([
                'status' => 'approved'
            ]);
            Mail::to($user->email)->send(new WelcomeUserMail($user, $temporaryPassword));
            $user->notify(new NewHiringRequest($user, 'welcome_user'));
            $user->notify(new ContractGeneratedNotification($contract));
            $admin->unreadNotifications()
                ->where('data->request_id', (int)$id)
                ->update(['read_at' => now()]);
            return response()->json([
                'success' => true,
                'message' => 'User approved successfully & Notifications sent.',
                'user_id' => $user->id
            ], 200);
        });
    }
    // reject hiring
    public function rejectHiring(Request $request, $id)
    {
        $admin = $request->user();
        $hiringRequest = ModelsRequest::where('id', $id)
            ->where('type', 'hiring')
            ->where('status', 'pending')
            ->firstOrFail();
        $hiringRequest->update([
            'status' => 'rejected'
        ]);
        $admin->unreadNotifications()
            ->where('data->request_id', $id)
            ->update(['read_at' => now()]);
        return response()->json([
            'success' => true,
            'message' => 'Hiring request rejected and notification cleared.',
        ], 200);
    }
    // demande upadate_info
    public function submitUpdatingInfo(Request $request) {
        $user = $request->user();
        if ($user->status != 'active') {
            return response()->json([
                'message' => "Cannot update info, you are {$user->status}."
            ], 400);
        }
        $exists = ModelsRequest::where('sender_id', $user->id)
            ->where('type', 'update_info')
            ->where('status', 'pending')
            ->exists();
        if ($exists) return response()->json(['message' => 'You already have a pending request.'], 400);
        $id = $user->id;
        $validated = $request->validate([
            'reason' => 'required|string',
            'payload.name' => 'required|string',
        ]);
        $admin = $this->getAdmin();
        if (!$admin) {
            return response()->json(['error' => 'Admin account not found'], 404);
        }
        $req = ModelsRequest::create([
            'receiver_id' => $admin->id,
            'sender_id' => $id,
            'reason' => $validated['reason'],
            'payload' => $validated['payload'],
            'type' => 'update_info',
            'status' => 'pending',
        ]);
        $admin->notify(new NewHiringRequest($req,'submit_update'));
        return response()->json([
            'message' => 'Request sent successfully and Admin notified',
            'request' => $req
        ]);
    }
    // approve UpdateInfo
    public function approveUpdateInfo(Request $request, $id)
    {
        $admin = $request->user();
        $updateRequest = ModelsRequest::where('id', $id)
            ->where('type', 'update_info')
            ->where('status', 'pending')
            ->firstOrFail();
        $updateRequest->update([
            'status' => 'approved'
        ]);
        $user = User::find($updateRequest->sender_id);
        $user->notify(new NewHiringRequest($user, 'approve_update'));
        $admin->unreadNotifications()
            ->where('data->request_id', $id)
            ->update(['read_at' => now()]);
        return response()->json([
            'success' => true,
            'message' => 'Permission granted. User can now edit their info.',
        ], 200);
    }
    // reject UpdateInfo
    public function rejectUpdateInfo(Request $request, $id)
    {
        $admin = $request->user();
        $updateRequest = ModelsRequest::where('id', $id)
            ->where('type', 'update_info')
            ->where('status', 'pending')
            ->firstOrFail();
        $updateRequest->update([
            'status' => 'rejected'
        ]);
        $user = User::find($updateRequest->sender_id);
        $user->notify(new NewHiringRequest($user, 'reject_update'));
        $admin->unreadNotifications()
            ->where('data->request_id', $id)
            ->update(['read_at' => now()]);
        return response()->json([
            'success' => true,
            'message' => 'User can not edit their info.',
        ], 200);
    }
    // demande leave
    public function submitLeave(Request $request) {
        $user = $request->user();
        $id = $user->id;
        if ($user->status != 'active') {
            return response()->json([
                'message' => "Cannot Leave, you are {$user->status}."
            ], 400);
        }
        $validated = $request->validate([
            'reason' => 'required|string',
            'payload.name' => 'required|string',
            'payload.start_date' => 'required|date|after_or_equal:today',
            'payload.end_date' => 'required|date|after:payload.start_date',
        ]);
        $start = \Carbon\Carbon::parse($validated['payload']['start_date']);
        $end = \Carbon\Carbon::parse($validated['payload']['end_date']);
        $daysRequested = $start->diffInDays($end) + 1;
        $isOverlapping = ModelsRequest::where('sender_id', $user->id)
        ->where('type', 'leave')
        ->whereIn('status', ['pending', 'approved'])
        ->where(function ($query) use ($validated) {
            $query->whereBetween('payload->start_date', [$validated['payload']['start_date'], $validated['payload']['end_date']])
                ->orWhereBetween('payload->end_date', [$validated['payload']['start_date'], $validated['payload']['end_date']]);
        })->exists();
        if ($isOverlapping) {
            return response()->json(['message' => "You already have a leave request during this period."], 400);
        }
        $safePayload = [
            'name' => $user->name,
            'start_date' => $validated['payload']['start_date'],
            'end_date' => $validated['payload']['end_date'],
            'days' => $daysRequested
        ];
        $admin = $this->getAdmin();
        if (!$admin) {
            return response()->json(['error' => 'Admin account not found'], 404);
        }
        $req = ModelsRequest::create([
            'receiver_id' => $admin->id,
            'sender_id' => $id,
            'reason' => $validated['reason'],
            'payload' => $safePayload,
            'type' => 'leave',
            'status' => 'pending',
        ]);
        $admin->notify(new NewHiringRequest($req,'submit_leave'));
        return response()->json([
            'message' => 'Request sent successfully and Admin notified',
            'days_requested' => $daysRequested,
            'request' => $req
        ]);
    }
    // approve UpdateInfo
    public function approveLeave(Request $request, $id)
    {
        $admin = $request->user();
        $updateRequest = ModelsRequest::where('id', $id)
            ->where('type', 'leave')
            ->where('status', 'pending')
            ->firstOrFail();
        $user = User::find($updateRequest->sender_id);
        if ($user->status == 'in_work') {
            return response()->json([
                'message' => "Cannot approve: User is still {$user->status}."
            ], 400);
        }
        if ($user->role_id == 4) {
            $hasActiveTasks = $user->tasks()->where('status', '!=', 'done')->exists();
            if ($hasActiveTasks) {
                return response()->json([
                    'message' => 'Cannot approve: Employee has pending tasks in their project.'
                ], 400);
            }
        }
        if ($user->role_id == 3) {
            $hasActiveProjects = $user->projectAsChef()->where('status', '!=', 'completed')->exists();
            if ($hasActiveProjects) {
                return response()->json([
                    'message' => 'Cannot approve: Chef still has an active (not completed) project.'
                ], 400);
            }
        }
        $updateRequest->update([
            'status' => 'approved'
        ]);
        $user->notify(new NewHiringRequest($user, 'approve_leave'));
        $user->update(['status'=>'on_leave']);
        $admin->unreadNotifications()
            ->where('data->request_id', $id)
            ->update(['read_at' => now()]);
        return response()->json([
            'success' => true,
            'message' => 'Permission granted. User can now leave.',
        ], 200);
    }
    // reject leave
    public function rejectLeave(Request $request, $id)
    {
        $admin = $request->user();
        $updateRequest = ModelsRequest::where('id', $id)
            ->where('type', 'leave')
            ->where('status', 'pending')
            ->firstOrFail();
        $updateRequest->update([
            'status' => 'rejected'
        ]);
        $user = User::find($updateRequest->sender_id);
        $user->notify(new NewHiringRequest($user, 'reject_leave'));
        $admin->unreadNotifications()
            ->where('data->request_id', $id)
            ->update(['read_at' => now()]);
        return response()->json([
            'success' => true,
            'message' => 'User can not leave.',
        ], 200);
    }
    // demande termination
    public function submitTermination(Request $request) {
        $user = $request->user();
        if ($user->status != 'active') {
            return response()->json([
                'message' => "Cannot Leave, you are {$user->status}."
            ], 400);
        }
        $id = $user->id;
        $validated = $request->validate([
            'reason' => 'required|string',
            'payload.name' => 'required|string',
        ]);
        $admin = $this->getAdmin();
        if (!$admin) {
            return response()->json(['error' => 'Admin account not found'], 404);
        }
        $alreadySubmitted = ModelsRequest::where('sender_id', $user->id)
        ->where('type', 'termination')
        ->where('status', 'pending')
        ->exists();
        if ($alreadySubmitted) {
            return response()->json(['message' => "You already have a pending termination request."], 400);
        }
        $req = ModelsRequest::create([
            'receiver_id' => $admin->id,
            'sender_id' => $id,
            'reason' => $validated['reason'],
            'payload' => $validated['payload'],
            'type' => 'termination',
            'status' => 'pending',
        ]);
        $admin->notify(new NewHiringRequest($req,"submit_termination"));
        return response()->json([
            'message' => 'Request sent successfully and Admin notified',
            'request' => $req
        ]);
    }
    // approve termination
    public function approveTermination(Request $request, $id)
    {
        $admin = $request->user();
        $updateRequest = ModelsRequest::where('id', $id)
            ->where('type', 'termination')
            ->where('status', 'pending')
            ->firstOrFail();
        $user = User::find($updateRequest->sender_id);
        if ($user->role_id == 4) {
            $hasActiveTasks = $user->tasks()->where('status', '!=', 'done')->exists();
            if ($hasActiveTasks) {
                return response()->json([
                    'message' => 'Cannot approve: Employee has pending tasks in their project.'
                ], 400);
            }
        }
        if ($user->role_id == 3) {
            $hasActiveProjects = $user->projectAsChef()->where('status', '!=', 'completed')->exists();
            if ($hasActiveProjects) {
                return response()->json([
                    'message' => 'Cannot approve: Chef still has an active (not completed) project.'
                ], 400);
            }
        }
        return DB::transaction(function () use ($updateRequest, $user, $admin, $id) {
            $updateRequest->update([
                'status' => 'approved'
            ]);
            Mail::to($user->email)->send(new WelcomeUserMail($user,null,'termination'));
            $user->update([
                'salary'=>null,
                'status'=>'fired'
            ]);
            $user->tokens()->delete();
            $user->contracts()->where('status', 'active')->update([
                'status'   => 'terminated',
                'end_date' => now()
            ]);
            $admin->unreadNotifications()
                ->where('data->request_id', $id)
                ->update(['read_at' => now()]);
            return response()->json([
                'success' => true,
                'message' => 'Permission granted. User can now terminate his contract.',
            ], 200);
        });
    }
    // reject termination
    public function rejectTermination(Request $request, $id)
    {
        $admin = $request->user();
        $updateRequest = ModelsRequest::where('id', $id)
            ->where('type', 'termination')
            ->where('status', 'pending')
            ->firstOrFail();
        $updateRequest->update([
            'status' => 'rejected'
        ]);
        $user = User::find($updateRequest->sender_id);
        $user->notify(new NewHiringRequest($user, 'reject_leave'));
        $admin->unreadNotifications()
            ->where('data->request_id', $id)
            ->update(['read_at' => now()]);
        return response()->json([
            'success' => true,
            'message' => 'User can not terminate.',
        ], 200);
    }
    // demande de client de creer projet à negocier
    public function submitNegotiateProject(Request $request){
        $user = $request->user();
        if ($user->role->name !== 'client' || $user->status !== 'active') {
            return response()->json(['message' => "Only active clients can propose projects."], 403);
        }
        $alreadySubmitted = ModelsRequest::where('sender_id', $user->id)
        ->where('type', 'negotiate_project')
        ->where('status', 'pending')
        ->exists();
        if ($alreadySubmitted) {
            return response()->json(['message' => "You already have a pending negotiate request."], 400);
        }
        $validated = $request->validate([
            'reason' => 'required|string',
            'payload.name' => 'required|string',
            'payload.type' => 'required|string|in:developpment,design',
            'payload.description' => 'required|string',
            'payload.duration' => 'required|date|after:today',
        ]);
        $admin = $this->getAdmin();
        if (!$admin) {
            return response()->json(['error' => 'Admin account not found'], 404);
        }
        $payload = [
            'name' => $validated['payload']['name'],
            'type' => $validated['payload']['type'],
            'description' => $validated['payload']['description'],
            'duration' => $validated['payload']['duration'],
            'client_email' => $user->email,
            'admin_suggested_price' => null,
            'client_accepted' => false
        ];
        $req = ModelsRequest::create([
            'receiver_id' => $admin->id,
            'sender_id' => $user->id,
            'reason' => $validated['reason'],
            'payload' => $payload,
            'type' => 'negotiate_project',
            'status' => 'pending',
        ]);
        $admin->notify(new NewHiringRequest($req,'project_negotiation'));
        return response()->json([
            'success'=>true,
            'message' => 'Your project proposal has been sent to the admin for negotiation.',
            'request' => $req
        ],201);
    }
    // negotiate client 
    public function adminNegotiateClient(Request $request,$id){
        $admin = $request->user();
        $alreadySubmitted = ModelsRequest::where('id', $id)
        ->where('status', 'negotiating')
        ->exists();

        if ($alreadySubmitted) {
            return response()->json([
                'success' => false, // زدنا هادي
                'message' => "This request is already under negotiation."
            ], 400);
        }
        $originalReq = ModelsRequest::where('id', $id)
            ->where('type', 'negotiate_project')
            ->where('status', 'pending')
            ->firstOrFail();
        $type = $originalReq->payload['type'];
        $contract = Contract::where('speciality', $type)
            ->where('status', 'active')
            ->whereHas('user', function($q) {
                $q->where('status', 'active')
                ->whereHas('role', function($roleQuery) {
                    $roleQuery->where('name', 'chef'); 
                });
            })
            ->withCount(['user as active_projects_count' => function($q) {
                $q->whereHas('projectAsChef', function($sq) {
                    $sq->whereIn('status', ['pending', 'in_progress']);
                });
            }])
            ->orderBy('active_projects_count', 'asc')
            ->first();
        if (!$contract) {
            return response()->json([
                'status' => 'error',
                'message' => 'No Chef available for speciality: ' . $type
            ], 404);
        }
        $validated = $request->validate([
            'reason' => 'required|string',
            'payload.suggested_price' => 'required|numeric|min:499.99',
        ]);
        if (!$admin) {
            return response()->json(['error' => 'Admin account not found'], 404);
        }
        $originalReq = ModelsRequest::where('id', $id)
            ->where('type', 'negotiate_project')
            ->where('status', 'pending')
            ->firstOrFail();
        $payload = $originalReq->payload;
        $payload['admin_suggested_price'] = $validated['payload']['suggested_price'];
        $payload['admin_message'] = $validated['reason'];
        $payload['last_updated_by'] = 'admin';
        $originalReq->update([
            'payload' => $payload,
            'status' => 'negotiating',
        ]);
        $client = User::find($originalReq->sender_id);
        $client->notify(new NewHiringRequest($originalReq, 'negotiate_client'));
        $admin->unreadNotifications()
            ->where('data->request_id', (int)$id)
            ->update(['read_at' => now()]);
        return response()->json([
            'success' => true,
            'message' => 'Counter-offer sent to the client.',
            'request' => $originalReq
        ]);
    }
    // client accept negotiating
    public function clientAcceptNegotiatiang(Request $request,$id,ProjectService $projectService){
        $client = $request->user();
        $originalReq = ModelsRequest::where('id', $id)
        ->where('sender_id', $client->id)
        ->where('type', 'negotiate_project')
        ->where('status', 'negotiating')
        ->firstOrFail();
        return DB::transaction(function () use ($originalReq, $client, $id, $projectService) {
            $suggestedPrice = $originalReq->payload['admin_suggested_price'] ?? null;
            if (!$suggestedPrice || !is_numeric($suggestedPrice)) {
                return response()->json(['message' => 'Invalid offer price. Please contact support.'], 422);
            }
            $originalReq->update([
                'status' => 'approved',
            ]);
            $admin = $this->getAdmin();
            if ($admin) {
                $admin->notify(new NewHiringRequest($originalReq, 'client_accept'));
            }
            $client->unreadNotifications()
                ->where('data->request_id', (int)$id)
                ->update(['read_at' => now()]);
            $project = $projectService->createProject($id);
            return response()->json([
                'success' => true,
                'message' => 'You have accepted the offer. Admin will assign a project manager soon.',
                'project' => $project
            ]);
        });
    }
    // client refuse negotiating
    public function clientRefuseNegotiatiang(Request $request,$id){
        $client = $request->user();
        $originalReq = ModelsRequest::where('id', $id)
            ->where('type', 'negotiate_project')
            ->where('status', 'negotiating')
            ->firstOrFail();
        $originalReq->update([
            'status' => 'rejected',
        ]);
        $admin = $this->getAdmin();
        if ($admin) {
            $admin->notify(new NewHiringRequest($originalReq, 'client_refuse'));
        }
        $client->unreadNotifications()
            ->where('data->request_id', (int)$id)
            ->update(['read_at' => now()]);
        return response()->json([
            'success' => true,
            'message' => 'You have declined the offer. The request is now closed.',
            'request' => $originalReq
        ]);
    }
    // admin reject client's request
    public function rejectNegotiateProject(Request $request, $id)
    {
        $admin = $request->user();
        $updateRequest = ModelsRequest::where('id', $id)
            ->where('type', 'negotiate_project')
            ->where('status', 'pending')
            ->firstOrFail();
        $updateRequest->update([
            'status' => 'rejected'
        ]);
        $user = User::find($updateRequest->sender_id);
        $user->notify(new NewHiringRequest($user, 'reject_negotiate_project'));
        $admin->unreadNotifications()
            ->where('data->request_id', $id)
            ->update(['read_at' => now()]);
        return response()->json([
            'success' => true,
            'message' => 'Client can not create this project.',
        ], 200);
    }
}