const express = require('express');
const router = express.Router();
const MentorshipRequest = require('../models/MentorshipRequest');
const User = require('../models/User');
const { verifyToken, verifyRole } = require('../middleware/authMiddleware');

// STUDENT sends a mentorship request to an alumni
router.post('/request/:alumniId', verifyToken, verifyRole('student'), async (req, res) => {
  try {
    const alumniId = req.params.alumniId;

    const alumniUser = await User.findOne({ _id: alumniId, role: 'alumni', isApproved: true });
    if (!alumniUser) {
      return res.status(404).json({ message: 'Alumni not found' });
    }

    // Block re-applying while a request is pending OR already accepted - only allow if previous was rejected or none exists
    const existing = await MentorshipRequest.findOne({
      alumni: alumniId,
      student: req.user.id,
      status: { $in: ['pending', 'accepted'] },
    });
    if (existing) {
      return res.status(400).json({ message: `You already have a ${existing.status} request with this alumni` });
    }

    const student = await User.findById(req.user.id);

    const request = new MentorshipRequest({
      alumni: alumniId,
      student: req.user.id,
      studentName: student.name,
      studentEmail: student.email,
      message: req.body.message || '',
    });
    await request.save();

    res.status(201).json({ message: 'Mentorship request sent', request });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// STUDENT views their own mentorship requests (to know which alumni they've already applied to)
router.get('/my-requests', verifyToken, verifyRole('student'), async (req, res) => {
  try {
    const requests = await MentorshipRequest.find({ student: req.user.id }).sort({ createdAt: -1 });
    res.json(requests);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ALUMNI views their pending requests
router.get('/pending', verifyToken, verifyRole('alumni'), async (req, res) => {
  try {
    const requests = await MentorshipRequest.find({ alumni: req.user.id, status: 'pending' }).sort({ createdAt: -1 });
    res.json(requests);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ALUMNI views their accepted mentees
router.get('/accepted', verifyToken, verifyRole('alumni'), async (req, res) => {
  try {
    const requests = await MentorshipRequest.find({ alumni: req.user.id, status: 'accepted' }).sort({ createdAt: -1 });
    res.json(requests);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ALUMNI accepts a request
router.put('/accept/:id', verifyToken, verifyRole('alumni'), async (req, res) => {
  try {
    const request = await MentorshipRequest.findOne({ _id: req.params.id, alumni: req.user.id });
    if (!request) return res.status(404).json({ message: 'Request not found' });

    request.status = 'accepted';
    await request.save();
    res.json({ message: 'Mentorship request accepted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ALUMNI rejects a request
router.put('/reject/:id', verifyToken, verifyRole('alumni'), async (req, res) => {
  try {
    const request = await MentorshipRequest.findOne({ _id: req.params.id, alumni: req.user.id });
    if (!request) return res.status(404).json({ message: 'Request not found' });

    request.status = 'rejected';
    await request.save();
    res.json({ message: 'Mentorship request rejected' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;