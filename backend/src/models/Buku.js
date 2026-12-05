const mongoose = require('mongoose');

const bukuSchema = new mongoose.Schema(
  {
    judul: {
      type: String,
      required: [true, 'Judul buku wajib diisi'],
      trim: true,
    },
    penulis: {
      type: String,
      required: [true, 'Penulis buku wajib diisi'],
      trim: true,
    },
    isbn: {
      type: String,
      required: [true, 'ISBN wajib diisi'],
      unique: true,
      trim: true,
    },
    kategori: {
      type: String,
      required: [true, 'Kategori wajib diisi'],
      enum: ['Pemrograman', 'Arsitektur Sistem', 'Basis Data', 'Manajemen', 'Umum'],
      default: 'Umum',
    },
    tahunTerbit: {
      type: Number,
      required: [true, 'Tahun terbit wajib diisi'],
    },
    stokTersedia: {
      type: Number,
      required: [true, 'Stok wajib diisi'],
      min: [0, 'Stok tidak boleh negatif'],
      default: 1,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Buku', bukuSchema);