const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/authRoutes');
const bukuRoutes = require('./routes/bukuRoutes');
const peminjamanRoutes = require('./routes/peminjamanRoutes');
const { problemHandler, ProblemError } = require('./middleware/problemHandler');

const app = express();

app.use(cors());
app.use(express.json());

// Routes API
app.use('/api/auth', authRoutes);
app.use('/api/buku', bukuRoutes);
app.use('/api/peminjaman', peminjamanRoutes);

// Handling 404 Route Not Found
app.use((req, res, next) => {
  next(
    new ProblemError({
      status: 404,
      title: 'Endpoint Tidak Ditemukan',
      type: 'https://example.com/probs/not-found',
      detail: `Rute '${req.originalUrl}' tidak ditemukan pada server backend.`,
    })
  );
});

// RFC 7807 Error Handling Middleware
app.use(problemHandler);

module.exports = app;