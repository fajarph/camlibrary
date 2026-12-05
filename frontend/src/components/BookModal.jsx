import React, { useState, useEffect } from 'react';

export default function BookModal({ isOpen, onClose, onSave, editingBook }) {
  const [form, setForm] = useState({
    judul: '',
    penulis: '',
    isbn: '',
    kategori: 'Pemrograman',
    tahunTerbit: 2026,
    stokTersedia: 5,
  });

  useEffect(() => {
    if (editingBook) {
      setForm(editingBook);
    } else {
      setForm({
        judul: '',
        penulis: '',
        isbn: '',
        kategori: 'Pemrograman',
        tahunTerbit: 2026,
        stokTersedia: 5,
      });
    }
  }, [editingBook, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(form);
  };

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex',
      alignItems: 'center', justifyContent: 'center', zIndex: 100
    }}>
      <div style={{ background: 'white', padding: '2rem', borderRadius: '10px', width: '100%', maxWidth: '500px' }}>
        <h3 style={{ marginBottom: '1.5rem', color: '#154c79' }}>{editingBook ? 'Edit Data Buku' : 'Tambah Buku Baru'}</h3>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Judul Buku</label>
            <input className="form-control" value={form.judul} onChange={(e) => setForm({ ...form, judul: e.target.value })} required />
          </div>
          <div className="form-group">
            <label className="form-label">Penulis</label>
            <input className="form-control" value={form.penulis} onChange={(e) => setForm({ ...form, penulis: e.target.value })} required />
          </div>
          <div className="form-group">
            <label className="form-label">ISBN</label>
            <input className="form-control" value={form.isbn} onChange={(e) => setForm({ ...form, isbn: e.target.value })} required />
          </div>
          <div className="form-group">
            <label className="form-label">Kategori</label>
            <select className="form-control" value={form.kategori} onChange={(e) => setForm({ ...form, kategori: e.target.value })}>
              <option value="Pemrograman">Pemrograman</option>
              <option value="Arsitektur Sistem">Arsitektur Sistem</option>
              <option value="Basis Data">Basis Data</option>
              <option value="Manajemen">Manajemen</option>
              <option value="Umum">Umum</option>
            </select>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Tahun Terbit</label>
              <input type="number" className="form-control" value={form.tahunTerbit} onChange={(e) => setForm({ ...form, tahunTerbit: parseInt(e.target.value) })} required />
            </div>
            <div className="form-group">
              <label className="form-label">Stok Tersedia</label>
              <input type="number" className="form-control" value={form.stokTersedia} onChange={(e) => setForm({ ...form, stokTersedia: parseInt(e.target.value) })} required />
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
            <button type="button" onClick={onClose} style={{ padding: '8px 16px', borderRadius: '6px', border: '1px solid #ccc', background: '#f8fafc', cursor: 'pointer' }}>Batal</button>
            <button type="submit" className="btn-primary">Simpan Buku</button>
          </div>
        </form>
      </div>
    </div>
  );
}