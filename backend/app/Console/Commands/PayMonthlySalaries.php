<?php

namespace App\Console\Commands;

use App\Models\Finance;
use App\Models\Role;
use App\Models\User;
use App\Notifications\SalaryPaidNotification;
use Illuminate\Console\Command;

class PayMonthlySalaries extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'app:pay-salaries';
    
    /**
     * The console command description.
    *
    * @var string
    */
    protected $description = 'end of month salaries took from capital to employees in app';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $employees = User::where('role_id', '!=', 1) 
        ->where(function($query) {
            $query->whereHas('contracts', function($q) {
                $q->where('status', 'active');
            })
            ->orWhere('role_id', 2);
        })
        ->whereNotNull('salary')
        ->where('salary', '>', 0)
        ->get();
        $currentMonth = now()->format('m');
        $currentYear = now()->format('Y');
        $count = 0;
        foreach ($employees as $employee) {
            $alreadyPaid = Finance::where('type', 'expense')
                ->where('category', 'salary')
                ->where('user_id', $employee->id)                
                ->whereMonth('created_at', $currentMonth)
                ->whereYear('created_at', $currentYear)
                ->exists();
            if (!$alreadyPaid) {
                Finance::create([
                    'type' => 'expense',
                    'category' => 'salary',
                    'amount' => $employee->salary,
                    'description' => "Salary payment for {$employee->name} - " . now()->format('F Y'),
                    'user_id' => $employee->id,
                ]);
                $employee->notify(new SalaryPaidNotification());
                $count++;
                $this->info("Paid & Notified: {$employee->name}");
            } else {
                $this->warn("Employee {$employee->name} was already paid for this month.");
            }
        }
        $this->info("Salaries processed: {$count} employees paid.");
    }
}
