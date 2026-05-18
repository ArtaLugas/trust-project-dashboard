<?php

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\ProjectController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\MasterParameterController;
use App\Http\Controllers\AuditLogController;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return redirect()->route('login');
});

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

Route::middleware(['auth', 'verified', 'throttle:global'])->group(function () {

    // ─── DASHBOARD ───
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');
    Route::get('/audit-logs', [AuditLogController::class, 'index'])->name('audit-logs');

    // ─── PROJECTS ───
    Route::get('projects/export', [ProjectController::class, 'export'])->name('projects.export');
    Route::resource('projects', ProjectController::class);

    // ─── USERS ───
    Route::resource('users', UserController::class);

    Route::prefix('projects/{project}')->name('projects.')->group(function () {

        // ─── WEEKLY UPDATES ───
        Route::post('/weekly-updates', [ProjectController::class, 'storeWeeklyUpdate'])
            ->name('weekly-updates.store');  // ← UBAH: dari updates.store

        Route::patch('/weekly-updates/{updateId}', [ProjectController::class, 'updateWeeklyUpdate'])
            ->name('weekly-updates.update');  // ← TAMBAH nama

        Route::delete('/weekly-updates/{updateId}', [ProjectController::class, 'destroyWeeklyUpdate'])
            ->name('weekly-updates.destroy');  // ← TAMBAH nama

        // ─── BOTTLENECKS ───
        Route::post('/bottlenecks', [ProjectController::class, 'storeBottleneck'])
            ->name('bottlenecks.store');  // ← TAMBAH nama

        Route::patch('/bottlenecks/{bottleneckId}', [ProjectController::class, 'updateBottleneck'])
            ->name('bottlenecks.update');  // ← TAMBAH nama

        Route::patch('/bottlenecks/{bottleneckId}/resolve', [ProjectController::class, 'resolveBottleneck'])
            ->name('bottlenecks.resolve');  // ← TAMBAH nama

        Route::delete('/bottlenecks/{bottleneckId}', [ProjectController::class, 'destroyBottleneck'])
            ->name('bottlenecks.destroy');

        // ─── DELIVERABLES ───
        Route::post('/deliverables', [ProjectController::class, 'storeDeliverable'])
            ->name('deliverables.store');

        Route::patch('/deliverables/{deliverableId}', [ProjectController::class, 'updateDeliverable'])
            ->name('deliverables.update');

        Route::delete('/deliverables/{deliverableId}', [ProjectController::class, 'destroyDeliverable'])
            ->name('deliverables.destroy');
    });

    // ─── MASTER SETTINGS ───
    Route::resource('master-settings', MasterParameterController::class)
        ->parameters(['master-settings' => 'parameter']);

    // Deliverable Status (tabel terpisah, route terpisah)
    Route::prefix('master-settings')->name('master-settings.')->group(function () {
        Route::post('/statuses', [MasterParameterController::class, 'storeStatus'])
            ->name('statuses.store');
        Route::patch('/statuses/{status}', [MasterParameterController::class, 'updateStatus'])
            ->name('statuses.update');
        Route::delete('/statuses/{deliverableStatus}', [MasterParameterController::class, 'destroyStatus'])
            ->name('statuses.destroy');
    });
});

require __DIR__ . '/auth.php';
