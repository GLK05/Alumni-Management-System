const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const StudentProfile = require('../models/StudentProfile');
const MentorshipRequest = require('../models/MentorshipRequest');
const { verifyToken, verifyRole } = require('../middleware/authMiddleware');

// ---- Resume upload setup ----
const uploadDir = path.join(__dirname, '..', 'uploads', 'resumes');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => cb(null, `${req.user.id}_${Date.now()}.pdf`),
});

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype !== 'application/pdf') {
      return cb(new Error('Only PDF files are allowed'));
    }
    cb(null, true);
  },
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
});

// GET own student profile
router.get('/profile/me', verifyToken, verifyRole('student'), async (req, res) => {
  try {
    const profile = await StudentProfile.findOne({ user: req.user.id });
    res.json(profile || null);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// CREATE/UPDATE own student profile
router.post('/profile', verifyToken, verifyRole('student'), async (req, res) => {
  try {
    const { phone, department, currentYear, linkedin, resumeLink, resumeType } = req.body;

    let profile = await StudentProfile.findOne({ user: req.user.id });

    if (profile) {
      profile.set({ phone, department, currentYear, linkedin, resumeLink, resumeType: resumeType || 'link' });
      await profile.save();
    } else {
      profile = new StudentProfile({ user: req.user.id, phone, department, currentYear, linkedin, resumeLink, resumeType: resumeType || 'link' });
      await profile.save();
    }

    res.json({ message: 'Profile saved', profile });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// UPLOAD resume PDF (student only)
router.post('/profile/resume', verifyToken, verifyRole('student'), (req, res, next) => {
  upload.single('resume')(req, res, (err) => {
    if (err) return res.status(400).json({ message: err.message || 'Upload failed' });
    next();
  });
}, async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const fileUrl = `${req.protocol}://${req.get('host')}/uploads/resumes/${req.file.filename}`;

    let profile = await StudentProfile.findOne({ user: req.user.id });
    if (profile) {
      profile.resumeLink = fileUrl;
      profile.resumeType = 'file';
      await profile.save();
    } else {
      profile = new StudentProfile({ user: req.user.id, resumeLink: fileUrl, resumeType: 'file' });
      await profile.save();
    }

    res.json({ message: 'Resume uploaded successfully', resumeLink: fileUrl });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET a specific student's profile (alumni can only view their accepted mentees; admin can view any)
router.get('/:id', verifyToken, verifyRole('alumni', 'admin'), async (req, res) => {
  try {
    if (req.user.role === 'alumni') {
      const hasAcceptedMentorship = await MentorshipRequest.findOne({
        alumni: req.user.id,
        student: req.params.id,
        status: 'accepted',
      });
      if (!hasAcceptedMentorship) {
        return res.status(403).json({ message: 'You can only view profiles of students you are mentoring' });
      }
    }

    const profile = await StudentProfile.findOne({ user: req.params.id }).populate('user', 'name email');
    if (!profile) {
      return res.status(404).json({ message: 'Student profile not found' });
    }
    res.json(profile);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;