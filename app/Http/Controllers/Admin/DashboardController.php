<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Saving;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(): Response
    {
        $totals = Saving::selectRaw('saver_name, SUM(amount) as total')
            ->groupBy('saver_name')
            ->pluck('total', 'saver_name');

        $recentActivities = Saving::orderByDesc('date')
            ->orderByDesc('id')
            ->limit(10)
            ->get();

        return Inertia::render('Admin/Dashboard', [
            'totals' => $totals,
            'recentActivities' => $recentActivities,
        ]);
    }
}
