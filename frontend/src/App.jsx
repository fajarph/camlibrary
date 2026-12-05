import React, { useState, useEffect, useCallback } from 'react';
import { authApi, bukuApi, peminjamanApi } from './services/api';
import Rfc7807Banner from './components/Rfc7807Banner';
import BookModal from './components/BookModal';
import AuthModal from './components/AuthModal';

export default function App() {
  const [activeTab, setActiveTab] = useState('Buku');
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('lib_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('lib_token') || '');

  const [problem, setProblem] = useState(null);

  const [books, setBooks] = useState([]);
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(false);

  const [bookModalOpen, setBookModalOpen] = useState(false);
  const [editingBook, setEditingBook] = useState(null);

  const fetchBooks = useCallback(async () => {
    setLoading(true);
    try {
      const res = await bukuApi.getAll({ limit: 20 });
      setBooks(res.data || []);
    } catch (err) {
      setProblem(err.problem || { status: 500, title: 'Fetch Error', detail: err.message });
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchLoans = useCallback(async () => {
    if (!token) return;
    try {
      const res = await peminjamanApi.getMyLoans();
      setLoans(res.data || []);
    } catch (err) {
      // Ignore if unauthenticated
    }
  }, [token]);

  useEffect(() => {
    fetchBooks();
    if (token) {
      fetchLoans();
    }
  }, [fetchBooks, fetchLoans, token]);

  const handleAuthSuccess = (userData, userToken) => {
    setUser(userData);
    setToken(userToken);
    setProblem(null);
  };

  const handleLogout = () => {
    localStorage.removeItem('lib_token');
    localStorage.removeItem('lib_user');
    setUser(null);
    setToken('');
  };

  const handleBorrow = async (bukuId) => {
    if (!token) {
      alert('Silakan login terlebih dahulu untuk meminjam buku.');
      return;
    }
    try {
      await peminjamanApi.create([{ bukuId, jumlah: 1 }]);
      alert('Berhasil mengajukan peminjaman!');
      fetchBooks();
      fetchLoans();
    } catch (err) {
      setProblem(err.problem || { status: 500, title: 'Gagal Meminjam', detail: err.message });
    }
  };

  const handleReturn = async (loanId) => {
    try {
      await peminjamanApi.kembalikan(loanId);
      alert('Buku berhasil dikembalikan!');
      fetchBooks();
      fetchLoans();
    } catch (err) {
      setProblem(err.problem || { status: 500, title: 'Gagal Mengembalikan', detail: err.message });
    }
  };

  const handleSaveBook = async (bookData) => {
    try {
      if (editingBook) {
        await bukuApi.update(editingBook._id, bookData);
      } else {
        await bukuApi.create(bookData);
      }
      setBookModalOpen(false);
      setEditingBook(null);
      fetchBooks();
    } catch (err) {
      setProblem(err.problem || { status: 500, title: 'Gagal Menyimpan Buku', detail: err.message });
    }
  };

  const handleDeleteBook = async (id) => {
    if (!window.confirm('Yakin ingin menghapus buku ini?')) return;
    try {
      await bukuApi.delete(id);
      fetchBooks();
    } catch (err) {
      setProblem(err.problem || { status: 500, title: 'Gagal Menghapus Buku', detail: err.message });
    }
  };

  const activeLoans = loans.filter((l) => l.status === 'DIPINJAM');
  const returnedLoans = loans.filter((l) => l.status === 'DIKEMBALIKAN');

  const getInitials = (name) => {
    if (!name) return 'AD';
    return name.split(' ').map((n) => n[0]).join('').substring(0, 2).toUpperCase();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      {/* Header Universitas Paramadina */}
      <header className="navbar">
        <div className="nav-container">
          <div className="brand-section">
            <div className="brand-logo-icon">M</div>
            <nav>
              <ul className="nav-links">
                {['Buku', 'E-Book', 'Favorit', 'Sedang Diminta', 'Bantuan'].map((tab) => (
                  <li key={tab}>
                    <button
                      className={`nav-link-btn ${activeTab === tab ? 'active' : ''}`}
                      onClick={() => setActiveTab(tab)}
                    >
                      {tab}
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          {user ? (
            <div className="user-profile-menu" onClick={handleLogout} title="Klik untuk Logout">
              <div className="avatar-circle">{getInitials(user.nama)}</div>
              <div className="user-info-text">
                <span className="user-name">{user.nama || 'Admin'}</span>
                <span className="user-id">{user.nomorAnggota || 'J3C118124'}</span>
              </div>
            </div>
          ) : (
            <button className="btn-primary" style={{ padding: '6px 14px', fontSize: '0.85rem' }} onClick={() => setUser(null)}>
              Login System
            </button>
          )}
        </div>
      </header>

      {/* Main Content Area */}
      <main className="main-wrapper">
        <Rfc7807Banner problem={problem} onClose={() => setProblem(null)} />

        {!user ? (
          <AuthModal onAuthSuccess={handleAuthSuccess} authApi={authApi} onProblem={setProblem} />
        ) : (
          <div className="dashboard-grid">
            {/* Left Main Content */}
            <div className="left-content">
              {/* Profile Banner */}
              <div className="profile-banner-card">
                <div className="banner-user-detail">
                  <div className="banner-avatar">{getInitials(user.nama)}</div>
                  <div>
                    <h3 style={{ margin: 0, fontSize: '1.05rem', color: '#154c79' }}>{user.nama}</h3>
                    <p style={{ margin: 0, fontSize: '0.85rem', color: '#718096' }}>{user.nomorAnggota} ({user.role?.toUpperCase()})</p>
                  </div>
                </div>

                <div className="banner-divider"></div>

                <div className="banner-stat">
                  <div className="banner-stat-value">{returnedLoans.length}</div>
                  <div className="banner-stat-label">Buku dikembalikan</div>
                </div>

                <div className="banner-divider"></div>

                <div className="banner-stat">
                  <div className="banner-stat-value">{activeLoans.length}</div>
                  <div className="banner-stat-label">Buku dipinjam</div>
                </div>
              </div>

              {/* Admin Quick Action */}
              {user.role === 'admin' && (
                <div style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h3 style={{ margin: 0, color: '#154c79', fontSize: '1.1rem' }}>⚙️ Panel Kelola Admin</h3>
                  <button className="btn-primary" onClick={() => { setEditingBook(null); setBookModalOpen(true); }}>
                    + Tambah Buku Baru
                  </button>
                </div>
              )}

              {/* Section 1: Buku yang sedang dipinjam */}
              <div className="dashboard-section">
                <div className="section-header">
                  <div className="section-title">
                    <span className="section-title-icon">📚</span>
                    <span>Buku yang sedang dipinjam</span>
                  </div>
                  <button className="view-all-link">Lihat Semua →</button>
                </div>

                {activeLoans.length === 0 ? (
                  <p className="empty-data-text">Data peminjaman tidak ditemukan</p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {activeLoans.map((loan) => (
                      <div key={loan._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                        <div>
                          <strong style={{ fontSize: '0.9rem', color: '#1e293b' }}>
                            {loan.items?.map((i) => i.judulSnapshot).join(', ') || 'Buku Perpustakaan'}
                          </strong>
                          <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                            Jatuh tempo: {new Date(loan.tanggalJatuhTempo).toLocaleDateString('id-ID')}
                          </div>
                        </div>
                        <button className="btn-detail" onClick={() => handleReturn(loan._id)}>
                          Kembalikan
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Section 2: Buku yang sudah dikembalikan */}
              <div className="dashboard-section">
                <div className="section-header">
                  <div className="section-title">
                    <span className="section-title-icon">📗</span>
                    <span>Buku yang sudah dikembalikan</span>
                  </div>
                  <button className="view-all-link">Lihat Semua →</button>
                </div>

                {returnedLoans.length === 0 ? (
                  <p className="empty-data-text">Data buku tidak ditemukan</p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {returnedLoans.map((loan) => (
                      <div key={loan._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                        <div>
                          <strong style={{ fontSize: '0.9rem', color: '#1e293b' }}>
                            {loan.items?.map((i) => i.judulSnapshot).join(', ')}
                          </strong>
                          <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                            Dikembalikan: {new Date(loan.tanggalKembali || loan.updatedAt).toLocaleDateString('id-ID')}
                          </div>
                        </div>
                        <span style={{ fontSize: '0.78rem', color: '#16a34a', fontWeight: 600 }}>SELESAI</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Section 3: Katalog / Ebook favorit */}
              <div className="dashboard-section">
                <div className="section-header">
                  <div className="section-title">
                    <span className="section-title-icon">📖</span>
                    <span>Katalog Buku Universitas Paramadina Digital Library</span>
                  </div>
                  <button className="view-all-link">Lihat Semua →</button>
                </div>

                {loading ? (
                  <p className="empty-data-text">Memuat katalog buku...</p>
                ) : books.length === 0 ? (
                  <p className="empty-data-text">Data favorit tidak ditemukan</p>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '1rem', marginTop: '1rem' }}>
                    {books.map((buku) => (
                      <div key={buku._id} style={{ border: '1px solid #e2e8f0', borderRadius: '8px', padding: '1rem', background: '#ffffff', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                        <div>
                          <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: '#0d9488', fontWeight: 700 }}>{buku.kategori}</span>
                          <h4 style={{ margin: '4px 0', fontSize: '0.95rem', color: '#154c79' }}>{buku.judul}</h4>
                          <p style={{ fontSize: '0.8rem', color: '#64748b', margin: '2px 0 8px' }}>{buku.penulis}</p>
                          <p style={{ fontSize: '0.78rem', color: '#334155' }}>Stok: <strong>{buku.stokTersedia}</strong> eksemplar</p>
                        </div>
                        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                          <button
                            className="btn-primary"
                            style={{ flex: 1, padding: '6px', fontSize: '0.8rem' }}
                            disabled={buku.stokTersedia < 1}
                            onClick={() => handleBorrow(buku._id)}
                          >
                            {buku.stokTersedia > 0 ? 'Pinjam' : 'Habis'}
                          </button>

                          {user.role === 'admin' && (
                            <>
                              <button
                                style={{ padding: '6px 10px', background: '#f59e0b', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '0.8rem' }}
                                onClick={() => { setEditingBook(buku); setBookModalOpen(true); }}
                              >
                                Edit
                              </button>
                              <button
                                style={{ padding: '6px 10px', background: '#ef4444', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '0.8rem' }}
                                onClick={() => handleDeleteBook(buku._id)}
                              >
                                Hapus
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right Sidebar */}
            <div className="right-sidebar">
              {/* Widget Kalender */}
              <div className="calendar-card">
                <div className="calendar-header">Kalender</div>
                <div className="calendar-grid">
                  {['01', '02', '03', '04', '05', '06', '07'].map((d) => <div key={d} className="cal-day-cell">{d}</div>)}
                  {['08', '09', '10', '11', '12', '13', '14'].map((d) => <div key={d} className="cal-day-cell">{d}</div>)}
                  {['15', '16', '17', '18', '19', '20', '21'].map((d) => (
                    <div key={d} className={`cal-day-cell ${d === '16' ? 'active-today' : ''}`}>{d}</div>
                  ))}
                  {['22', '23', '24', '25', '26', '27', '28'].map((d) => <div key={d} className="cal-day-cell">{d}</div>)}
                  {['29', '30'].map((d) => <div key={d} className="cal-day-cell">{d}</div>)}
                </div>
                <div className="cal-month-footer">November</div>
              </div>

              {/* Widget Riwayat Denda */}
              <div className="denda-card">
                <div className="denda-header">Riwayat Denda</div>
                <div className="denda-box">
                  <div>
                    <div style={{ fontSize: '0.8rem', color: '#475569' }}>💳 Total dendamu:</div>
                    <div className="denda-amount">Rp4,500-</div>
                  </div>
                  <button className="btn-detail">Lihat Detil</button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Modal Edit/Tambah Buku Admin */}
      <BookModal
        isOpen={bookModalOpen}
        onClose={() => setBookModalOpen(false)}
        onSave={handleSaveBook}
        editingBook={editingBook}
      />

      {/* Footer Universitas Paramadina */}
      <footer className="footer">
        Hak Cipta © 2021 Perpustakaan Digital Universitas Paramadina Universitas Paramadina. All right reserved.
      </footer>
    </div>
  );
}