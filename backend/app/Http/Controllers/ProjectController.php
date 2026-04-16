<?php

namespace App\Http\Controllers;

use App\Models\Contract;
use App\Models\Finance;
use App\Models\Project;
use App\Models\Request as ModelsRequest;
use App\Models\Role;
use App\Models\Task;
use App\Models\User;
use App\Notifications\NewHiringRequest;
use App\Notifications\ProjectPaidNotification;
use App\Notifications\ProjectReadyForReview;
use App\Notifications\TaskAssignedNotification;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ProjectController extends Controller
{
    // chef projects to work
    public function chefProjectsToWork(Request $request) {
        $chef = $request->user();
        $projects = $chef->projectAsChef()
            ->with(['employees', 'tasks']) 
            ->where('status', '!=', 'completed')
            ->get();
        if($projects->count() > 0){
            $chef->update(['status'=>'in_work']);
        }
        return response()->json($projects);
    }
    // chef show avilable employees
    public function getAvailableEmployeesForProject($projectId) {
        $project = Project::findOrFail($projectId);
        $employees = User::whereHas('role', fn($q) => $q->where('name', 'employee'))
        ->where(function($query) use ($project) {
            $query->where('status', 'active')
            ->orWhereHas('teams', function($q) use ($project) {
                $q->where('projects.id', $project->id);
            });
        })
        ->whereHas('contracts', function($q) use ($project) {
            $q->where('speciality', $project->category);
        })
        ->get(['id', 'name', 'email']);
        return response()->json([
            'project_duration' => $project->duration, 
            'employees' => $employees
        ]);
    }
    // chef choose team
    public function assignTeam(Request $request,$id) {
        $chef = $request->user();
        $project = Project::where('id', $id)
            ->where('chef_id', $chef->id)
            ->firstOrFail();
        $validated = $request->validate([
            'employees'  => 'required|array|min:1',
            'employees.*.id'   => 'required|exists:users,id',
            'employees.*.role' => 'required|string',
        ]);
        $employeeIds = collect($validated['employees'])->pluck('id')->toArray();
        $busyEmployees = User::whereIn('id', $employeeIds)->where('status', 'in_work')->exists();
        if ($busyEmployees) {
            return response()->json(['error' => 'One or more employees are already working on another project.'], 422);
        }
        return DB::transaction(function () use ($validated, $project, $employeeIds) {
            $syncData = [];
            foreach ($validated['employees'] as $empData) {
                $syncData[$empData['id']] = ['role_in_project' => $empData['role']];
            }
            $project->employees()->sync($syncData);
            User::whereIn('id', $employeeIds)->update(['status' => 'in_work']);            
            $project->update(['status' => 'in_progress']);
            return response()->json(['message' => 'Team assigned successfully!','success'=>true,'project' => $project->load('employees')]);
        });
    }
    // chef assign task to employees
    public function chefCreateTasks(Request $request,$projectId){
        $project = Project::with(['employees','tasks'])->findOrFail($projectId);
        $chef = $request->user();
        if ($project->chef_id !== $chef->id) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }
        if ($project->tasks->count() > 0) {
            return response()->json([
                'error' => "Tasks have already been assigned to this project."
            ], 400);
        }
        $validated = $request->validate([
            'tasks' => 'required|array',
            'tasks.*.employee_id' => 'required|exists:users,id|distinct',
            'tasks.*.name'       => 'required|string',
            'tasks.*.description' => 'required|string',
            'tasks.*.deadline' => 'required|integer|min:1',
        ]);
        $teamCount = $project->employees->count();
        $tasksCount = count($validated['tasks']);
        $employeeIdsInTasks = collect($validated['tasks'])->pluck('employee_id');
        if ($employeeIdsInTasks->unique()->count() !== $tasksCount) {
            return response()->json([
                'error' => "Each employee must be assigned exactly one task. Some employees are duplicated."
            ], 422);
        }
        $projectEmployeeIds = $project->employees->pluck('id')->toArray();
        foreach ($employeeIdsInTasks as $id) {
            if (!in_array($id, $projectEmployeeIds)) {
                return response()->json([
                    'error' => "Employee with ID $id is not part of this project's team."
                ], 422);
            }
        }
        if ($tasksCount !== $teamCount) {
            return response()->json([
                'error' => "You selected $teamCount employees, so you must create exactly $teamCount tasks."
            ], 422);
        }
        $projectDurationInDays = now()->diffInDays(\Carbon\Carbon::parse($project->duration));
        $totalTasksDays = collect($validated['tasks'])->sum('deadline');
        if ($totalTasksDays > $projectDurationInDays) {
            return response()->json([
                'error' => "Total tasks duration ($totalTasksDays days) exceeds project duration ($projectDurationInDays days)."
            ], 422);
        }
        return DB::transaction(function () use ($validated, $project,$chef) {
            foreach ($validated['tasks'] as $taskData) {
                $task = Task::create([
                    'project_id'  => $project->id,
                    'chef_id'  => $chef->id,
                    'employee_id' => $taskData['employee_id'],
                    'name'       => $taskData['name'],
                    'description' => $taskData['description'],
                    'deadline'    => now()->addDays($taskData['deadline']),
                    'status'      => 'todo',
                ]);
                $employee = User::find($taskData['employee_id']);
                $employee->notify(new TaskAssignedNotification($task));
            }
            return response()->json([
                'message' => 'Tasks assigned successfully and project started!'
            ]);
        });
    }
    // complete project
    public function approveProject(Request $request,$id) {
        $user = $request->user();
        $project = Project::with(['employees','chef','client','tasks'])->findOrFail($id);
        if ($project->chef_id !== $user->id && $user->role->name !== 'admin') {
            return response()->json(['message' => 'Unauthorized. Only the assigned Chef can approve this project.'], 403);
        }
        if ($project->status !== 'review') {
            return response()->json([
                'message' => 'Only projects in review status can be approved.'
            ], 422);
        }
        $hasUnfinishedTasks = $project->tasks()->where('status', '!=', 'done')->exists();
        if ($hasUnfinishedTasks) {
            return response()->json([
                'message' => 'Cannot approve project: Some tasks are still pending or in progress.'
            ], 422);
        }
        return DB::transaction(function () use ($project) {
            $project->update(['status' => 'completed','actual_end_date' => now()]);
            foreach ($project->employees as $employee) {
                $employee->notify(new ProjectReadyForReview($project,'accept_project'));
                $employee->update(['status' => 'active']);
            }
            if ($project->chef) {
                $project->chef->update(['status' => 'active']);
            }
            if ($project->client) {
                $project->client->notify(new ProjectReadyForReview($project, 'project_delivered_to_client'));
            }
            return response()->json(['message' => 'Project completed and approved!']);
        });
    }
    // Chef rejects project
    public function rejectProject(Request $request,$id) {
        $user = $request->user();
        $project = Project::with('employees')->findOrFail($id);
        if ($project->chef_id != $user->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }
        if ($project->status !== 'review') {
            return response()->json(['message' => 'Project is not in review.'], 422);
        }
        return DB::transaction(function () use ($project) {
            $project->update(['status' => 'in_progress']);
            $project->tasks()->where('status', 'done')->update(['status' => 'in_progress']);
            foreach ($project->employees as $employee) {
                $employee->notify(new ProjectReadyForReview($project,'refuse_project'));
                $employee->update(['status' => 'in_work']);
            }
            return response()->json(['message' => 'Project sent back for corrections.']);
        });
    }
    // client pay
    public function payProject(Request $request, $id) {
        $client = $request->user();
        $project = Project::where('id', $id)
        ->where('client_id', $client->id)
        ->where('status', 'completed')
        ->firstOrFail();
        if ($project->is_paid) {
            return response()->json(['message' => 'This project is already paid.'], 400);
        }
        $paymentSuccess = true; 
        if ($paymentSuccess) {
            return DB::transaction(function () use ($project, $client) {
                Finance::create([
                    'description' => "Client payment for project: " . $project->name,
                    'amount'      => $project->budget,
                    'type'        => 'income',
                    'category'    => 'project_payment',
                    'project_id'  => $project->id,
                    'user_id'     => $client->id,
                ]);
                $project->update(['is_paid' => true]);
                $owner = User::whereHas('role', function($query) {
                    $query->where('name', 'owner');
                })->first();
                if ($owner) {
                    $owner->notify(new ProjectPaidNotification($project, $client));
                }
                return response()->json(['message' => 'Payment successful!']);
            });
        }
    }
    // client take project pdf
    public function downloadProjectPDF(Request $request, $id) {
        $client = $request->user();
        $project = Project::with(['chef', 'tasks', 'client'])
        ->where('id', $id)
        ->where('client_id', $client->id)
        ->findOrFail($id);
        if ($project->client_id !== $client->id) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }
        if (!$project->is_paid || $project->status !== 'completed') {
            return response()->json([
                'error' => 'Invoice/Report unavailable. Ensure the project is completed and paid.'
            ], 402);
        }
        $data = [
            'project' => $project,
            'tasks'   => $project->tasks,
            'chef'    => $project->chef,
            'date'    => now()->format('d/m/Y'),
        ];
        $pdf = Pdf::loadView('pdf.project_report', $data);
        return $pdf->stream("Project_{$project->name}_Report.pdf");
    }
    public function clientRateProject (Request $request , $id){
        $client = $request->user();
        $validated = $request->validate([
            'rating'=>'required|between:0,10'
        ]);
        $project = Project::where('id', $id)
        ->where('client_id', $client->id)
        ->where('status', 'completed')
        ->firstOrFail();
        if(!$project){
            return response()->json(['message'=>'project not found!']);
        }
        $project->update(['rating'=>$validated['rating']]);
        return response()->json(['success'=>true]);
    }
}
