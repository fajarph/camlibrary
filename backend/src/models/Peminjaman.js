const mongoose = require('mongoose');

const itemPeminjamanSchema = new mongoose.Schema({
  bukuId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Buku',
    required: true,
  },
  judulSnapshot: {
    type: String,
    required: true,
  },
  jumlah: {
    type: Number,
    required: true,
    min: 1,
    default: 1,
  },
});

const peminjamanSchema = new mongoose.Schema(
  {
    anggotaId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Anggota',
      required: true,
    },
    items: [itemPeminjamanSchema],
    tanggalPinjam: {
      type: Date,
      default: Date.now,
    },
    tanggalJatuhTempo: {
      type: Date,
      required: true,
    },
    tanggalKembali: {
      type: Date,
    },
    status: {
      type: String,
      enum: ['DIPINJAM', 'DIKEMBALIKAN', 'TERLAMBAT'],
      default: 'DIPINJAM',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Peminjaman', peminjamanSchema);