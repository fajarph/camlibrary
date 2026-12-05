const express = require('express');
const Buku = require('../models/Buku');
const { verifyToken, authorizeRoles } = require('../middleware/authJwt');
const { ProblemError } = require('../middleware/problemHandler');

const router = express.Router();

router.get('/', async (req, res, next) => {
  try {
    const {
      kategori,
      penulis,
      search,
      tersedia,
      sort = '-createdAt',
      page = 1,
      limit = 10,
    } = req.query;

    const filter = {};
    if (kategori) filter.kategori = new RegExp(`^${kategori}$`, 'i');
    if (penulis) filter.penulis = new RegExp(penulis, 'i');
    if (search) {
      filter.$or = [
        { judul: new RegExp(search, 'i') },
        { penulis: new RegExp(search, 'i') },
        { isbn: new RegExp(search, 'i') },
      ];
    }
    if (tersedia === 'true') filter.stokTersedia = { $gt: 0 };

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.max(1, Math.min(100, parseInt(limit, 10) || 10));
    const skip = (pageNum - 1) * limitNum;
    const sortBy = sort.split(',').join(' ');

    const [items, totalData] = await Promise.all([
      Buku.find(filter).sort(sortBy).skip(skip).limit(limitNum),
      Buku.countDocuments(filter),
    ]);

    res.json({
      data: items,
      pagination: {
        totalData,
        totalPages: Math.ceil(totalData / limitNum),
        currentPage: pageNum,
        limit: limitNum,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const buku = await Buku.findById(req.params.id);
    if (!buku) {
      throw new ProblemError({
        status: 404,
        title: 'Buku Tidak Ditemukan',
        type: 'https://example.com/probs/book-not-found',
        detail: `Buku dengan ID '${req.params.id}' tidak ditemukan.`,
      });
    }
    res.json({ data: buku });
  } catch (err) {
    next(err);
  }
});

// Admin-Only Routes for Managing Books
router.post('/', verifyToken, authorizeRoles('admin'), async (req, res, next) => {
  try {
    const bukuBaru = await Buku.create(req.body);
    res.status(201).json({
      message: 'Buku berhasil ditambahkan',
      data: bukuBaru,
    });
  } catch (err) {
    next(err);
  }
});

router.put('/:id', verifyToken, authorizeRoles('admin'), async (req, res, next) => {
  try {
    const buku = await Buku.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!buku) {
      throw new ProblemError({
        status: 404,
        title: 'Buku Tidak Ditemukan',
        type: 'https://example.com/probs/book-not-found',
        detail: `Buku dengan ID '${req.params.id}' tidak ditemukan.`,
      });
    }
    res.json({
      message: 'Data buku berhasil diperbarui',
      data: buku,
    });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', verifyToken, authorizeRoles('admin'), async (req, res, next) => {
  try {
    const buku = await Buku.findByIdAndDelete(req.params.id);
    if (!buku) {
      throw new ProblemError({
        status: 404,
        title: 'Buku Tidak Ditemukan',
        type: 'https://example.com/probs/book-not-found',
        detail: `Buku dengan ID '${req.params.id}' tidak ditemukan.`,
      });
    }
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

module.exports = router;