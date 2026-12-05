const express = require('express');
const Buku = require('../models/Buku');
const Peminjaman = require('../models/Peminjaman');
const { verifyToken } = require('../middleware/authJwt');
const { ProblemError } = require('../middleware/problemHandler');

const router = express.Router();

router.post('/', verifyToken, async (req, res, next) => {
  const stokDikurangi = [];

  try {
    const { items, durasiHari = 7 } = req.body;
    const anggotaId = req.user.id;

    if (!Array.isArray(items) || items.length === 0) {
      throw new ProblemError({
        status: 400,
        title: 'Invalid Request Payload',
        type: 'https://example.com/probs/empty-items',
        detail: 'Field items harus berupa array dan minimal berisi 1 buku.',
      });
    }

    const embeddedItems = [];

    for (const item of items) {
      const jumlahPinjam = parseInt(item.jumlah, 10) || 1;
      if (jumlahPinjam < 1) {
        throw new ProblemError({
          status: 400,
          title: 'Invalid Item Quantity',
          type: 'https://example.com/probs/invalid-quantity',
          detail: 'Jumlah peminjaman per buku minimal 1.',
        });
      }

      const bukuTerupdate = await Buku.findOneAndUpdate(
        {
          _id: item.bukuId,
          stokTersedia: { $gte: jumlahPinjam },
        },
        {
          $inc: { stokTersedia: -jumlahPinjam },
        },
        { new: true }
      );

      if (!bukuTerupdate) {
        const cekBuku = await Buku.findById(item.bukuId);
        if (!cekBuku) {
          throw new ProblemError({
            status: 404,
            title: 'Buku Tidak Ditemukan',
            type: 'https://example.com/probs/book-not-found',
            detail: `Buku dengan ID '${item.bukuId}' tidak ditemukan.`,
          });
        }

        throw new ProblemError({
          status: 422,
          title: 'Stok Buku Tidak Mencukupi',
          type: 'https://example.com/probs/insufficient-stock',
          detail: `Stok buku '${cekBuku.judul}' hanya tersisa ${cekBuku.stokTersedia}, tidak mencukupi untuk meminjam ${jumlahPinjam} eksemplar.`,
        });
      }

      stokDikurangi.push({ bukuId: bukuTerupdate._id, jumlah: jumlahPinjam });

      embeddedItems.push({
        bukuId: bukuTerupdate._id,
        judulSnapshot: bukuTerupdate.judul,
        jumlah: jumlahPinjam,
      });
    }

    const tanggalJatuhTempo = new Date();
    tanggalJatuhTempo.setDate(tanggalJatuhTempo.getDate() + Number(durasiHari));

    const peminjamanBaru = await Peminjaman.create({
      anggotaId,
      items: embeddedItems,
      tanggalJatuhTempo,
    });

    res.status(201).json({
      message: 'Transaksi peminjaman berhasil dibuat',
      data: peminjamanBaru,
    });
  } catch (err) {
    for (const entry of stokDikurangi) {
      await Buku.findByIdAndUpdate(entry.bukuId, {
        $inc: { stokTersedia: entry.jumlah },
      }).catch(() => {});
    }
    next(err);
  }
});

router.get('/', verifyToken, async (req, res, next) => {
  try {
    const query = req.user.role === 'admin' ? {} : { anggotaId: req.user.id };

    const daftarPeminjaman = await Peminjaman.find(query)
      .populate('anggotaId', 'nomorAnggota nama email role')
      .sort('-createdAt');

    res.json({
      data: daftarPeminjaman,
    });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id/kembalikan', verifyToken, async (req, res, next) => {
  try {
    const query = req.user.role === 'admin' ? { _id: req.params.id } : { _id: req.params.id, anggotaId: req.user.id };
    const peminjaman = await Peminjaman.findOne(query);

    if (!peminjaman) {
      throw new ProblemError({
        status: 404,
        title: 'Transaksi Peminjaman Tidak Ditemukan',
        type: 'https://example.com/probs/loan-not-found',
        detail: `Transaksi peminjaman dengan ID '${req.params.id}' tidak ditemukan.`,
      });
    }

    if (peminjaman.status === 'DIKEMBALIKAN') {
      throw new ProblemError({
        status: 409,
        title: 'Transaksi Sudah Dikembalikan',
        type: 'https://example.com/probs/already-returned',
        detail: 'Buku pada transaksi peminjaman ini sudah dikembalikan sebelumnya.',
      });
    }

    for (const item of peminjaman.items) {
      await Buku.findByIdAndUpdate(item.bukuId, {
        $inc: { stokTersedia: item.jumlah },
      });
    }

    peminjaman.status = 'DIKEMBALIKAN';
    peminjaman.tanggalKembali = new Date();
    await peminjaman.save();

    res.json({
      message: 'Buku berhasil dikembalikan dan stok telah diperbarui',
      data: peminjaman,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;