const mongoose = require('mongoose');

const jobApplicationSchema = new mongoose.Schema({
  job: { type: mongoose.Schema.Types.ObjectId, ref: 'JobPost', required: true },
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  studentName: String,
  studentEmail: String,
  resumeLink: String,
  linkedin: String,
}, { timestamps: true });

module.exports = mongoose.model('JobApplication', jobApplicationSchema);