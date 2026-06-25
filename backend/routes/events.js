const express = require('express');
const router = express.Router();
const Event = require('../models/Event');
const { verifyToken, verifyRole } = require('../middleware/authMiddleware');

router.get('/', verifyToken, async (req, res) => {
  try {
    const events = await Event.find().populate('createdBy', 'name role').sort({ createdAt: -1 });
    res.json(events);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Admin OR alumni can post announcements/events
router.post('/', verifyToken, verifyRole('admin', 'alumni'), async (req, res) => {
  try {
    const { title, description, date, type } = req.body;
    const event = new Event({ createdBy: req.user.id, title, description, date, type });
    await event.save();
    res.status(201).json({ message: 'Event/Announcement created', event });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;