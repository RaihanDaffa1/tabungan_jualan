import { Head, Link, useForm, usePage, router } from '@inertiajs/react';

export default function Create() {
    const { auth } = usePage().props;
    const { data, setData, post, processing, errors } = useForm({
        date: '',
        saver_name: 'Bagas',
        saving_type: '',
        amount: '',
        note: '',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        
        if (confirm('Apakah Anda yakin ingin menyimpan data tabungan ini?')) {
            post(route('admin.savings.store'), {
                onSuccess: () => {
                    // Redirect ke dashboard setelah berhasil menyimpan
                    router.visit(route('dashboard'));
                }
            });
        }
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
            <Head title="Tambah Data Tabungan" />
            <div className="min-h-screen bg-slate-100 text-slate-900">
                <div className="flex min-h-screen">
                    {/* Sidebar desktop */}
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
                            <div>
                                <div className="text-sm font-semibold text-slate-900">
                                    Admin - Tambah Data
                                </div>
                            </div>
                            <button
                                onClick={handleLogout}
                                className="rounded-md px-3 py-1 text-xs text-slate-700 hover:bg-slate-100"
                            >
                                Logout
                            </button>
                        </header>

                        <main className="flex-1 p-4 md:p-8">
                            <div className="mx-auto max-w-2xl">
                                <div className="mb-6 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                                    <div>
                                        <h1 className="text-xl font-semibold text-slate-900 md:text-2xl">
                                            Tambah Data Tabungan
                                        </h1>
                                        <p className="text-xs text-slate-500 md:text-sm">
                                            Tambahkan data tabungan baru
                                        </p>
                                    </div>
                                    <Link
                                        href={route('admin.savings.index')}
                                        className="rounded-md border border-slate-300 px-3 py-2 text-xs text-slate-700 hover:bg-slate-50 md:text-sm"
                                    >
                                        Kembali
                                    </Link>
                                </div>

                                <div className="rounded-lg bg-white p-4 shadow-sm ring-1 ring-slate-100">
                                    <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
                                        <div className="flex flex-col text-xs md:text-sm">
                                            <label className="mb-1 text-slate-700">Tanggal</label>
                                            <input
                                                type="date"
                                                className="rounded border border-slate-300 px-3 py-2"
                                                value={data.date}
                                                onChange={(e) => setData('date', e.target.value)}
                                                required
                                            />
                                            {errors.date && (
                                                <span className="mt-1 text-[11px] text-red-600">{errors.date}</span>
                                            )}
                                        </div>

                                        <div className="flex flex-col text-xs md:text-sm">
                                            <label className="mb-1 text-slate-700">Nama Penabung</label>
                                            <select
                                                className="rounded border border-slate-300 px-3 py-2"
                                                value={data.saver_name}
                                                onChange={(e) => setData('saver_name', e.target.value)}
                                                required
                                            >
                                                <option value="Bagas">Bagas</option>
                                                <option value="Fajri">Fajri</option>
                                                <option value="Daffa">Daffa</option>
                                            </select>
                                            {errors.saver_name && (
                                                <span className="mt-1 text-[11px] text-red-600">{errors.saver_name}</span>
                                            )}
                                        </div>

                                        <div className="flex flex-col text-xs md:text-sm">
                                            <label className="mb-1 text-slate-700">Jenis Tabungan</label>
                                            <select
                                                className="rounded border border-slate-300 px-3 py-2"
                                                value={data.saving_type}
                                                onChange={(e) => setData('saving_type', e.target.value)}
                                                required
                                            >
                                                <option value="">Pilih jenis tabungan</option>
                                                <option value="Harian">Harian</option>
                                                <option value="Mingguan">Mingguan</option>
                                            </select>
                                            {errors.saving_type && (
                                                <span className="mt-1 text-[11px] text-red-600">{errors.saving_type}</span>
                                            )}
                                        </div>

                                        <div className="flex flex-col text-xs md:text-sm">
                                            <label className="mb-1 text-slate-700">Nominal</label>
                                            <input
                                                type="number"
                                                step="0.01"
                                                min="0"
                                                className="rounded border border-slate-300 px-3 py-2"
                                                value={data.amount}
                                                onChange={(e) => setData('amount', e.target.value)}
                                                placeholder="0"
                                                required
                                            />
                                            {errors.amount && (
                                                <span className="mt-1 text-[11px] text-red-600">{errors.amount}</span>
                                            )}
                                        </div>

                                        <div className="flex flex-col text-xs md:text-sm md:col-span-2">
                                            <label className="mb-1 text-slate-700">Keterangan (opsional)</label>
                                            <textarea
                                                className="rounded border border-slate-300 px-3 py-2"
                                                rows={3}
                                                value={data.note}
                                                onChange={(e) => setData('note', e.target.value)}
                                                placeholder="Catatan tambahan..."
                                            />
                                            {errors.note && (
                                                <span className="mt-1 text-[11px] text-red-600">{errors.note}</span>
                                            )}
                                        </div>

                                        <div className="flex flex-col gap-2 md:flex-row md:col-span-2">
                                            <button
                                                type="submit"
                                                disabled={processing}
                                                className="rounded-md bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700 disabled:opacity-50 md:text-sm"
                                            >
                                                {processing ? 'Menyimpan...' : 'Simpan Data'}
                                            </button>
                                            <Link
                                                href={route('dashboard')}
                                                className="rounded-md border border-slate-300 px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 md:text-sm"
                                            >
                                                Dashboard
                                            </Link>
                                            <Link
                                                href={route('admin.savings.index')}
                                                className="rounded-md border border-slate-300 px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 md:text-sm"
                                            >
                                                Batal
                                            </Link>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        </main>
                    </div>
                </div>
            </div>
        </>
    );
}
