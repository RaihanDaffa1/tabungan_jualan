<?php

namespace App\Http\Controllers;

use App\Models\Saving;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SavingController extends Controller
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

        return Inertia::render('Welcome', [
            'totals' => $totals,
            'recentActivities' => $recentActivities,
        ]);
    }

    public function bySaver(Request $request, string $saver): Response
    {
        $perPage = (int) $request->input('per_page', 10);
        $search = $request->input('search');

        $query = Saving::where('saver_name', $saver);

        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('saving_type', 'like', "%{$search}%")
                    ->orWhere('note', 'like', "%{$search}%");
            });
        }

        $savings = $query
            ->orderByDesc('date')
            ->orderByDesc('id')
            ->paginate($perPage)
            ->withQueryString();

        return Inertia::render('User/Savings/Index', [
            'saver' => $saver,
            'savings' => $savings,
            'filters' => [
                'search' => $search,
                'per_page' => $perPage,
            ],
        ]);
    }

    public function report(Request $request): Response
    {
        $perPage = (int) $request->input('per_page', 10);
        $search = $request->input('search');

        $query = Saving::query();

        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('saver_name', 'like', "%{$search}%")
                    ->orWhere('saving_type', 'like', "%{$search}%")
                    ->orWhere('note', 'like', "%{$search}%");
            });
        }

        $savings = $query
            ->orderByDesc('date')
            ->orderByDesc('id')
            ->paginate($perPage)
            ->withQueryString();

        return Inertia::render('User/Report', [
            'savings' => $savings,
            'filters' => [
                'search' => $search,
                'per_page' => $perPage,
            ],
        ]);
    }
}
