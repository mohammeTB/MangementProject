<?php

namespace App\Http\Controllers;

use App\Models\Project;
use App\Models\User;
use App\Notifications\DeadlineExceededNotification;
use App\Notifications\ProjectReadyForReview;
use App\Notifications\TaskAssignedNotification;
use Illuminate\Http\Request;

class TaskController extends Controller
{
    // employee's tasks to work
    public function employeeTasksToWork(Request $request) {
        $employee = $request->user();
        $tasks = $employee->tasks()
            ->where('status', '!=', 'done')
            ->with('project') 
            ->get();
        return response()->json($tasks);
    }
    // change status task
    public function changeStatusTask(Request $request,$task_id){
        $employee = $request->user();
        $task = $employee->tasks()->where('id', $task_id)->firstOrFail();
        if (in_array($task->status, ['done', 'failed'])) {
            return response()->json([
                'error' => "This task is already {$task->status} and cannot be modified."
            ], 403); 
        }
        if ($task->status !== 'done' && now()->gt($task->deadline)){
            $task->update(['status'=>'failed']);
            $admin = User::whereHas('role', fn($q) => $q->where('name', 'admin'))->first();
            if ($admin) {
                $admin->notify(new DeadlineExceededNotification($task));
            }
            return response()->json([
                'message' => 'Task failed: Deadline exceeded before completion. Admin notified.',
                'task' => $task
            ], 200);
        }
        $validated = $request->validate([
            'status' => 'required|in:todo,in_progress,done'
        ]);
        $task->update(['status' => $validated['status']]);
        if ($validated['status'] === 'done') {
            $project = $task->project;
            $remainingTasks = $project->tasks()->where('status', '!=', 'done')->count();
            if ($remainingTasks === 0) {
                $project->update(['status' => 'review']);
                $chef = User::find($project->chef_id);
                if ($chef) {
                    $chef->notify(new ProjectReadyForReview($project));
                }
            }
        }
        return response()->json([
            'message' => 'Status changed Successfully',
            'task' => $task
        ]);
    }
}
