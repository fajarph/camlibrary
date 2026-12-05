require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Buku = require('./models/Buku');
const Anggota = require('./models/Anggota');
const Peminjaman = require('./models/Peminjaman');

const seedData = async () => {
  await connectDB();

  await Promise.all([
    Buku.deleteMany({}),
    Anggota.deleteMany({}),
    Peminjaman.deleteMany({}),
  ]);

  const daftarBuku = await Buku.insertMany([
    {
      judul: 'Clean Code',
      penulis: 'Robert C. Martin',
      isbn: '978-0132350884',
      kategori: 'Pemrograman',
      tahunTerbit: 2008,
      stokTersedia: 5,
    },
    {
      judul: 'Designing Data-Intensive Applications',
      penulis: 'Martin Kleppmann',
      isbn: '978-1449373320',
      kategori: 'Arsitektur Sistem',
      tahunTerbit: 2017,
      stokTersedia: 3,
    },
    {
      judul: 'Node.js Design Patterns',
      penulis: 'Mario Casciaro',
      isbn: '978-1839214110',
      kategori: 'Pemrograman',
      tahunTerbit: 2020,
      stokTersedia: 1,
    },
    {
      judul: 'Refactoring',
      penulis: 'Martin Fowler',
      isbn: '978-0134757599',
      kategori: 'Pemrograman',
      tahunTerbit: 2018,
      stokTersedia: 4,
    },
    {
      judul: 'Database Internals',
      penulis: 'Alex Petrov',
      isbn: '978-1492040347',
      kategori: 'Basis Data',
      tahunTerbit: 2019,
      stokTersedia: 2,
    },
    {
      judul: 'Building Microservices',
      penulis: 'Sam Newman',
      isbn: '978-1492034025',
      kategori: 'Arsitektur Sistem',
      tahunTerbit: 2021,
      stokTersedia: 3,
    },
  ]);

  const adminDemo = await Anggota.create({
    nomorAnggota: 'ADM-J3C118124',
    nama: 'Admin Universitas Paramadina',
    email: 'admin@universitas.paramadina.ac.id',
    password: 'password123',
    role: 'admin',
  });

  const anggotaDemo = await Anggota.create({
    nomorAnggota: 'ANG-2026-001',
    nama: 'Budi Santoso',
    email: 'budi@example.com',
    password: 'password123',
    role: 'anggota',
  });

  console.log('Seed data berhasil dibuat!');
  console.log(`- ${daftarBuku.length} buku ditambahkan`);
  console.log(`- Akun Admin demo: ${adminDemo.email} / password123 (Role: admin, No: ADM-J3C118124)`);
  console.log(`- Akun Anggota demo: ${anggotaDemo.email} / password123 (Role: anggota, No: ANG-2026-001)`);

  await mongoose.connection.close();
};

seedData().catch((err) => {
  console.error('Gagal menjalankan seed:', err);
  process.exit(1);
});