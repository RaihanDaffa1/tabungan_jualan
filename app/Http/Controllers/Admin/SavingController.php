<?php

namespace App\Http\Controllers\Admin;

use App\Events\SavingCreated;
use App\Events\SavingDeleted;
use App\Events\SavingUpdated;
use App\Http\Controllers\Controller;
use App\Models\Saving;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SavingController extends Controller
{
    public function index(Request $request): Response
    {
        $perPage = (int) $request->input('per_page', 10);
        $search = $request->input('search');
        $saver = $request->input('saver');

        $query = Saving::query()->orderBy('date', 'desc')->orderBy('created_at', 'desc');

        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('saver_name', 'like', "%{$search}%")
                    ->orWhere('saving_type', 'like', "%{$search}%")
                    ->orWhere('note', 'like', "%{$search}%");
            });
        }

        if ($saver) {
            $query->where('saver_name', $saver);
        }

        $savings = $query->paginate($perPage);

        // Get totals for summary
        $totals = Saving::query()
            ->selectRaw('saver_name, SUM(amount) as total')
            ->groupBy('saver_name')
            ->pluck('total', 'saver_name')
            ->toArray();

        return Inertia::render('Admin/Savings/Index', [
            'savings' => $savings,
            'filters' => [
                'search' => $search,
                'saver' => $saver,
                'per_page' => $perPage,
            ],
            'totals' => $totals,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Admin/Savings/Create');
    }

    public function edit(Saving $saving): Response
    {
        return Inertia::render('Admin/Savings/Edit', [
            'saving' => $saving,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'date' => 'required|date',
            'saver_name' => 'required|in:Bagas,Fajri,Daffa',
            'saving_type' => 'required|string|max:255',
            'amount' => 'required|numeric|min:0',
            'note' => 'nullable|string|max:255',
        ]);

        $validated['created_by'] = auth()->id();

        $saving = Saving::create($validated);

        SavingCreated::dispatch($saving);

        return redirect()->route('admin.savings.index')->with('success', 'Data tabungan berhasil ditambahkan.');
    }

    public function update(Request $request, Saving $saving)
    {
        $validated = $request->validate([
            'date' => 'required|date',
            'saver_name' => 'required|in:Bagas,Fajri,Daffa',
            'saving_type' => 'required|string|max:255',
            'amount' => 'required|numeric|min:0',
            'note' => 'nullable|string|max:255',
        ]);

        $saving->update($validated);

        SavingUpdated::dispatch($saving);

        return redirect()->route('admin.savings.index')->with('success', 'Data tabungan berhasil diperbarui.');
    }

    public function destroy(Saving $saving)
    {
        SavingDeleted::dispatch($saving);

        $saving->delete();

        return redirect()->route('admin.savings.index')->with('success', 'Data tabungan berhasil dihapus.');
    }
}
