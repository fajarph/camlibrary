import React, { useState } from 'react';

export default function AuthModal({ onAuthSuccess, authApi, onProblem }) {
  const [mode, setMode] = useState('login');
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    nomorAnggota: 'ANG-2026-001',
    nama: 'Budi Santoso',
    email: 'budi@example.com',
    password: 'password123',
    role: 'anggota',
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const fillDemo = (role) => {
    setMode('login');
    if (role === 'admin') {
      setForm({
        nomorAnggota: 'ADM-J3C118124',
        nama: 'Admin Universitas Paramadina',
        email: 'admin@universitas.paramadina.ac.id',
        password: 'password123',
        role: 'admin',
      });
    } else {
      setForm({
        nomorAnggota: 'ANG-2026-001',
        nama: 'Budi Santoso',
        email: 'budi@example.com',
        password: 'password123',
        role: 'anggota',
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res =
        mode === 'login'
          ? await authApi.login({ email: form.email, password: form.password })
          : await authApi.register(form);

      localStorage.setItem('lib_token', res.token);
      localStorage.setItem('lib_user', JSON.stringify(res.data));
      onAuthSuccess(res.data, res.token);
    } catch (err) {
      onProblem(err.problem || { status: 500, title: 'Auth Error', detail: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page-container">
      <div className="auth-card">
        <h2 className="auth-card-title">
          {mode === 'login' ? 'Login Perpustakaan Digital' : 'Pendaftaran Anggota Baru'}
        </h2>
        <p style={{ textAlign: 'center', color: '#718096', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
          Universitas Paramadina Universitas Paramadina
        </p>

        <form onSubmit={handleSubmit}>
          {mode === 'register' && (
            <>
              <div className="form-group">
                <label className="form-label">Nomor Anggota / NIM</label>
                <input className="form-control" name="nomorAnggota" value={form.nomorAnggota} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">Nama Lengkap</label>
                <input className="form-control" name="nama" value={form.nama} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">Role Pendaftaran</label>
                <select className="form-control" name="role" value={form.role} onChange={handleChange}>
                  <option value="anggota">Anggota / Mahasiswa</option>
                  <option value="admin">Admin Perpustakaan</option>
                </select>
              </div>
            </>
          )}

          <div className="form-group">
            <label className="form-label">Alamat Email</label>
            <input type="email" className="form-control" name="email" value={form.email} onChange={handleChange} required />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input type="password" className="form-control" name="password" value={form.password} onChange={handleChange} required />
          </div>

          <button type="submit" className="btn-primary" style={{ width: '100%' }} disabled={loading}>
            {loading ? 'Memproses...' : mode === 'login' ? 'Masuk ke Sistem' : 'Daftar Sekarang'}
          </button>
        </form>

        <div style={{ margin: '1.25rem 0', textAlign: 'center', fontSize: '0.85rem' }}>
          {mode === 'login' ? (
            <span>Belum punya akun? <a style={{ color: '#154c79', fontWeight: 600, cursor: 'pointer' }} onClick={() => setMode('register')}>Daftar Anggota</a></span>
          ) : (
            <span>Sudah terdaftar? <a style={{ color: '#154c79', fontWeight: 600, cursor: 'pointer' }} onClick={() => setMode('login')}>Login Sekarang</a></span>
          )}
        </div>

        <div className="demo-btn-group">
          <button type="button" className="btn-demo" onClick={() => fillDemo('admin')}>
            🔑 Fill Demo Admin
          </button>
          <button type="button" className="btn-demo" onClick={() => fillDemo('anggota')}>
            👤 Fill Demo Anggota
          </button>
        </div>
      </div>
    </div>
  );
}