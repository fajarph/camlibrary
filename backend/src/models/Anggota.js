const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const anggotaSchema = new mongoose.Schema(
  {
    nomorAnggota: {
      type: String,
      required: [true, 'Nomor anggota wajib diisi'],
      unique: true,
      trim: true,
    },
    nama: {
      type: String,
      required: [true, 'Nama anggota wajib diisi'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email wajib diisi'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Password wajib diisi'],
      minlength: [6, 'Password minimal 6 karakter'],
      select: false,
    },
    role: {
      type: String,
      enum: ['anggota', 'admin'],
      default: 'anggota',
    },
    statusAktif: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

anggotaSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

anggotaSchema.methods.cocokkanPassword = async function (passwordInput) {
  return bcrypt.compare(passwordInput, this.password);
};

module.exports = mongoose.model('Anggota', anggotaSchema);