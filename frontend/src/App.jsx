import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, BookOpenCheck, CheckCircle2, Plus } from 'lucide-react';
import AiDraftPanel from './components/AiDraftPanel';
import AuthModal from './components/AuthModal';
import BookCard from './components/BookCard';
import BookFormModal from './components/BookFormModal';
import FilterBar from './components/FilterBar';
import Header from './components/Header';
import StatsCards from './components/StatsCards';
import {
  clearStoredToken,
  createBook,
  deleteBook,
  getAiStatus,
  getBooks,
  getBookStats,
  getCurrentUser,
  getStoredToken,
  loginUser,
  registerUser,
  setStoredToken,
  updateBook,
} from './services/api';

const DEFAULT_FILTERS = {
  kategori: 'Semua',
  tersedia: 'all',
  search: '',
};

export default function App() {
  const [books, setBooks] = useState([]);
  const [stats, setStats] = useState(null);
  const [aiStatus, setAiStatus] = useState(null);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [loading, setLoading] = useState(true);
  const [apiConnected, setApiConnected] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const [user, setUser] = useState(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const [aiDraftResult, setAiDraftResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  // Restore sesi JWT saat aplikasi dibuka
  useEffect(() => {
    const token = getStoredToken();
    if (!token) return;
    getCurrentUser()
      .then((profile) => setUser(profile))
      .catch(() => {
        clearStoredToken();
        setUser(null);
      });
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [booksData, statsData, statusData] = await Promise.all([
        getBooks(filters),
        getBookStats(),
        getAiStatus().catch(() => null),
      ]);
      setBooks(booksData);
      setStats(statsData);
      if (statusData) setAiStatus(statusData);
      setApiConnected(true);
    } catch (err) {
      setApiConnected(false);
      setError(
        err.message ||
          'Gagal terhubung ke backend NestJS. Pastikan server berjalan di http://localhost:3000',
      );
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadData();
    }, 180);
    return () => clearTimeout(timer);
  }, [loadData]);

  const handleLogin = async (credentials) => {
    const res = await loginUser(credentials);
    setStoredToken(res.accessToken);
    setUser(res.user);
    showToast(`Selamat datang, ${res.user.name}. Sesi JWT aktif.`);
  };

  const handleRegister = async (payload) => {
    const res = await registerUser(payload);
    setStoredToken(res.accessToken);
    setUser(res.user);
    showToast(`Akun ${res.user.email} berhasil didaftarkan.`);
  };

  const handleLogout = () => {
    clearStoredToken();
    setUser(null);
    showToast('Anda telah keluar dari sesi.');
  };

  const requireAuthOrRun = (action) => {
    if (!user) {
      setAuthModalOpen(true);
      showToast('Silakan login terlebih dahulu untuk mengubah katalog buku.');
      return;
    }
    action();
  };

  const handleOpenAdd = () => {
    requireAuthOrRun(() => {
      setEditingBook(null);
      setAiDraftResult(null);
      setModalOpen(true);
    });
  };

  const handleOpenEdit = (book) => {
    requireAuthOrRun(() => {
      setEditingBook(book);
      setAiDraftResult(null);
      setModalOpen(true);
    });
  };

  const handleAiDraftReady = (result) => {
    setEditingBook(null);
    setAiDraftResult(result);
    setModalOpen(true);
  };

  const handleSubmitForm = async (payload) => {
    setSubmitting(true);
    try {
      if (editingBook) {
        await updateBook(editingBook.id, payload);
        showToast(`Buku "${payload.judul}" berhasil diperbarui.`);
      } else {
        await createBook(payload);
        showToast(
          aiDraftResult
            ? `Draf AI "${payload.judul}" telah dikonfirmasi & disimpan ke PostgreSQL.`
            : `Buku "${payload.judul}" berhasil disimpan ke PostgreSQL.`,
        );
      }
      setModalOpen(false);
      setEditingBook(null);
      setAiDraftResult(null);
      await loadData();
    } catch (err) {
      if (err.statusCode === 401) {
        clearStoredToken();
        setUser(null);
        setAuthModalOpen(true);
      }
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async (book) => {
    requireAuthOrRun(async () => {
      try {
        const nextStatus = !book.tersedia;
        const nextStok =
          nextStatus && book.stok === 0 ? 1 : nextStatus ? book.stok : 0;
        await updateBook(book.id, { tersedia: nextStatus, stok: nextStok });
        showToast(
          `Status "${book.judul}" diubah menjadi ${nextStatus ? 'Tersedia' : 'Stok Habis'}.`,
        );
        await loadData();
      } catch (err) {
        setError(err.message);
      }
    });
  };

  const handleDelete = async (book) => {
    requireAuthOrRun(async () => {
      const confirmed = window.confirm(
        `Hapus buku "${book.judul}" secara permanen dari PostgreSQL?`,
      );
      if (!confirmed) return;

      try {
        await deleteBook(book.id);
        showToast(`Buku "${book.judul}" berhasil dihapus.`);
        await loadData();
      } catch (err) {
        setError(err.message);
      }
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-12">
      <Header
        onAddClick={handleOpenAdd}
        apiConnected={apiConnected}
        user={user}
        onOpenAuth={() => setAuthModalOpen(true)}
        onLogout={handleLogout}
      />

      <main className="mx-auto max-w-6xl space-y-6 px-4 pt-6 sm:px-6">
        {toast && (
          <div
            role="status"
            className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 shadow-xs"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>{toast}</span>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
            <div className="flex-1">
              <p className="font-semibold">Terjadi Kendala Koneksi / Aksi API</p>
              <p className="text-xs text-rose-700">{error}</p>
            </div>
          </div>
        )}

        <AiDraftPanel
          user={user}
          aiStatus={aiStatus}
          onRequireLogin={() => setAuthModalOpen(true)}
          onDraftReady={handleAiDraftReady}
        />

        <StatsCards stats={stats} loading={loading && !stats} />

        <FilterBar
          filters={filters}
          onChange={setFilters}
          onReset={() => setFilters(DEFAULT_FILTERS)}
        />

        <section aria-label="Daftar Buku">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-bold tracking-wide text-slate-700 uppercase">
              Koleksi Buku ({books.length})
            </h2>
            <span className="text-xs text-slate-500">
              Data tersimpan permanen di PostgreSQL
            </span>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-52 animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
                >
                  <div className="h-4 w-24 rounded bg-slate-200" />
                  <div className="mt-4 h-5 w-3/4 rounded bg-slate-200" />
                  <div className="mt-3 h-3 w-1/2 rounded bg-slate-100" />
                  <div className="mt-5 h-12 w-full rounded bg-slate-100" />
                </div>
              ))}
            </div>
          ) : books.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                <BookOpenCheck className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900">
                Belum ada data buku yang sesuai
              </h3>
              <p className="mt-1 max-w-sm text-sm text-slate-500">
                Gunakan Asisten AI di atas untuk membuat draf buku dari teks
                bebas, atau tambahkan buku secara manual.
              </p>
              <button
                type="button"
                onClick={handleOpenAdd}
                className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
              >
                <Plus className="h-4 w-4" />
                <span>Tambah Buku Manual</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {books.map((book) => (
                <BookCard
                  key={book.id}
                  book={book}
                  onEdit={handleOpenEdit}
                  onDelete={handleDelete}
                  onToggleStatus={handleToggleStatus}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onLogin={handleLogin}
        onRegister={handleRegister}
      />

      <BookFormModal
        isOpen={modalOpen}
        editingBook={editingBook}
        aiDraftResult={aiDraftResult}
        submitting={submitting}
        onClose={() => {
          setModalOpen(false);
          setEditingBook(null);
          setAiDraftResult(null);
        }}
        onSubmit={handleSubmitForm}
      />
    </div>
  );
}
