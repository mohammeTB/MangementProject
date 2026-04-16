<?php
namespace App\Services;

use App\Models\Project;
use App\Models\Request as ModelsRequest;
use App\Models\User;
use App\Models\Contract;
use App\Notifications\NewHiringRequest;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;


class ProjectService
{
    public function createProject($id)
    {
        $originalReq = ModelsRequest::where('id', $id)
            ->where('type', 'negotiate_project')
            ->where('status', 'approved')
            ->firstOrFail();
        return DB::transaction(function () use ($originalReq) {
            $duration = $originalReq->payload['duration'] ?? null;
            $formattedDuration = null;
            if ($duration) {
                try {
                    $formattedDuration = Carbon::createFromFormat('d-m-Y', $duration)->format('Y-m-d');
                } catch (\Exception $e) {
                    $formattedDuration = Carbon::parse($duration)->format('Y-m-d');
                }
            }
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
            $chef = User::find($contract->user_id);
            $chef->update(["status"=>'in_work']);
            $project = Project::create([
                'chef_id'   => $chef->id,
                'client_id' => $originalReq->sender_id,
                'name'      => $originalReq->payload['name'],
                'category'  => $type,
                'description' => $originalReq->payload['description'],
                'duration'  => $formattedDuration,
                'budget'     => $originalReq->payload['admin_suggested_price'],
                'status'    => 'pending',
            ]);
            $originalReq->update(['status' => 'completed']); 
            $admin = User::whereHas('role', fn($q) => $q->where('name', 'admin'))->first();
            $client = User::find($originalReq->sender_id);
            if ($admin) $admin->notify(new NewHiringRequest($project, 'project_start'));
            if ($client) $client->notify(new NewHiringRequest($project, 'project_start'));
            $chef->notify(new NewHiringRequest($project, 'new_project_assigned'));
            return $project;
        });
    }
}