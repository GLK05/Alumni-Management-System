const express = require('express');
const router = express.Router();
const JobPost = require('../models/JobPost');
const JobApplication = require('../models/JobApplication');
const StudentProfile = require('../models/StudentProfile');
const User = require('../models/User');
const { verifyToken, verifyRole } = require('../middleware/authMiddleware');

// GET all job posts
router.get('/', verifyToken, async (req, res) => {
  try {
    const jobs = await JobPost.find().populate('postedBy', 'name').sort({ createdAt: -1 });
    res.json(jobs);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// CREATE job post (alumni or admin)
router.post('/', verifyToken, verifyRole('alumni', 'admin'), async (req, res) => {
  try {
    const { title, company, location, description } = req.body;
    const job = new JobPost({ postedBy: req.user.id, title, company, location, description });
    await job.save();
    res.status(201).json({ message: 'Job posted', job });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// STUDENT applies to a job
router.post('/:id/apply', verifyToken, verifyRole('student'), async (req, res) => {
  try {
    const job = await JobPost.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });

    const existing = await JobApplication.findOne({ job: req.params.id, student: req.user.id });
    if (existing) {
      return res.status(400).json({ message: 'You have already applied to this job' });
    }

    const student = await User.findById(req.user.id);
    const profile = await StudentProfile.findOne({ user: req.user.id });

    if (!profile || !profile.resumeLink) {
      return res.status(400).json({ message: 'Please add a resume link to your profile before applying' });
    }

    const application = new JobApplication({
      job: req.params.id,
      student: req.user.id,
      studentName: student.name,
      studentEmail: student.email,
      resumeLink: profile.resumeLink,
      linkedin: profile.linkedin || '',
    });
    await application.save();

    res.status(201).json({ message: 'Application submitted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Get applicants for a specific job (only the poster or admin can view)
router.get('/:id/applicants', verifyToken, verifyRole('alumni', 'admin'), async (req, res) => {
  try {
    const job = await JobPost.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });

    if (req.user.role !== 'admin' && job.postedBy.toString() !== req.user.id) {
      return res.status(403).json({ message: 'You can only view applicants for your own job posts' });
    }

    const applicants = await JobApplication.find({ job: req.params.id }).sort({ createdAt: -1 });
    res.json(applicants);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;