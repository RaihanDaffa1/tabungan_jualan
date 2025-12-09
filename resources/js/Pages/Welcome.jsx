import { Head, Link, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';

export default function Welcome({ totals, recentActivities }) {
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

    return (
        <>
            <Head title="Dashboard Tabungan" />
            <div className="min-h-screen bg-slate-100 text-slate-900">
                <div className="flex min-h-screen">
                    {/* Sidebar desktop */}
                    <aside className="hidden w-64 flex-shrink-0 flex-col border-r border-slate-200 bg-white p-4 md:flex">
                        <div className="mb-8 flex items-center gap-2">
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-600 text-white text-lg font-bold">
                                T
                            </div>
                            <div>
                                <div className="text-sm font-semibold text-slate-900">
                                    Tabungan Jualan
                                </div>
                                <div className="text-xs text-slate-500">
                                    Dashboard User
                                </div>
                            </div>
                        </div>

                        <nav className="flex flex-1 flex-col gap-1 text-sm">
                            <Link
                                href={route('welcome')}
                                className="flex items-center gap-2 rounded-md px-3 py-2 text-slate-900 bg-slate-100 font-medium"
                            >
                                <span>Dashboard</span>
                            </Link>
                            <Link
                                href={route('savings.by_saver', 'Bagas')}
                                className="flex items-center gap-2 rounded-md px-3 py-2 text-slate-700 hover:bg-slate-100"
                            >
                                <span>Tabungan Bagas</span>
                            </Link>
                            <Link
                                href={route('savings.by_saver', 'Fajri')}
                                className="flex items-center gap-2 rounded-md px-3 py-2 text-slate-700 hover:bg-slate-100"
                            >
                                <span>Tabungan Fajri</span>
                            </Link>
                            <Link
                                href={route('savings.by_saver', 'Daffa')}
                                className="flex items-center gap-2 rounded-md px-3 py-2 text-slate-700 hover:bg-slate-100"
                            >
                                <span>Tabungan Daffa</span>
                            </Link>
                            <Link
                                href={route('savings.report')}
                                className="mt-2 flex items-center gap-2 rounded-md px-3 py-2 text-slate-700 hover:bg-slate-100"
                            >
                                <span>Laporan Gabungan</span>
                            </Link>
                            {auth.user && (
                                <>
                                    <Link
                                        href={route('dashboard')}
                                        className="mt-2 flex items-center gap-2 rounded-md px-3 py-2 text-slate-700 hover:bg-slate-100"
                                    >
                                        <span>Dashboard Admin</span>
                                    </Link>
                                    <form method="post" action={route('logout')} className="mt-2">
                                        <button
                                            type="submit"
                                            className="w-full rounded-md px-3 py-2 text-left text-xs text-slate-700 hover:bg-slate-100"
                                        >
                                            Logout
                                        </button>
                                    </form>
                                </>
                            )}
                        </nav>
                    </aside>

                    {/* Konten utama */}
                    <div className="flex flex-1 flex-col">
                        {/* Header mobile */}
                        <header className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 md:hidden">
                            <div>
                                <div className="text-sm font-semibold text-slate-900">
                                    Tabungan Jualan
                                </div>
                                <div className="text-xs text-slate-500">Dashboard User</div>
                            </div>
                            <div className="flex items-center gap-2">
                                {auth.user ? (
                                    <form method="post" action={route('logout')}>
                                        <button
                                            type="submit"
                                            className="rounded-md px-3 py-1 text-xs text-slate-700 hover:bg-slate-100"
                                        >
                                            Logout
                                        </button>
                                    </form>
                                ) : (
                                    <Link
                                        href={route('login')}
                                        className="rounded-md bg-indigo-600 px-3 py-1 text-xs font-medium text-white hover:bg-indigo-700"
                                    >
                                        Login
                                    </Link>
                                )}
                            </div>
                        </header>

                        {/* Main content */}
                        <main className="flex-1 p-4 md:p-8">
                            <div className="mx-auto max-w-6xl">
                                <div className="mb-6">
                                    <h1 className="text-xl font-bold text-slate-900 md:text-2xl">
                                        Dashboard Tabungan
                                    </h1>
                                    <p className="text-xs text-slate-500 md:text-sm">
                                        Ringkasan tabungan Bagas, Fajri, dan Daffa
                                    </p>
                                </div>

                                {/* Grid cards - responsive */}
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

                                {/* Grid dua kolom di desktop, stack di mobile */}
                                <div className="grid gap-4 md:grid-cols-[2fr,1.4fr]">
                                    {/* Aktivitas terbaru */}
                                    <section className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-100">
                                        <div className="mb-3 flex items-center justify-between">
                                            <h2 className="text-sm font-semibold text-slate-900 md:text-base">
                                                Aktivitas Terbaru
                                            </h2>
                                            <span className="text-xs text-slate-500">Realtime viewer</span>
                                        </div>
                                        <div className="overflow-x-auto">
                                            <div className="min-w-max md:min-w-0">
                                                <div className="max-h-72 space-y-2 overflow-y-auto text-xs md:text-sm">
                                                    {localActivities && localActivities.length > 0 ? (
                                                        localActivities.map((item) => (
                                                            <div
                                                                key={item.id}
                                                                className="flex items-center justify-between rounded-md border border-slate-100 bg-slate-50 px-3 py-2 text-slate-700 whitespace-nowrap"
                                                            >
                                                                <div>
                                                                    <div className="text-xs font-semibold text-slate-900 md:text-sm whitespace-nowrap">
                                                                        {item.saver_name} - {formatCurrency(item.amount)}
                                                                    </div>
                                                                    <div className="text-[11px] text-slate-500 md:text-xs whitespace-nowrap">
                                                                        {item.date}{' '}
                                                                        <span className="text-slate-400">
                                                                            ({item.saving_type})
                                                                        </span>
                                                                    </div>
                                                                </div>
                                                                <div className="text-xs text-slate-400 md:text-xs whitespace-nowrap">
                                                                    {item.note ? `${item.note.slice(0, 20)}...` : '-'}
                                                                </div>
                                                            </div>
                                                        ))
                                                    ) : (
                                                        <div className="px-3 py-2 text-center text-xs text-slate-500 whitespace-nowrap">
                                                            Belum ada aktivitas.
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </section>

                                    {/* Quick actions */}
                                    <section className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-100">
                                        <h2 className="mb-3 text-sm font-semibold text-slate-900 md:text-base">
                                            Quick Actions
                                        </h2>
                                        <div className="space-y-2 text-xs md:text-sm">
                                            <Link
                                                href={route('savings.by_saver', 'Bagas')}
                                                className="block rounded-md px-3 py-2 text-slate-700 hover:bg-slate-100"
                                            >
                                                Lihat Tabungan Bagas
                                            </Link>
                                            <Link
                                                href={route('savings.by_saver', 'Fajri')}
                                                className="block rounded-md px-3 py-2 text-slate-700 hover:bg-slate-100"
                                            >
                                                Lihat Tabungan Fajri
                                            </Link>
                                            <Link
                                                href={route('savings.by_saver', 'Daffa')}
                                                className="block rounded-md px-3 py-2 text-slate-700 hover:bg-slate-100"
                                            >
                                                Lihat Tabungan Daffa
                                            </Link>
                                            <Link
                                                href={route('savings.report')}
                                                className="block rounded-md px-3 py-2 text-slate-700 hover:bg-slate-100"
                                            >
                                                Lihat Laporan Gabungan
                                            </Link>
                                            {auth.user && (
                                                <Link
                                                    href={route('dashboard')}
                                                    className="mt-2 block rounded-md bg-indigo-600 px-3 py-2 text-center font-medium text-white hover:bg-indigo-700"
                                                >
                                                    Dashboard Admin
                                                </Link>
                                            )}
                                        </div>
                                    </section>
                                </div>
                            </div>
                        </main>
                    </div>
                </div>
            </div>
        </>
    );
}
