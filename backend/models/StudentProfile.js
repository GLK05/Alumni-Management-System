const mongoose = require('mongoose');

const studentProfileSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  phone: String,
  department: String,
  currentYear: String,      // e.g. "2nd Year", "Final Year"
  linkedin: String,
  resumeLink: String,       // either a Google Drive URL or our own uploaded-file URL
  resumeType: { type: String, enum: ['link', 'file'], default: 'link' },
}, { timestamps: true });

module.exports = mongoose.model('StudentProfile', studentProfileSchema);