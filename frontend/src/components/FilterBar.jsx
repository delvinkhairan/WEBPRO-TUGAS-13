import { RotateCcw, Search, SlidersHorizontal } from 'lucide-react';

const CATEGORIES = ['Semua', 'Teknologi', 'Fiksi', 'Sains', 'Bisnis', 'Sejarah'];

export default function FilterBar({ filters, onChange, onReset }) {
  const hasActiveFilter =
    filters.kategori !== 'Semua' ||
    filters.tersedia !== 'all' ||
    filters.search.trim() !== '';

  return (
    <section
      aria-label="Filter dan Pencarian Buku"
      className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs"
    >
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => onChange({ ...filters, search: e.target.value })}
            placeholder="Cari judul buku, penulis, atau deskripsi..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
          <div className="relative">
            <SlidersHorizontal className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <select
              aria-label="Filter kategori"
              value={filters.kategori}
              onChange={(e) =>
                onChange({ ...filters, kategori: e.target.value })
              }
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-3 pl-8 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:bg-white focus:outline-none sm:w-auto sm:text-sm"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'Semua' ? 'Semua Kategori' : cat}
                </option>
              ))}
            </select>
          </div>

          <select
            aria-label="Filter ketersediaan"
            value={filters.tersedia}
            onChange={(e) => onChange({ ...filters, tersedia: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:bg-white focus:outline-none sm:w-auto sm:text-sm"
          >
            <option value="all">Semua Status</option>
            <option value="true">Tersedia</option>
            <option value="false">Stok Habis</option>
          </select>

          {hasActiveFilter && (
            <button
              type="button"
              onClick={onReset}
              className="col-span-2 inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 sm:col-span-1"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
