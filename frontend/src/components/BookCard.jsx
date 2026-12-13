import { Calendar, Edit3, Package, Trash2, User } from 'lucide-react';

const BADGE_STYLE = {
  Teknologi: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
  Fiksi: 'bg-amber-50 text-amber-700 ring-amber-200',
  Sains: 'bg-cyan-50 text-cyan-700 ring-cyan-200',
  Bisnis: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  Sejarah: 'bg-rose-50 text-rose-700 ring-rose-200',
};

export default function BookCard({ book, onEdit, onDelete, onToggleStatus }) {
  return (
    <article className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:shadow-md">
      <div>
        <div className="flex items-start justify-between gap-2">
          <span
            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${
              BADGE_STYLE[book.kategori] ||
              'bg-slate-100 text-slate-700 ring-slate-200'
            }`}
          >
            {book.kategori}
          </span>
          <button
            type="button"
            onClick={() => onToggleStatus(book)}
            title="Klik untuk ubah status ketersediaan"
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold transition ${
              book.tersedia
                ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                book.tersedia ? 'bg-emerald-500' : 'bg-rose-500'
              }`}
            />
            {book.tersedia ? 'Tersedia' : 'Stok Habis'}
          </button>
        </div>

        <h3 className="mt-3 line-clamp-2 text-base font-bold text-slate-900">
          {book.judul}
        </h3>

        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1">
            <User className="h-3.5 w-3.5 text-slate-400" />
            {book.penulis}
          </span>
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5 text-slate-400" />
            {book.tahunTerbit}
          </span>
        </div>

        <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-slate-600">
          {book.deskripsi || 'Belum ada deskripsi untuk buku ini.'}
        </p>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600">
          <Package className="h-3.5 w-3.5 text-indigo-500" />
          Stok: <strong className="text-slate-900">{book.stok}</strong> eks
        </span>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onEdit(book)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
          >
            <Edit3 className="h-3.5 w-3.5" />
            <span>Edit</span>
          </button>
          <button
            type="button"
            onClick={() => onDelete(book)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-rose-600 transition hover:border-rose-200 hover:bg-rose-50"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Hapus</span>
          </button>
        </div>
      </div>
    </article>
  );
}
