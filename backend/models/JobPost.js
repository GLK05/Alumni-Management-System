const mongoose = require('mongoose');

const jobPostSchema = new mongoose.Schema({
  postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  company: { type: String, required: true },
  location: String,
  description: String,
}, { timestamps: true });

module.exports = mongoose.model('JobPost', jobPostSchema);