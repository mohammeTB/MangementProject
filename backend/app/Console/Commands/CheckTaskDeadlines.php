<?php

namespace App\Console\Commands;

use App\Models\Task;
use App\Models\User;
use App\Notifications\DeadlineExceededNotification;
use Illuminate\Console\Command;

class CheckTaskDeadlines extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'tasks:check-deadlines';
    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Check for tasks that exceeded deadline and notify admin';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $activeTasks = Task::with('employee')
        ->where('status', '!=', 'done')
        ->get();
        if ($activeTasks->isEmpty()) {
            $this->info("No active tasks to notify about today.");
            return;
        }
        foreach ($activeTasks as $task) {
            if ($task->employee) {
                $task->employee->notify(new DeadlineExceededNotification($task));
                $this->info("Daily reminder sent to: {$task->employee->name}");
            }
        }
    }
}
