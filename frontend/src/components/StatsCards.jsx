import { BookCheck, BookX, Layers, Library } from 'lucide-react';

const CATEGORY_COLORS = {
  Teknologi: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
  Fiksi: 'bg-amber-50 text-amber-700 ring-amber-200',
  Sains: 'bg-cyan-50 text-cyan-700 ring-cyan-200',
  Bisnis: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  Sejarah: 'bg-rose-50 text-rose-700 ring-rose-200',
};

export default function StatsCards({ stats, loading }) {
  const cards = [
    {
      label: 'Total Judul',
      value: stats?.totalBuku ?? 0,
      icon: Library,
      accent: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'Tersedia',
      value: stats?.tersedia ?? 0,
      icon: BookCheck,
      accent: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Stok Habis',
      value: stats?.tidakTersedia ?? 0,
      icon: BookX,
      accent: 'bg-rose-50 text-rose-600',
    },
    {
      label: 'Total Eksemplar',
      value: stats?.totalStok ?? 0,
      icon: Layers,
      accent: 'bg-amber-50 text-amber-600',
    },
  ];

  return (
    <section aria-label="Statistik Katalog Buku" className="space-y-3">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs transition hover:shadow-sm"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-slate-500 sm:text-sm">
                  {card.label}
                </p>
                <span
                  className={`flex h-8 w-8 items-center justify-center rounded-lg ${card.accent}`}
                >
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                {loading ? '—' : card.value}
              </p>
            </div>
          );
        })}
      </div>

      {stats?.perKategori?.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200/80 bg-white px-4 py-3 text-xs">
          <span className="font-semibold text-slate-600">
            Distribusi Kategori:
          </span>
          {stats.perKategori.map((item) => (
            <span
              key={item.kategori}
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-semibold ring-1 ${
                CATEGORY_COLORS[item.kategori] ||
                'bg-slate-100 text-slate-700 ring-slate-200'
              }`}
            >
              <span>{item.kategori}</span>
              <span className="rounded-full bg-white/80 px-1.5 py-0.2 text-[11px]">
                {item.jumlahBuku} judul · {item.totalStok} stok
              </span>
            </span>
          ))}
        </div>
      )}
    </section>
  );
}
