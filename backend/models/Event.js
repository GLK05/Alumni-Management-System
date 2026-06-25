const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  description: String,
  date: Date,
  type: { type: String, enum: ['event', 'announcement'], default: 'announcement' },
}, { timestamps: true });

module.exports = mongoose.model('Event', eventSchema);