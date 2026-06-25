const mongoose = require('mongoose');

const alumniProfileSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  phone: String,
  department: String,
  graduationYear: Number,
  currentCompany: String,
  designation: String,
  location: String,
  skills: [String], // array of skill tags
  linkedin: String,
  bio: String, // professional summary
}, { timestamps: true });

module.exports = mongoose.model('AlumniProfile', alumniProfileSchema);