import { Head, Link, usePage, router } from '@inertiajs/react';
import { useEffect, useState } from 'react';

export default function Dashboard({ totals, recentActivities }) {
    const { auth } = usePage().props;

    const [localTotals, setLocalTotals] = useState(totals || {});
    const [localActivities, setLocalActivities] = useState(recentActivities || []);

    useEffect(() => {
        if (typeof window === 'undefined' || !window.Echo) return;

        const channel = window.Echo.channel('savings')
            .listen('SavingCreated', (e) => {
                const { saving } = e;
                setLocalActivities((prev) => [saving, ...prev.slice(0, 9)]);
                setLocalTotals((prev) => ({
                    ...prev,
                    [saving.saver_name]: (prev[saving.saver_name] || 0) + saving.amount,
                }));
            })
            .listen('SavingUpdated', (e) => {
                const { saving } = e;
                setLocalActivities((prev) => {
                    const updated = [...prev];
                    const idx = updated.findIndex((a) => a.id === saving.id);
                    if (idx !== -1) updated[idx] = saving;
                    else updated.unshift(saving);
                    return updated.slice(0, 10);
                });
            })
            .listen('SavingDeleted', (e) => {
                const { saving } = e;
                setLocalActivities((prev) => prev.filter((a) => a.id !== saving.id));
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

    const cards = [
        { label: 'Tabungan Bagas', key: 'Bagas', color: 'bg-blue-500' },
        { label: 'Tabungan Fajri', key: 'Fajri', color: 'bg-emerald-500' },
        { label: 'Tabungan Daffa', key: 'Daffa', color: 'bg-amber-500' },
    ];

    const formatCurrency = (value) => {
        const number = Number(value || 0);
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            maximumFractionDigits: 0,
        }).format(number);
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

    return (
        <>
            <Head title="Dashboard Admin" />
            <div className="min-h-screen bg-slate-100 text-slate-900">
                <div className="flex min-h-screen">
                    {/* Sidebar */}
                    <aside className="hidden w-64 flex-shrink-0 flex-col border-r border-slate-200 bg-white p-4 md:flex">
                        <div className="mb-8 flex items-center gap-2">
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-600 text-white text-lg font-bold">
                                A
                            </div>
                            <div>
                                <div className="text-sm font-semibold text-slate-900">
                                    Tabungan Jualan
                                </div>
                                <div className="text-xs text-slate-500">
                                    Dashboard Admin
                                </div>
                            </div>
                        </div>

                        <nav className="flex flex-1 flex-col gap-1 text-sm">
                            <Link
                                href={route('dashboard')}
                                className="flex items-center gap-2 rounded-md px-3 py-2 text-slate-900 bg-slate-100 font-medium"
                            >
                                <span>Dashboard</span>
                            </Link>
                            <Link
                                href={route('admin.savings.index')}
                                className="flex items-center gap-2 rounded-md px-3 py-2 text-slate-700 hover:bg-slate-100"
                            >
                                <span>Data Tabungan</span>
                            </Link>
                            <Link
                                href={route('welcome')}
                                className="mt-2 flex items-center gap-2 rounded-md px-3 py-2 text-slate-700 hover:bg-slate-100"
                            >
                                <span>Dashboard User</span>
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

                        {/* Total per penabung */}
                        <div className="mt-4 border-t border-slate-200 pt-3">
                            <div className="mb-2 text-xs font-medium text-slate-500">Total Tabungan</div>
                            <div className="space-y-2">
                                <div className="flex items-center justify-between text-xs">
                                    <span className="text-slate-600">Bagas</span>
                                    <span className="font-medium text-slate-900">{formatCurrency(localTotals.Bagas || 0)}</span>
                                </div>
                                <div className="flex items-center justify-between text-xs">
                                    <span className="text-slate-600">Fajri</span>
                                    <span className="font-medium text-slate-900">{formatCurrency(localTotals.Fajri || 0)}</span>
                                </div>
                                <div className="flex items-center justify-between text-xs">
                                    <span className="text-slate-600">Daffa</span>
                                    <span className="font-medium text-slate-900">{formatCurrency(localTotals.Daffa || 0)}</span>
                                </div>
                            </div>
                        </div>
                    </aside>

                    {/* Konten utama */}
                    <div className="flex flex-1 flex-col">
                        {/* Header mobile */}
                        <header className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 md:hidden">
                            <div>
                                <div className="text-sm font-semibold text-slate-900">
                                    Tabungan Jualan - Admin
                                </div>
                                <div className="text-xs text-slate-500">Dashboard</div>
                            </div>
                            <button
                                onClick={handleLogout}
                                className="rounded-md px-3 py-1 text-xs text-slate-700 hover:bg-slate-100"
                            >
                                Logout
                            </button>
                        </header>

                        <main className="flex-1 px-4 py-4 md:px-8 md:py-6">
                            <div className="mb-4 flex flex-col gap-2 md:mb-6 md:flex-row md:items-center md:justify-between">
                                <div>
                                    <h1 className="text-xl font-semibold text-slate-900 md:text-2xl">
                                        Dashboard Admin
                                    </h1>
                                    <p className="text-xs text-slate-500 md:text-sm">
                                        Total tabungan dan aktivitas terbaru dari Bagas, Fajri, dan Daffa.
                                    </p>
                                </div>
                                <div className="flex flex-wrap gap-2 text-xs">
                                    <Link
                                        href={route('admin.savings.index')}
                                        className="rounded-md bg-indigo-600 px-3 py-2 font-medium text-white hover:bg-indigo-700"
                                    >
                                        Tambah / Kelola Data
                                    </Link>
                                </div>
                            </div>

                            {/* Ringkasan total */}
                            <section className="mb-6 grid gap-4 md:grid-cols-3">
                                {cards.map((card) => (
                                    <div
                                        key={card.key}
                                        className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-100"
                                    >
                                        <div className="mb-1 text-xs font-medium uppercase tracking-wide text-slate-500">
                                            {card.label}
                                        </div>
                                        <div className="mb-3 text-lg font-semibold text-slate-900 md:text-xl">
                                            {formatCurrency(localTotals[card.key])}
                                        </div>
                                        <div className="flex items-center justify-between text-xs text-slate-500">
                                            <span>Total saat ini</span>
                                            <span
                                                className={`inline-flex h-6 items-center rounded-full px-3 text-[11px] font-medium text-white ${card.color}`}
                                            >
                                                {card.key}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </section>

                            <div className="grid gap-4 md:grid-cols-[2fr,1.4fr]">
                                <section className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-100">
                                    <div className="mb-3 flex items-center justify-between">
                                        <h2 className="text-sm font-semibold text-slate-900 md:text-base">
                                            Aktivitas Terbaru
                                        </h2>
                                        <span className="text-xs text-slate-500">Realtime viewer</span>
                                    </div>
                                    <div className="max-h-72 space-y-2 overflow-y-auto text-xs md:text-sm">
                                        {localActivities && localActivities.length > 0 ? (
                                            localActivities.map((item) => (
                                                <div
                                                    key={item.id}
                                                    className="flex items-center justify-between rounded-md border border-slate-100 bg-slate-50 px-3 py-2 text-slate-700"
                                                >
                                                    <div>
                                                        <div className="text-xs font-semibold text-slate-900 md:text-sm">
                                                            {item.saver_name} - {formatCurrency(item.amount)}
                                                        </div>
                                                        <div className="text-[11px] text-slate-500 md:text-xs">
                                                            {item.date}{' '}
                                                            {item.saving_type && `• ${item.saving_type}`}
                                                            {item.note && ` • ${item.note}`}
                                                        </div>
                                                    </div>
                                                </div>
                                            ))
                                        ) : (
                                            <div className="rounded-md border border-dashed border-slate-200 bg-slate-50 px-3 py-6 text-center text-xs text-slate-500">
                                                Belum ada aktivitas tabungan.
                                            </div>
                                        )}
                                    </div>
                                </section>

                                <section className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-100">
                                    <div className="mb-3 flex items-center justify-between">
                                        <h2 className="text-sm font-semibold text-slate-900 md:text-base">
                                            Quick Actions
                                        </h2>
                                    </div>
                                    <div className="space-y-2 text-sm">
                                        <Link
                                            href={route('admin.savings.index')}
                                            className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-slate-700 hover:bg-slate-50"
                                        >
                                            <span>Tambah data tabungan</span>
                                            <span className="text-xs text-slate-400">/admin/savings</span>
                                        </Link>
                                        <Link
                                            href={route('admin.savings.index', { saver: 'Bagas' })}
                                            className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-slate-700 hover:bg-slate-50"
                                        >
                                            <span>Kelola tabungan Bagas</span>
                                            <span className="text-xs text-slate-400">Bagas</span>
                                        </Link>
                                        <Link
                                            href={route('admin.savings.index', { saver: 'Fajri' })}
                                            className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-slate-700 hover:bg-slate-50"
                                        >
                                            <span>Kelola tabungan Fajri</span>
                                            <span className="text-xs text-slate-400">Fajri</span>
                                        </Link>
                                        <Link
                                            href={route('admin.savings.index', { saver: 'Daffa' })}
                                            className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-slate-700 hover:bg-slate-50"
                                        >
                                            <span>Kelola tabungan Daffa</span>
                                            <span className="text-xs text-slate-400">Daffa</span>
                                        </Link>
                                    </div>
                                </section>
                            </div>
                        </main>
                    </div>
                </div>
            </div>
        </>
    );
}
