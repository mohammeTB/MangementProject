<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\FinanceController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\ProjectController;
use App\Http\Controllers\RequestController;
use App\Http\Controllers\TaskController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;

Route::post('/login',[AuthController::class,'login'])->middleware('throttle:5,1'); //(React)
Route::post('/client/register',[UserController::class,'registerClient']); //(done)
Route::post('/requests/hiring',[RequestController::class,'submitHiring']); //(done)

Route::middleware('auth:sanctum')->group(function(){
    //logout    
        Route::post('/logout',[AuthController::class,'logout']); //(done)
    // profile //(done)
        Route::get('/profile',[UserController::class,'profile']); //(done)
    // notifications //(done)
        Route::prefix('notifications')->group(function() {
            Route::get('/unread', [NotificationController::class, 'unread']);
            Route::get('/all', [NotificationController::class, 'index']);
            Route::post('/{id}/read', [NotificationController::class, 'markAsRead']); //notificationID
            Route::post('/read-all', [NotificationController::class, 'markAllAsRead']);
        });
    // admin permissions (done)
        Route::middleware('checkRole:admin')->prefix('admin')->group(function(){
            // Hiring (done)
                Route::post('/requests/{id}/approve-hiring', [RequestController::class, 'approveHiring']); //(done)
                Route::post('/requests/{id}/reject-hiring', [RequestController::class, 'rejectHiring']); //(done)
            // Leave (done)
                Route::post('/requests/{id}/approve-leave', [RequestController::class, 'approveLeave']); //(done)
                Route::post('/requests/{id}/reject-leave', [RequestController::class, 'rejectLeave']); //(done)
            // Update Info (done)
                Route::post('/requests/{id}/approve-update', [RequestController::class, 'approveUpdateInfo']); //(done)
                Route::post('/requests/{id}/reject-update', [RequestController::class, 'rejectUpdateInfo']); //(done)
            // Termination(done)
                Route::post('/requests/{id}/approve-termination', [RequestController::class, 'approveTermination']); //(done)
                Route::post('/requests/{id}/reject-termination', [RequestController::class, 'rejectTermination']); //(done)
            // Negotiate client //(done)
                Route::post('/requests/{id}/negotiate-client', [RequestController::class, 'adminNegotiateClient']); //(done)
                Route::post('/requests/{id}/reject-negotiate-project', [RequestController::class, 'rejectNegotiateProject']); //(done)
            // see all employees | chefs (done)
                Route::get('/employees', [UserController::class, 'allEmployees']); //(done)
                Route::get('/chefs', [UserController::class, 'allChefs']); //(done)
            // see all requests //(done)
                Route::get('/hire-requests', [UserController::class, 'hireRequests']); //(done)
                Route::get('/leave-requests', [UserController::class, 'leaveRequests']); //(done)
                Route::get('/terminate-requests', [UserController::class, 'terminateRequests']); //(done)
                Route::get('/negotiate-requests', [UserController::class, 'negotiatingRequests']); //(done)
        });
    // chef, employee permissions //(done)
        Route::middleware('checkRole:chef,employee')->group(function(){
            Route::get('/payslip-history',[UserController::class, 'payslipHistory']); //(done)
            Route::get('/download-payslip',[UserController::class, 'downloadPayslip']); //(done)
            Route::post('/users/return-from-leave',[UserController::class,'returnFromLeave']); //(done)
            Route::put('/users/update',[UserController::class,'finalizeOwnUpdate']); //(done)
            Route::post('/requests/update-info',[RequestController::class,'submitUpdatingInfo']); //(done)
            Route::post('/requests/termination',[RequestController::class,'submitTermination']); //(done)
            Route::post('/requests/leave',[RequestController::class,'submitLeave']); //(done)
        });
    // chef permissions //(done)
        Route::middleware('checkRole:chef')->prefix('chef')->group(function(){
            Route::get('/projects-towork',[ProjectController::class,'chefProjectsToWork']); //(done)
            Route::get('/available-employees/{projectId}',[ProjectController::class,'getAvailableEmployeesForProject']); //(done)
            Route::post('/assign-team/{id}',[ProjectController::class,'assignTeam']); //(done)
            Route::post('/assign-tasks/{projectId}',[ProjectController::class,'chefCreateTasks']); //(done)
            Route::get('/projects',[UserController::class,'chefProjects']); //(done)
            Route::post('/approve-project/{id}',[ProjectController::class,'approveProject']); //(done)
            Route::post('/reject-project/{id}',[ProjectController::class,'rejectProject']); //(done)
        });
    // employee permissions //(done)
        Route::middleware('checkRole:employee')->prefix('employee')->group(function(){
            Route::get('/tasks-towork',[TaskController::class,'employeeTasksToWork']); //(done)
            Route::post('/change-status-task/{task_id}',[TaskController::class,'changeStatusTask']); //(done)
            Route::get('/tasks',[UserController::class,'employeeTasks']); //(done)
        });
    // client permissions //(done)
        Route::middleware('checkRole:client')->prefix('client')->group(function(){
            Route::put('/update',[UserController::class,'clientUpdateInfo']); //(done)
            Route::get('/projects',[UserController::class,'clientProjects']); //(done)
            Route::post('/rate/{id}',[ProjectController::class,'clientRateProject']); //(done)
            Route::post('/payment/{id}',[ProjectController::class,'payProject']); //(done)
            Route::post('/download-project/{id}',[ProjectController::class,'downloadProjectPDF']); //(done)
            Route::post('/negotiate-project',[RequestController::class,'submitNegotiateProject']); //(done)
            Route::get('/requests-negotiate',[UserController::class,'requestsClientNegotiation']); //(done)
            Route::post('/negotiate-accept/{id}',[RequestController::class,'clientAcceptNegotiatiang']); //(done)
            Route::post('/negotiate-refuse/{id}',[RequestController::class,'clientRefuseNegotiatiang']); //(done)
        });
    // owner permissions (done)
        Route::middleware('checkRole:owner')->prefix('owner')->group(function(){
            Route::get('/finance-summary',[FinanceController::class,'getFinanceSummary']); //(done)
            Route::get('/succes-app',[FinanceController::class,'SuccessApp']); //done
            Route::get('/clients',[UserController::class,'allClients']); //done
            Route::get('/rating',[FinanceController::class,'ratingTotal']); //done
        });
});