<?php

namespace App\Http\Controllers;

use App\Models\Finance;
use App\Models\Project;
use App\Models\Request as ModelsRequest;
use App\Models\Role;
use App\Models\Task;
use App\Models\User;
use App\Notifications\NewHiringRequest;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Support\Facades\Cache;

class UserController extends Controller
{
    // Take salary pdf
    public function downloadPayslip(Request $request) {
        $user = $request->user();
        $month = $request->query('month', now()->format('m'));
        $year = $request->query('year', now()->format('Y'));
        $requestedDate = \Carbon\Carbon::createFromDate($year, $month, 1)->startOfMonth();
        if ($requestedDate->isFuture()) {
            return response()->json([
                'error' => 'Back to the future? You cannot download a payslip for a future month!'
            ], 403);
        }
        $isPaid = Finance::where('user_id', $user->id)
            ->where('category', 'salary')
            ->whereMonth('created_at', $month)
            ->whereYear('created_at', $year)
        ->exists();
        if (!$isPaid) {
            return response()->json(['error' => 'Salary not processed yet for this month'], 404);
        }
        $endOfMonth = $requestedDate->copy()->endOfMonth();
        $contract = $user->contracts()
        ->where(function($query) use ($requestedDate, $endOfMonth) {
            $query->whereBetween('start_date', [$requestedDate, $endOfMonth])
                ->orWhere('start_date', '<=', $requestedDate);
        })
        ->where(function($query) use ($requestedDate) {
            $query->whereNull('end_date') 
                ->orWhere('end_date', '>=', $requestedDate);
        })
        ->first();
        if (!$contract) {
            return response()->json([
                'error' => 'No valid contract for this period',
                'debug_info' => [
                    'requested_date' => $requestedDate->toDateString(),
                    'user_id' => $user->id,
                    'total_contracts' => $user->contracts()->count()
                ]
            ], 403);
        }
        $data = [
            'name' => $user->name,
            'email' => $user->email,
            'role' => $user->role->name,
            'speciality' => $contract->speciality,
            'base_salary' => $user->salary,
            'date' => \Carbon\Carbon::create($year, $month)->format('F Y'),
            'company_name' => "Creative Studio"
        ];
        $pdf = Pdf::loadView('pdf.payslip', $data);
        return $pdf->download("payslip_{$user->name}_{$month}_{$year}.pdf");
    }
    // history payments
    public function payslipHistory(Request $request) {
        $user = $request->user();
        $contract = $user->contracts()->where('status', 'active')->first();
        if (!$contract) {
            return response()->json(['history' => []]);
        }
        $history = [];
        $startDate = \Carbon\Carbon::parse($contract->start_date)->startOfMonth();
        $now = now()->startOfMonth();
        $monthsDiff = $startDate->diffInMonths($now);
        $tempDate = $startDate->copy();
        for ($i = 0; $i <= $monthsDiff; $i++) {
            $history[] = [
                'month' => $tempDate->format('F'),
                'year'  => $tempDate->format('Y'),
                'amount' => $user->salary,
                'download_url' => url("/api/download-payslip?month=" . $startDate->format('m') . "&year=" . $startDate->format('Y'))
            ];
            $tempDate->addMonth();
        }
        return response()->json(['history' => array_reverse($history)]);
    }
    // profile (done)
    public function profile(Request $request) {
        $user = $request->user();
        $user->load('role');
        $data = [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'role' => $user->role->name,
            'status' => $user->status,
            'created_at' => $user->created_at->format('Y-m-d'),
        ];
        switch ($user->role->name) {
            case 'admin':
                $data['salary'] = $user->salary;
                break;
            case 'client':
                $user->load(['projectAsClient' => fn($q) => $q->select('id', 'client_id', 'name', 'status', 'budget')]);
                $data['my_projects'] = $user->projectAsClient;
                $data['total_invested'] = $user->projectAsClient->sum('budget');
                break;
            case 'owner':
                $data['company_stats'] = Cache::remember('owner_stats', 3600, function() {
                    return [
                        'total_projects' => \App\Models\Project::count(),
                        'total_employees' => \App\Models\User::whereHas('role', fn($q) => $q->whereIn('name', ['employee', 'chef']))->count(),
                        'total_revenue' => \App\Models\Project::where('status', 'completed')->sum('budget'),
                    ];
                });
                break;
            case 'chef':
            case 'employee':
                $user->load(['contracts' => fn($q) => $q->where('status', 'active')]);
                $data['salary'] = $user->salary;
                $data['speciality'] = $user->contracts->first()?->speciality;
                $data['contract_start'] = $user->contracts->first()?->start_date;
                break;
        }
        return response()->json(['success' => true, 'user' => $data]);
    }
    // update info for chef or employee
    public function finalizeOwnUpdate(Request $request)
    {
        $user = $request->user();
        $hasPermission = ModelsRequest::where('sender_id', $user->id)
            ->where('type', 'update_info')
            ->where('status', 'approved')
            ->latest()
            ->first();
        if (!$hasPermission) {
            return response()->json(['message' => 'You do not have permission to update yet. Wait for Admin approval.'], 403);
        }
        $validated = $request->validate([
            'name'     => 'sometimes|string',
            'email'    => 'sometimes|email|unique:users,email,' . $user->id,
            'password' => 'sometimes|string|min:6|max:12',
        ]);
        if ($request->has('password')) {
            $validated['password'] = bcrypt($validated['password']);
        }
        $user->update($validated);
        ModelsRequest::where('sender_id', $user->id)
            ->where('type', 'update_info')
            ->where('status', 'approved')
            ->latest()
            ->first()
            ->update(['status' => 'completed']);
        return response()->json([
            'success' => true,
            'message' => 'Profile updated successfully!',
            'user' => $user->only(['name', 'email', 'status']),
        ]);
    }
    // return chef | employee from leave
    public function returnFromLeave(Request $request)
    {
        $user = $request->user();
        if (!$user) {
            return response()->json(['message' => 'Unauthenticated'], 401);
        }
        $leaveRequest = ModelsRequest::where('sender_id', $user->id)
            ->where('type', 'leave')
            ->where('status', 'approved')
            ->latest()
            ->first();
        if (!$leaveRequest) {
            return response()->json(['message' => 'No active approved leave found.'], 404);
        }
        $leaveRequest->update([
            'status' => 'completed'
        ]);
        $user->update(['status'=>'active']);
        return response()->json([
            'success' => true,
            'message' => 'Welcome back! Status updated to active.',
        ], 200);
    }
    // register Client
    public function registerClient(Request $request) {
        $validated = $request->validate([
            'name' => 'required|string',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|min:6|max:12',
        ]);
        $admin = User::whereHas('role', function($query) {
            $query->where('name', 'admin');
        })->first();
        if (!$admin) {
            return response()->json(['error' => 'Admin account not found'], 404);
        }
        $roleClientId = Role::where('name','=','client')->first();
        if(!$roleClientId){
            return response()->json(['error' => 'Client role not defined in the system'], 500);
        }
        $client = User::create([
            'name'=>$validated['name'],
            'email'=>$validated['email'],
            'password'=>$validated['password'],
            'role_id'=>$roleClientId->id,
            'salary'=>null,
            'status'=>'active',
        ]);
        $admin->notify(new NewHiringRequest($client,'register_client'));
        $token = $client->createToken('api-token')->plainTextToken;
        return response()->json([
            'message' => 'Account created successfully! Welcome to our platform, you can now transform your ideas to really projects...',
            'client'  => [
                'id'    => $client->id,
                'name'  => $client->name,
                'email' => $client->email,
            ],
            'token'=>$token
        ],201);
    }
    // update info for client
    public function clientUpdateInfo(Request $request)
    {
        $client = $request->user();
        if (!$client) {
            return response()->json(['message' => 'Profile is not existed.'], 404);
        }
        $validated = $request->validate([
            'name'     => 'sometimes|string',
            'email'    => 'sometimes|email|unique:users,email,' . $client->id,
            'password' => 'sometimes|string|min:6|max:12',
        ]);
        $client->fill($request->only(['name', 'email']));
        if ($request->filled('password')) {
            $client->password = $request->password;
        }
        $client->save();
        return response()->json([
            'success' => true,
            'message' => 'Profile updated successfully!',
            'client' => ['name'=>$client->name,'email'=>$client->email]
        ]);
    }
    // Admin see all employees
    public function allEmployees(Request $request){
        $employees = User::whereHas('role', function($q) {
            $q->where('name', 'employee');
        })
        ->select('id', 'name', 'email', 'status', 'created_at')
        ->with('contracts:id,user_id,speciality,status,start_date')
        ->get();
        return response()->json([
            "employees" => $employees,
            "stats"=>[
                "total" => $employees->count(),
                "active"=>$employees->where('status', 'active')->count(),
                "in_work"=>$employees->where('status', 'in_work')->count(),
            ],
        ]);
    }
    // Admin see all chefs
    public function allChefs(Request $request){
        $chefs = User::whereHas('role', function($q) {
            $q->where('name', 'chef');
        })
        ->select('id', 'name', 'email', 'status', 'created_at')
        ->with('contracts:id,user_id,speciality,status,start_date')
        ->get();
        return response()->json([
            "chefs" => $chefs,
            "stats"=>[
                "total" => $chefs->count(),
                "active"=>$chefs->where('status', 'active')->count(),
                "in_work"=>$chefs->where('status', 'in_work')->count(),
            ],
        ]);
    }
    // Admin see all requests
    public function hireRequests(Request $request){
        $requests = ModelsRequest::where('type', 'hiring')
            ->orderBy('created_at', 'desc')
            ->get(); 
        return response()->json(["hire_requests" => $requests]);
    }
    public function terminateRequests(Request $request){
        $requests = ModelsRequest::where('type', 'termination')
            ->with('sender:id,name,email') 
            ->orderBy('created_at', 'desc')
            ->get();
        return response()->json(["terminate_requests" => $requests]);
    }
    public function leaveRequests(Request $request) {
        $requests = ModelsRequest::where('type', 'leave')
            ->with('sender:id,name')
            ->orderBy('created_at', 'desc')
            ->get();
        return response()->json(["leave_requests" => $requests]);
    }
    public function negotiatingRequests(Request $request) {
        $requests = ModelsRequest::where('type', 'negotiate_project')
            ->with('sender')
            ->orderBy('created_at', 'desc')
            ->get();
        return response()->json(["negotiation_requests" => $requests]);
    }
    public function requestsClientNegotiation(Request $request) {
        $user = $request->user();
        $requests = ModelsRequest::where('sender_id', $user->id)
            ->where('type', 'negotiate_project')
            ->orderBy('created_at', 'desc')
            ->get();
        return response()->json([
            "success" => true,
            "requests" => $requests
        ]);
    }
    // chef projects
    public function chefProjects(Request $request) {
        $chef = $request->user();
        $projects = Project::where('chef_id', $chef->id)
            ->with(['tasks', 'employees:id,name,email']) 
            ->get();
        return response()->json([
            "projects" => $projects
        ]);
    }
    // client projects
    public function clientProjects(Request $request) {
        $client = $request->user();
        $projects = Project::where('client_id', $client->id)
            ->withCount(['tasks as completed_tasks' => function($q) {
                $q->where('status', 'done');
            }])
            ->withCount('tasks as total_tasks')
            ->get();
        return response()->json([
            "projects" => $projects
        ]);
    }
    // employee tasks
    public function employeeTasks(Request $request) {
        $employee = $request->user();
        $tasks = Task::where('employee_id', $employee->id)
            ->with('project:id,name,status')
            ->orderByRaw("CASE 
                WHEN status = 'todo' THEN 1 
                WHEN status = 'in_progress' THEN 2 
                ELSE 3 END")
            ->get();
        $stats = [
            'pending' => $tasks->where('status', '!=', 'done')->count(),
            'overdue' => $tasks->where('status', '!=', 'done')
                        ->where('deadline', '<', now())->count(),
        ];
        return response()->json([
            "tasks" => $tasks,
            "stats" => $stats
        ]);
    }
    // all clients
    public function allClients(Request $request){
        $owner = $request->user();
        return response()->json([
            'clients' => User::with('role')
                        ->whereHas('role', function($query) {
                            $query->where('name', 'client');
                        })->get(),
        ]);
    }
}
