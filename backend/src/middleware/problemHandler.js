class ProblemError extends Error {
  constructor({ status = 500, title = 'Internal Server Error', type = 'about:blank', detail, instance, errors }) {
    super(detail || title);
    this.status = status;
    this.title = title;
    this.type = type;
    this.detail = detail || this.message;
    this.instance = instance;
    this.errors = errors;
  }
}

const problemHandler = (err, req, res, next) => {
  const status = err.status || (res.statusCode >= 400 ? res.statusCode : 500);

  const problemDetails = {
    type: err.type || 'https://example.com/probs/internal-error',
    title: err.title || (status === 500 ? 'Internal Server Error' : 'API Error'),
    status: status,
    detail: err.detail || err.message || 'Terjadi kesalahan internal pada server.',
    instance: req.originalUrl,
  };

  if (err.errors) {
    problemDetails.errors = err.errors;
  }

  // Handle Mongoose Validation Error
  if (err.name === 'ValidationError') {
    problemDetails.status = 400;
    problemDetails.title = 'Validation Error';
    problemDetails.type = 'https://example.com/probs/validation-error';
    problemDetails.detail = 'Data yang dikirimkan tidak valid.';
    problemDetails.errors = Object.keys(err.errors).map((field) => ({
      field,
      message: err.errors[field].message,
    }));
  }

  // Handle Mongoose Duplicate Key Error
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    problemDetails.status = 409;
    problemDetails.title = 'Duplicate Record';
    problemDetails.type = 'https://example.com/probs/duplicate-record';
    problemDetails.detail = `Data dengan ${field} '${err.keyValue[field]}' sudah terdaftar di sistem.`;
  }

  res.setHeader('Content-Type', 'application/problem+json');
  res.status(problemDetails.status).json(problemDetails);
};

module.exports = { ProblemError, problemHandler };