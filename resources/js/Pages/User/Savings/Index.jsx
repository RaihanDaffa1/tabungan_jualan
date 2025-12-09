import { Head, Link, router } from '@inertiajs/react';

export default function SavingsIndex({ saver, savings, filters, auth }) {
    const handleSearchChange = (e) => {
        router.get(
            route('savings.by_saver', saver),
            { ...filters, search: e.target.value },
            { preserveState: true, replace: true },
        );
    };

    const handlePerPageChange = (e) => {
        router.get(
            route('savings.by_saver', saver),
            { ...filters, per_page: e.target.value },
            { preserveState: true, replace: true },
        );
    };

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
            <Head title={`Tabungan ${saver}`} />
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
                                className="flex items-center gap-2 rounded-md px-3 py-2 text-slate-700 hover:bg-slate-100"
                            >
                                <span>Dashboard</span>
                            </Link>
                            <Link
                                href={route('savings.by_saver', 'Bagas')}
                                className={`flex items-center gap-2 rounded-md px-3 py-2 ${saver === 'Bagas' ? 'bg-slate-100 font-medium text-slate-900' : 'text-slate-700 hover:bg-slate-100'}`}
                            >
                                <span>Tabungan Bagas</span>
                            </Link>
                            <Link
                                href={route('savings.by_saver', 'Fajri')}
                                className={`flex items-center gap-2 rounded-md px-3 py-2 ${saver === 'Fajri' ? 'bg-slate-100 font-medium text-slate-900' : 'text-slate-700 hover:bg-slate-100'}`}
                            >
                                <span>Tabungan Fajri</span>
                            </Link>
                            <Link
                                href={route('savings.by_saver', 'Daffa')}
                                className={`flex items-center gap-2 rounded-md px-3 py-2 ${saver === 'Daffa' ? 'bg-slate-100 font-medium text-slate-900' : 'text-slate-700 hover:bg-slate-100'}`}
                            >
                                <span>Tabungan Daffa</span>
                            </Link>
                            <Link
                                href={route('savings.report')}
                                className="flex items-center gap-2 rounded-md px-3 py-2 text-slate-700 hover:bg-slate-100"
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
                                <div className="text-xs text-slate-500">Tabungan {saver}</div>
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
                            <div className="mx-auto max-w-5xl">
                                <div className="mb-6 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                                    <div>
                                        <h1 className="text-xl font-bold text-slate-900 md:text-2xl">
                                            Tabungan {saver}
                                        </h1>
                                        <p className="text-xs text-slate-500 md:text-sm">
                                            Riwayat tabungan untuk {saver}
                                        </p>
                                    </div>
                                    <Link
                                        href={route('welcome')}
                                        className="rounded-md border border-slate-300 px-3 py-2 text-xs text-slate-700 hover:bg-slate-50 md:text-sm"
                                    >
                                        Kembali ke Dashboard
                                    </Link>
                                </div>

                                {/* Controls: per page & search */}
                                <div className="mb-3 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                                    <div className="flex items-center gap-2 text-xs md:text-sm">
                                        <span>Tampilkan</span>
                                        <select
                                            value={filters.per_page || '10'}
                                            onChange={handlePerPageChange}
                                            className="rounded border border-slate-300 px-2 py-1 text-xs md:text-sm"
                                        >
                                            <option value="10">10</option>
                                            <option value="25">25</option>
                                            <option value="50">50</option>
                                        </select>
                                        <span>data per halaman</span>
                                    </div>
                                    <div>
                                        <input
                                            type="text"
                                            placeholder="Cari jenis tabungan / catatan..."
                                            className="w-full rounded border border-slate-300 px-3 py-1 text-xs md:w-64 md:text-sm"
                                            defaultValue={filters.search || ''}
                                            onBlur={handleSearchChange}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter') {
                                                    handleSearchChange(e);
                                                }
                                            }}
                                        />
                                    </div>
                                </div>

                                {/* Tabel */}
                                <div className="overflow-x-auto rounded-lg bg-white shadow-sm ring-1 ring-slate-100">
                                    <div className="min-w-max md:min-w-0">
                                        <table className="w-full min-w-max text-left text-xs md:text-sm">
                                            <thead className="bg-slate-50 text-slate-600">
                                                <tr>
                                                    <th className="px-3 py-3 text-xs font-medium whitespace-nowrap md:py-2">Tanggal</th>
                                                    <th className="px-3 py-3 text-xs font-medium whitespace-nowrap md:py-2">Nama Penabung</th>
                                                    <th className="px-3 py-3 text-xs font-medium whitespace-nowrap md:py-2">Jenis Tabungan</th>
                                                    <th className="px-3 py-3 text-right text-xs font-medium whitespace-nowrap md:py-2">Nominal</th>
                                                    <th className="px-3 py-3 text-xs font-medium whitespace-nowrap md:py-2">Keterangan</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {savings.data.length === 0 ? (
                                                    <tr>
                                                        <td
                                                            colSpan={5}
                                                            className="px-3 py-6 text-center text-xs text-slate-500 whitespace-nowrap"
                                                        >
                                                            Belum ada data tabungan untuk {saver}.
                                                        </td>
                                                    </tr>
                                                ) : (
                                                    savings.data.map((item) => (
                                                        <tr key={item.id} className="border-t border-slate-100 hover:bg-slate-50">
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
                            </div>
                        </main>
                    </div>
                </div>
            </div>
        </>
    );
}
