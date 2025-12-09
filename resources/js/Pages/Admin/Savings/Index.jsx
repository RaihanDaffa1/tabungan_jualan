import { Head, Link, usePage, router } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export default function AdminSavingsIndex({ savings, filters, totals }) {
    const { auth, flash } = usePage().props;

    const handleSearchChange = (e) => {
        const value = e.target.value;
        router.get(
            route('admin.savings.index'),
            { ...filters, search: value },
            { preserveState: true, replace: true }
        );
    };

    const handlePerPageChange = (e) => {
        const value = e.target.value;
        router.get(
            route('admin.savings.index'),
            { ...filters, per_page: value },
            { preserveState: true, replace: true }
        );
    };

    const handleSaverFilterChange = (e) => {
        const value = e.target.value;
        router.get(
            route('admin.savings.index'),
            { ...filters, saver: value || undefined },
            { preserveState: true, replace: true }
        );
    };

    const handleDelete = (id) => {
        if (!confirm('Apakah Anda yakin ingin menghapus data tabungan ini? Data yang sudah dihapus tidak dapat dikembalikan.')) return;
        router.delete(route('admin.savings.destroy', id), {
            onSuccess: () => {
                // Refresh data setelah delete
                router.reload({ only: ['savings', 'totals'] });
            }
        });
    };

    const handleLogout = (e) => {
        e.preventDefault();
        router.post('/logout', {}, {
            onFinish: () => {
                // Force redirect ke halaman login setelah logout
                window.location.href = '/login';
            }
        });
    };

    const formatCurrency = (value) => {
        const number = Number(value || 0);
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            maximumFractionDigits: 0,
        }).format(number);
    };

    const [localSavings, setLocalSavings] = useState(savings.data);
    const [localTotals, setLocalTotals] = useState(totals || {});

    useEffect(() => {
        if (typeof window === 'undefined' || !window.Echo) return;

        const channel = window.Echo.channel('savings')
            .listen('SavingCreated', (e) => {
                const { saving } = e;
                setLocalSavings((prev) => [saving, ...prev]);
                setLocalTotals((prev) => ({
                    ...prev,
                    [saving.saver_name]: (prev[saving.saver_name] || 0) + saving.amount,
                }));
            })
            .listen('SavingUpdated', (e) => {
                const { saving } = e;
                setLocalSavings((prev) => {
                    const updated = [...prev];
                    const idx = updated.findIndex((s) => s.id === saving.id);
                    if (idx !== -1) updated[idx] = saving;
                    else updated.unshift(saving);
                    return updated;
                });
            })
            .listen('SavingDeleted', (e) => {
                const { saving } = e;
                setLocalSavings((prev) => prev.filter((s) => s.id !== saving.id));
                setLocalTotals((prev) => ({
                    ...prev,
                    [saving.saver_name]: Math.max((prev[saving.saver_name] || 0) - saving.amount, 0),
                }));
            });

        return () => {
            channel.stopListening('SavingCreated')
                .stopListening('SavingUpdated')
                .stopListening('SavingDeleted');
        };
    }, []);

    // Toast notifications
    useEffect(() => {
        if (flash?.success) {
            toast.success(flash.success);
        }
        if (flash?.error) {
            toast.error(flash.error);
        }
    }, [flash]);

    return (
        <>
            <Head title="Kelola Tabungan" />
            <div className="min-h-screen bg-slate-100 text-slate-900">
                <div className="flex min-h-screen">
                    {/* Sidebar sederhana */}
                    <aside className="hidden w-56 flex-shrink-0 flex-col border-r border-slate-200 bg-white p-4 md:flex">
                        <div className="mb-6 text-sm font-semibold text-slate-900">
                            Admin - Tabungan
                        </div>
                        <nav className="flex flex-1 flex-col gap-1 text-sm">
                            <Link
                                href={route('dashboard')}
                                className="flex items-center gap-2 rounded-md px-3 py-2 text-slate-700 hover:bg-slate-100"
                            >
                                Dashboard
                            </Link>
                            <Link
                                href={route('admin.savings.index')}
                                className="flex items-center gap-2 rounded-md px-3 py-2 text-slate-900 bg-slate-100 font-medium"
                            >
                                Data Tabungan
                            </Link>
                            <Link
                                href={route('welcome')}
                                className="mt-2 flex items-center gap-2 rounded-md px-3 py-2 text-slate-700 hover:bg-slate-100"
                            >
                                Dashboard User
                            </Link>
                        </nav>

                        {/* User & logout */}
                        <div className="mt-auto border-t border-slate-200 pt-3">
                            <div className="mb-2 text-xs text-slate-500">Logged in as</div>
                            <div className="text-sm font-medium text-slate-900">{auth.user.name}</div>
                            <button
                                onClick={handleLogout}
                                className="mt-2 w-full rounded-md px-3 py-2 text-xs text-left text-slate-700 hover:bg-slate-100"
                            >
                                Logout
                            </button>
                        </div>
                    </aside>

                    <div className="flex flex-1 flex-col">
                        {/* Header mobile */}
                        <header className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 md:hidden">
                            <div className="text-sm font-semibold text-slate-900">
                                Admin - Data Tabungan
                            </div>
                            <button
                                onClick={handleLogout}
                                className="rounded-md px-3 py-1 text-xs text-slate-700 hover:bg-slate-100"
                            >
                                Logout
                            </button>
                        </header>

                        <main className="flex-1 px-4 py-4 md:px-6 md:py-6">
                            <div className="mb-4 flex flex-col gap-2 md:mb-6 md:flex-row md:items-center md:justify-between">
                                <div>
                                    <h1 className="text-xl font-semibold text-slate-900 md:text-2xl">
                                        Data Tabungan
                                    </h1>
                                    <p className="text-xs text-slate-500 md:text-sm">
                                        Kelola data tabungan Bagas, Fajri, dan Daffa.
                                    </p>
                                </div>
                                <div className="flex flex-wrap gap-2 text-xs">
                                    <Link
                                        href={route('admin.savings.create')}
                                        className="rounded-md bg-indigo-600 px-3 py-2 font-medium text-white hover:bg-indigo-700"
                                    >
                                        Tambah Data
                                    </Link>
                                    <Link
                                        href={route('dashboard')}
                                        className="rounded-md border border-slate-300 px-3 py-2 text-xs text-slate-700 hover:bg-slate-50"
                                    >
                                        Dashboard
                                    </Link>
                                </div>
                            </div>

                            {/* Ringkasan singkat */}
                            <div className="mb-4 grid gap-3 md:grid-cols-3">
                                <div className="rounded-lg bg-white p-3 text-xs shadow-sm ring-1 ring-slate-100">
                                    <div className="text-slate-500">Total Bagas</div>
                                    <div className="text-sm font-semibold text-slate-900">
                                        {formatCurrency(localTotals.Bagas)}
                                    </div>
                                </div>
                                <div className="rounded-lg bg-white p-3 text-xs shadow-sm ring-1 ring-slate-100">
                                    <div className="text-slate-500">Total Fajri</div>
                                    <div className="text-sm font-semibold text-slate-900">
                                        {formatCurrency(localTotals.Fajri)}
                                    </div>
                                </div>
                                <div className="rounded-lg bg-white p-3 text-xs shadow-sm ring-1 ring-slate-100">
                                    <div className="text-slate-500">Total Daffa</div>
                                    <div className="text-sm font-semibold text-slate-900">
                                        {formatCurrency(localTotals.Daffa)}
                                    </div>
                                </div>
                            </div>

                            {/* Filter & search */}
                            <div className="mb-3 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                                <div className="flex flex-wrap items-center gap-2 text-xs md:text-sm">
                                    <span>Penabung:</span>
                                    <select
                                        className="rounded border border-slate-300 bg-white px-2 py-1 text-xs md:text-sm"
                                        value={filters.saver || ''}
                                        onChange={(e) => {
                                            const value = e.target.value;
                                            router.get(
                                                route('admin.savings.index'),
                                                { ...filters, saver: value || undefined },
                                                { preserveState: true, replace: true }
                                            );
                                        }}
                                    >
                                        <option value="">Semua</option>
                                        <option value="Bagas">Bagas</option>
                                        <option value="Fajri">Fajri</option>
                                        <option value="Daffa">Daffa</option>
                                    </select>
                                    <span className="ml-3">Tampilkan</span>
                                    <select
                                        className="rounded border border-slate-300 bg-white px-2 py-1 text-xs md:text-sm"
                                        value={filters.per_page || savings.per_page}
                                        onChange={(e) => {
                                            const value = e.target.value;
                                            router.get(
                                                route('admin.savings.index'),
                                                { ...filters, per_page: value },
                                                { preserveState: true, replace: true }
                                            );
                                        }}
                                    >
                                        <option value="10">10</option>
                                        <option value="25">25</option>
                                        <option value="50">50</option>
                                    </select>
                                    <span>data</span>
                                </div>
                                <div>
                                    <input
                                        type="text"
                                        placeholder="Cari nama / jenis / catatan..."
                                        className="w-full rounded border border-slate-300 px-3 py-1 text-xs md:w-64 md:text-sm"
                                        defaultValue={filters.search || ''}
                                        onChange={(e) => {
                                            const value = e.target.value;
                                            router.get(
                                                route('admin.savings.index'),
                                                { ...filters, search: value },
                                                { preserveState: true, replace: true }
                                            );
                                        }}
                                    />
                                </div>
                            </div>

                            {/* Tabel data */}
                            <div className="overflow-x-auto rounded-lg bg-white shadow-sm ring-1 ring-slate-100">
                                <div className="min-w-max md:min-w-0">
                                    <table className="w-full min-w-max text-left text-xs md:text-sm">
                                        <thead className="bg-slate-50 text-slate-600">
                                            <tr>
                                                <th className="px-3 py-3 text-xs font-medium whitespace-nowrap md:py-2">ID</th>
                                                <th className="px-3 py-3 text-xs font-medium whitespace-nowrap md:py-2">Tanggal</th>
                                                <th className="px-3 py-3 text-xs font-medium whitespace-nowrap md:py-2">Nama</th>
                                                <th className="px-3 py-3 text-xs font-medium whitespace-nowrap md:py-2">Jenis</th>
                                                <th className="px-3 py-3 text-right text-xs font-medium whitespace-nowrap md:py-2">Nominal</th>
                                                <th className="px-3 py-3 text-xs font-medium whitespace-nowrap md:py-2">Catatan</th>
                                                <th className="px-3 py-3 text-right text-xs font-medium whitespace-nowrap md:py-2">Aksi</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {localSavings.length === 0 ? (
                                                <tr>
                                                    <td
                                                        colSpan={7}
                                                        className="px-3 py-6 text-center text-xs text-slate-500 whitespace-nowrap"
                                                    >
                                                        Belum ada data tabungan.
                                                    </td>
                                                </tr>
                                            ) : (
                                                localSavings.map((item) => (
                                                    <tr key={item.id} className="border-t border-slate-100 hover:bg-slate-50">
                                                        <td className="px-3 py-3 text-xs text-slate-700 whitespace-nowrap md:py-2">
                                                            {item.id}
                                                        </td>
                                                        <td className="px-3 py-3 text-xs text-slate-700 whitespace-nowrap md:py-2">
                                                            {item.date}
                                                        </td>
                                                        <td className="px-3 py-3 text-xs text-slate-700 whitespace-nowrap md:py-2">
                                                            {item.saver_name}
                                                        </td>
                                                        <td className="px-3 py-3 text-xs text-slate-700 whitespace-nowrap md:py-2">
                                                            {item.saving_type}
                                                        </td>
                                                        <td className="px-3 py-3 text-right text-xs font-semibold text-slate-900 whitespace-nowrap md:py-2">
                                                            {formatCurrency(item.amount)}
                                                        </td>
                                                        <td className="px-3 py-3 text-xs text-slate-700 whitespace-nowrap md:py-2">
                                                            {item.note || '-'}
                                                        </td>
                                                        <td className="px-3 py-3 text-right text-xs whitespace-nowrap md:py-2">
                                                            <div className="flex flex-col gap-1 md:flex-row md:items-center md:justify-end md:gap-2">
                                                                <Link
                                                                    href={route('admin.savings.edit', item.id)}
                                                                    className="inline-flex items-center justify-center rounded border border-slate-300 px-2 py-1 text-[11px] text-slate-700 hover:bg-slate-50 md:px-2 md:py-1"
                                                                >
                                                                    Edit
                                                                </Link>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => handleDelete(item.id)}
                                                                    className="inline-flex items-center justify-center rounded border border-red-200 px-2 py-1 text-[11px] text-red-600 hover:bg-red-50 md:px-2 md:py-1"
                                                                >
                                                                    Hapus
                                                                </button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                            {/* Pagination */}
                            <div className="mt-3 flex flex-col items-center justify-between gap-2 text-xs text-slate-500 md:flex-row">
                                <div>
                                    Menampilkan {savings.from || 0} - {savings.to || 0} dari {savings.total}{' '}
                                    data
                                </div>
                                <div className="flex flex-wrap items-center gap-1">
                                    {savings.links.map((link, index) => (
                                        <button
                                            key={index}
                                            disabled={!link.url}
                                            className={`rounded px-2 py-1 text-xs ${
                                                link.active
                                                    ? 'bg-indigo-600 text-white'
                                                    : link.url
                                                      ? 'bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50'
                                                      : 'text-slate-400'
                                            }`}
                                            onClick={() => {
                                                if (!link.url) return;
                                                router.get(link.url, {}, { preserveState: true, replace: true });
                                            }}
                                            dangerouslySetInnerHTML={{ __html: link.label }}
                                        />
                                    ))}
                                </div>
                            </div>

                            {/* Toast container */}
                            <ToastContainer />
                        </main>
                    </div>
                </div>
            </div>
        </>
    );
}
