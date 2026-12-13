import { useEffect, useState } from 'react';
import { AlertTriangle, CheckSquare, Sparkles, X } from 'lucide-react';

const CATEGORIES = ['Teknologi', 'Fiksi', 'Sains', 'Bisnis', 'Sejarah'];

const INITIAL_FORM = {
  judul: '',
  penulis: '',
  kategori: 'Teknologi',
  tahunTerbit: new Date().getFullYear(),
  stok: 1,
  tersedia: true,
  deskripsi: '',
};

export default function BookFormModal({
  isOpen,
  editingBook,
  aiDraftResult,
  submitting,
  onClose,
  onSubmit,
}) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [humanConfirmed, setHumanConfirmed] = useState(false);

  const isAiDraftMode = Boolean(aiDraftResult && !editingBook);

  useEffect(() => {
    setHumanConfirmed(false);
    if (editingBook) {
      setForm({
        judul: editingBook.judul || '',
        penulis: editingBook.penulis || '',
        kategori: editingBook.kategori || 'Teknologi',
        tahunTerbit: editingBook.tahunTerbit || 2024,
        stok: editingBook.stok ?? 1,
        tersedia: editingBook.tersedia ?? true,
        deskripsi: editingBook.deskripsi || '',
      });
    } else if (aiDraftResult?.draft) {
      setForm({
        judul: aiDraftResult.draft.judul || '',
        penulis: aiDraftResult.draft.penulis || '',
        kategori: aiDraftResult.draft.kategori || 'Teknologi',
        tahunTerbit: aiDraftResult.draft.tahunTerbit || new Date().getFullYear(),
        stok: aiDraftResult.draft.stok ?? 1,
        tersedia: aiDraftResult.draft.tersedia ?? true,
        deskripsi: aiDraftResult.draft.deskripsi || '',
      });
    } else {
      setForm(INITIAL_FORM);
    }
  }, [editingBook, aiDraftResult, isOpen]);

  if (!isOpen) return null;

  const fallbackFields = aiDraftResult?.meta?.fallbackFields || [];
  const warnings = aiDraftResult?.meta?.warnings || [];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isAiDraftMode && !humanConfirmed) return;

    const stokNumber = Number(form.stok);
    onSubmit({
      judul: form.judul.trim(),
      penulis: form.penulis.trim(),
      kategori: form.kategori,
      tahunTerbit: Number(form.tahunTerbit),
      stok: stokNumber,
      tersedia: stokNumber === 0 ? false : Boolean(form.tersedia),
      deskripsi: form.deskripsi.trim() || undefined,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div className="max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-white p-5 shadow-xl sm:max-w-lg sm:rounded-2xl sm:p-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
          <div>
            <h2 id="modal-title" className="text-lg font-bold text-slate-900">
              {editingBook
                ? 'Edit Data Buku'
                : isAiDraftMode
                  ? 'Tinjau Draf Buku Hasil AI'
                  : 'Tambah Buku Baru'}
            </h2>
            <p className="text-xs text-slate-500">
              {isAiDraftMode
                ? 'Human-in-the-Loop: data belum tersimpan di database sampai Anda mengonfirmasi.'
                : 'Data akan tersimpan permanen di PostgreSQL via Prisma ORM.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            aria-label="Tutup modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {isAiDraftMode && (
          <div className="mt-4 space-y-2.5">
            <div className="rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2.5 text-xs text-indigo-900">
              <div className="flex items-center gap-1.5 font-bold">
                <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
                <span>
                  Draf AI ({aiDraftResult.meta.provider} ·{' '}
                  {aiDraftResult.meta.model}) — Status: Belum Tersimpan
                </span>
              </div>
              <p className="mt-1 text-indigo-800">
                Periksa kembali seluruh field di bawah ini. Anda dapat mengedit
                data sebelum menyimpannya secara sadar ke PostgreSQL.
              </p>
              {fallbackFields.length > 0 && (
                <p className="mt-1.5 font-medium text-indigo-900">
                  Field dengan nilai fallback normalizer:{' '}
                  <span className="rounded bg-white/80 px-1.5 py-0.5 font-mono text-[11px]">
                    {fallbackFields.join(', ')}
                  </span>
                </p>
              )}
            </div>

            {warnings.length > 0 && (
              <div
                role="status"
                className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900"
              >
                <div className="flex items-center gap-1.5 font-bold text-amber-800">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                  <span>Catatan Normalizer &amp; Keamanan</span>
                </div>
                <ul className="mt-1 list-disc space-y-0.5 pl-4 text-amber-800">
                  {warnings.map((w, idx) => (
                    <li key={idx}>{w}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label className="mb-1 flex items-center justify-between text-xs font-semibold text-slate-700">
              <span>Judul Buku *</span>
              {fallbackFields.includes('judul') && (
                <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                  Fallback
                </span>
              )}
            </label>
            <input
              type="text"
              required
              value={form.judul}
              onChange={(e) => setForm({ ...form, judul: e.target.value })}
              placeholder="Contoh: Pragmatic Programmer"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 flex items-center justify-between text-xs font-semibold text-slate-700">
                <span>Penulis *</span>
                {fallbackFields.includes('penulis') && (
                  <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                    Fallback
                  </span>
                )}
              </label>
              <input
                type="text"
                required
                value={form.penulis}
                onChange={(e) => setForm({ ...form, penulis: e.target.value })}
                placeholder="Nama penulis"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 flex items-center justify-between text-xs font-semibold text-slate-700">
                <span>Kategori *</span>
                {fallbackFields.includes('kategori') && (
                  <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                    Fallback
                  </span>
                )}
              </label>
              <select
                value={form.kategori}
                onChange={(e) => setForm({ ...form, kategori: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 focus:outline-none"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 flex items-center justify-between text-xs font-semibold text-slate-700">
                <span>Tahun Terbit *</span>
                {fallbackFields.includes('tahunTerbit') && (
                  <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                    Fallback
                  </span>
                )}
              </label>
              <input
                type="number"
                required
                min={1900}
                max={2030}
                value={form.tahunTerbit}
                onChange={(e) =>
                  setForm({ ...form, tahunTerbit: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 flex items-center justify-between text-xs font-semibold text-slate-700">
                <span>Stok Eksemplar *</span>
                {fallbackFields.includes('stok') && (
                  <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                    Fallback
                  </span>
                )}
              </label>
              <input
                type="number"
                required
                min={0}
                value={form.stok}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setForm({ ...form, stok: val, tersedia: val > 0 });
                }}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 focus:outline-none"
              />
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm">
            <input
              type="checkbox"
              checked={form.tersedia}
              onChange={(e) => setForm({ ...form, tersedia: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            <span className="font-medium text-slate-700">
              Buku tersedia untuk dipinjam
            </span>
          </label>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Deskripsi Singkat
            </label>
            <textarea
              rows={3}
              value={form.deskripsi}
              onChange={(e) => setForm({ ...form, deskripsi: e.target.value })}
              placeholder="Ringkasan singkat isi buku..."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 focus:outline-none"
            />
          </div>

          {isAiDraftMode && (
            <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-3 text-xs text-emerald-900">
              <input
                type="checkbox"
                checked={humanConfirmed}
                onChange={(e) => setHumanConfirmed(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-emerald-400 text-emerald-600 focus:ring-emerald-500"
              />
              <span className="leading-relaxed font-medium">
                <strong>Konfirmasi Human-in-the-Loop:</strong> Saya telah
                memeriksa draf hasil AI di atas dan menyetujui secara sadar
                untuk menyimpannya ke database PostgreSQL.
              </span>
            </label>
          )}

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting || (isAiDraftMode && !humanConfirmed)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isAiDraftMode && <CheckSquare className="h-4 w-4" />}
              <span>
                {submitting
                  ? 'Menyimpan...'
                  : editingBook
                    ? 'Simpan Perubahan'
                    : isAiDraftMode
                      ? 'Konfirmasi & Simpan ke Database'
                      : 'Simpan Buku'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
