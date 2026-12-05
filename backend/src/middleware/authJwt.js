const jwt = require('jsonwebtoken');
const { ProblemError } = require('./problemHandler');

const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(
      new ProblemError({
        status: 401,
        title: 'Unauthorized',
        type: 'https://example.com/probs/missing-token',
        detail: 'Token autentikasi Bearer wajib disertakan pada header Authorization.',
      })
    );
  }

  const token = authHeader.split(' ')[1];

  try {
    const secret = process.env.JWT_SECRET || 'rahasia_jwt_perpustakaan_2026_Universitas Paramadina_vokasi';
    const decoded = jwt.verify(token, secret);
    req.user = decoded;
    next();
  } catch (err) {
    return next(
      new ProblemError({
        status: 401,
        title: 'Invalid or Expired Token',
        type: 'https://example.com/probs/invalid-token',
        detail: 'Token JWT tidak valid atau sudah kedaluwarsa.',
      })
    );
  }
};

const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(
        new ProblemError({
          status: 403,
          title: 'Forbidden Access',
          type: 'https://example.com/probs/access-denied',
          detail: `Akses ditolak. Fitur ini membutuhkan role: ${roles.join(' atau ')}.`,
        })
      );
    }
    next();
  };
};

module.exports = { verifyToken, authorizeRoles };