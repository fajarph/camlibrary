# LibraCore - Perpustakaan Digital Universitas Paramadina Universitas Paramadina

Aplikasi Web Manajemen Perpustakaan Fullstack MERN (MongoDB, Express, React, Node.js) dengan desain presisi bertema Perpustakaan Digital Universitas Paramadina, Role-Based Access Control (RBAC: Admin & Anggota), serta Standar Error RFC 7807 (Problem Details for HTTP APIs).

## 🚀 Fitur Utama
- **Tampilan Universitas Paramadina Digital Library**: Header biru khas, banner profil pengguna (Avatar `AD` / `Admin J3C118124`), statistik peminjaman, widget Kalender interaktif, & Riwayat Denda.
- **Otentikasi & Authorization (JWT & RBAC)**:
  - Role **Admin**: Memiliki akses penuh kelola katalog buku (Tambah, Edit, Hapus) dan memantau seluruh transaksi peminjaman anggota.
  - Role **Anggota**: Meminjam buku, mengembalikan buku, serta melihat riwayat peminjaman pribadi.
- **Standar RFC 7807 (Problem Details)**: Seluruh respons error dari backend diformat sesuai standar RFC 7807 (type, title, status, detail, instance).
- **Katalog & Filter**: Pencarian judul/penulis/ISBN, filter kategori, serta sorting real-time.

---

## 🛠️ Panduan Menjalankan Project

### 1. Backend Setup (Node.js & Express)
```bash
cd backend
npm install
```
Konfigurasi `.env` (sudah tersedia default):
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/libracore_db
JWT_SECRET=rahasia_jwt_perpustakaan_2026_Universitas Paramadina_vokasi
JWT_EXPIRES_IN=1d
```

Jalankan Seed Data untuk membuat akun Admin & Anggota demo:
```bash
npm run seed
```

Jalankan server backend:
```bash
npm run dev # atau npm start
```

#### Akun Demo bawaan Seed Data:
- **Admin**: `admin@universitas.paramadina.ac.id` / `password123` (No. Anggota: `ADM-J3C118124`)
- **Anggota**: `budi@example.com` / `password123` (No. Anggota: `ANG-2026-001`)

---

### 2. Frontend Setup (React + Vite)
```bash
cd frontend
npm install
npm run dev
```
Buka browser di `http://localhost:5173`.
