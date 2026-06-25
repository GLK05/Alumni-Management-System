const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name:     { type: String, required: true },
  email:    { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role:     { type: String, enum: ['admin', 'alumni', 'student'], required: true },
  isApproved: { type: Boolean, default: false },

  // ── Forgot-password fields ──────────────────────────────────────────
  resetPasswordToken:  { type: String,  default: undefined },
  resetPasswordExpiry: { type: Date,    default: undefined },
  // ───────────────────────────────────────────────────────────────────

}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);