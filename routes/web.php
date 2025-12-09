<?php

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\SavingController;
use App\Http\Controllers\Admin\DashboardController as AdminDashboardController;
use App\Http\Controllers\Admin\SavingController as AdminSavingController;
use Illuminate\Support\Facades\Route;

// Dashboard user (publik)
Route::get('/', [SavingController::class, 'index'])->name('welcome');

Route::get('/savings/{saver}', [SavingController::class, 'bySaver'])->name('savings.by_saver');

Route::get('/report', [SavingController::class, 'report'])->name('savings.report');

// Dashboard admin
Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('/dashboard', [AdminDashboardController::class, 'index'])->name('dashboard');

    Route::get('/admin/savings', [AdminSavingController::class, 'index'])->name('admin.savings.index');
    Route::get('/admin/savings/create', [AdminSavingController::class, 'create'])->name('admin.savings.create');
    Route::post('/admin/savings', [AdminSavingController::class, 'store'])->name('admin.savings.store');
    Route::get('/admin/savings/{saving}/edit', [AdminSavingController::class, 'edit'])->name('admin.savings.edit');
    Route::put('/admin/savings/{saving}', [AdminSavingController::class, 'update'])->name('admin.savings.update');
    Route::delete('/admin/savings/{saving}', [AdminSavingController::class, 'destroy'])->name('admin.savings.destroy');
});

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

require __DIR__.'/auth.php';
