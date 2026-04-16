<?php

namespace App\Http\Controllers;

use App\Models\Finance;
use App\Models\Project;
use App\Models\User;
use Illuminate\Http\Request;

class FinanceController extends Controller
{
    // Owner statistics app
    public function getFinanceSummary(Request $request){
        $totalIncome = Finance::where('type','income')->sum('amount');
        $totalExpense = Finance::where('type','expense')->sum('amount');
        $expensesByCategory = Finance::where('type', 'expense')
            ->selectRaw('category, sum(amount) as total')
            ->groupBy('category')
            ->get();
        $year = $request->query('year', date('Y'));
        $monthlyStats = Finance::whereYear('created_at', $year)
        ->selectRaw('MONTH(created_at) as month, 
                    SUM(CASE WHEN type = "income" THEN amount ELSE 0 END) as income,
                    SUM(CASE WHEN type = "expense" THEN amount ELSE 0 END) as expense')
        ->groupBy('month')
        ->orderBy('month')
        ->get();
        $labels = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        $chartData = [
            'labels' => $labels,
            'income' => array_fill(0, 12, 0),
            'expense' => array_fill(0, 12, 0),
        ];
        foreach ($monthlyStats as $stat) {
            $chartData['income'][$stat->month - 1] = (float)$stat->income;
            $chartData['expense'][$stat->month - 1] = (float)$stat->expense;
        }
        $profitMargin = 0;
        if ($totalIncome > 0) {
            $profitMargin = (($totalIncome - $totalExpense) / $totalIncome) * 100;
        }
        return response()->json([
            'profit_margin'=>round($profitMargin, 2),
            'totalIncome' => $totalIncome,
            'totalExpense' => $totalExpense,
            'currentCapital' => $totalIncome - $totalExpense,
            'expensesByCategory' => $expensesByCategory,
                'summary' => [
                'totalIncome' => Finance::where('type', 'income')->sum('amount'),
                'totalExpense' => Finance::where('type', 'expense')->sum('amount'),
            ],
            'chartData' => $chartData,
            'recentTransactions' => Finance::with('user:id,name')->latest()->take(10)->get(),
        ]);
    }
    public function SuccessApp(Request $request){
        $owner = $request->user();
        $projectComplet = Project::where('status','completed')->count();
        $projectInProg = Project::where('status','in_progress')->count();
        return response()->json([
            'completedProjects' => $projectComplet,
            'inProgressProjects' => $projectInProg,
            'topChef' => User::whereHas('role', fn($q) => $q->where('name', 'chef'))
                ->withCount(['projectAsChef' => fn($q) => $q->where('status', 'completed')])
                ->orderBy('project_as_chef_count', 'desc')
                ->first(['id', 'name']),
            'totalProjects' => Project::count(),
        ]);
    }
    public function ratingTotal(Request $request) {
        $averageRating = Project::where('status', 'completed')->avg('rating');
        return response()->json([
            'rating' => round($averageRating, 2), 
        ]);
    }
}
