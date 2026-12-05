const express = require('express');
const jwt = require('jsonwebtoken');
const Anggota = require('../models/Anggota');
const { ProblemError } = require('../middleware/problemHandler');

const router = express.Router();

const buatToken = (anggota) => {
  const secret = process.env.JWT_SECRET || 'rahasia_jwt_perpustakaan_2026_Universitas Paramadina_vokasi';
  const expiresIn = process.env.JWT_EXPIRES_IN || '1d';
  return jwt.sign(
    {
      id: anggota._id,
      nomorAnggota: anggota.nomorAnggota,
      email: anggota.email,
      nama: anggota.nama,
      role: anggota.role || 'anggota',
    },
    secret,
    { expiresIn }
  );
};

router.post('/register', async (req, res, next) => {
  try {
    const { nomorAnggota, nama, email, password, role } = req.body;
    const anggotaBaru = await Anggota.create({
      nomorAnggota,
      nama,
      email,
      password,
      role: role || 'anggota',
    });

    const token = buatToken(anggotaBaru);

    res.status(201).json({
      message: 'Registrasi anggota berhasil',
      token,
      data: {
        id: anggotaBaru._id,
        nomorAnggota: anggotaBaru.nomorAnggota,
        nama: anggotaBaru.nama,
        email: anggotaBaru.email,
        role: anggotaBaru.role,
        statusAktif: anggotaBaru.statusAktif,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      throw new ProblemError({
        status: 400,
        title: 'Bad Request',
        type: 'https://example.com/probs/missing-credentials',
        detail: 'Email dan password wajib diisi.',
      });
    }

    const anggota = await Anggota.findOne({ email: email.toLowerCase() }).select('+password');
    if (!anggota || !(await anggota.cocokkanPassword(password))) {
      throw new ProblemError({
        status: 401,
        title: 'Authentication Failed',
        type: 'https://example.com/probs/invalid-credentials',
        detail: 'Email atau password salah.',
      });
    }

    if (!anggota.statusAktif) {
      throw new ProblemError({
        status: 403,
        title: 'Account Inactive',
        type: 'https://example.com/probs/inactive-account',
        detail: 'Akun anggota berstatus nonaktif. Hubungi admin perpustakaan.',
      });
    }

    const token = buatToken(anggota);

    res.json({
      message: 'Login berhasil',
      token,
      data: {
        id: anggota._id,
        nomorAnggota: anggota.nomorAnggota,
        nama: anggota.nama,
        email: anggota.email,
        role: anggota.role || 'anggota',
      },
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;