const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const AlumniProfile = require('../models/AlumniProfile');
const { verifyToken, verifyRole } = require('../middleware/authMiddleware');

// GET own alumni profile (alumni only) - returns null if not created yet
router.get('/profile/me', verifyToken, verifyRole('alumni'), async (req, res) => {
  try {
    const profile = await AlumniProfile.findOne({ user: req.user.id });
    res.json(profile || null);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET all alumni/student users (admin only - for recent activity feed)
router.get('/all', verifyToken, verifyRole('admin'), async (req, res) => {
  try {
    const users = await User.find({ role: { $in: ['alumni', 'student'] } })
      .select('-password')
      .sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET all approved alumni (directory) - with optional filters
router.get('/', async (req, res) => {
  try {
    const { department, graduationYear, company, skills } = req.query;

    const approvedUsers = await User.find({ role: 'alumni', isApproved: true }).select('_id');
    const approvedIds = approvedUsers.map(u => u._id);

    let filter = { user: { $in: approvedIds } };
    if (department) filter.department = department;
    if (graduationYear) filter.graduationYear = graduationYear;
    if (company) filter.currentCompany = new RegExp(company, 'i');
    if (skills) filter.skills = { $in: skills.split(',').map(s => s.trim()) };

    const profiles = await AlumniProfile.find(filter).populate('user', 'name email');
    res.json(profiles);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET pending alumni (admin only)
router.get('/pending', verifyToken, verifyRole('admin'), async (req, res) => {
  try {
    const pendingUsers = await User.find({ role: 'alumni', isApproved: false }).select('-password');
    res.json(pendingUsers);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET all alumni (any approval status) with their profile data combined - admin only, for management page
router.get('/manage', verifyToken, verifyRole('admin'), async (req, res) => {
  try {
    const alumniUsers = await User.find({ role: 'alumni' }).select('-password').sort({ createdAt: -1 });
    const profiles = await AlumniProfile.find({ user: { $in: alumniUsers.map(u => u._id) } });

    const profileMap = {};
    profiles.forEach(p => { profileMap[p.user.toString()] = p; });

    const combined = alumniUsers.map(u => ({
      _id: u._id,
      name: u.name,
      email: u.email,
      isApproved: u.isApproved,
      createdAt: u.createdAt,
      profile: profileMap[u._id.toString()] || null,
    }));

    res.json(combined);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET a single approved alumni's full profile (public - used for profile detail page)
router.get('/:id', async (req, res) => {
  try {
    const alumniUser = await User.findOne({ _id: req.params.id, role: 'alumni', isApproved: true });
    if (!alumniUser) {
      return res.status(404).json({ message: 'Alumni not found' });
    }

    const profile = await AlumniProfile.findOne({ user: req.params.id }).populate('user', 'name email');
    res.json(profile || { user: alumniUser });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// APPROVE alumni
router.put('/approve/:id', verifyToken, verifyRole('admin'), async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.params.id, { isApproved: true });
    res.json({ message: 'Alumni approved' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// REJECT alumni
router.delete('/reject/:id', verifyToken, verifyRole('admin'), async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'Alumni registration rejected' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// CREATE/UPDATE own profile (alumni only)
router.post('/profile', verifyToken, verifyRole('alumni'), async (req, res) => {
  try {
    const { phone, department, graduationYear, currentCompany, designation, location, skills, linkedin, bio } = req.body;

    let profile = await AlumniProfile.findOne({ user: req.user.id });

    if (profile) {
      profile.set({ phone, department, graduationYear, currentCompany, designation, location, skills, linkedin, bio });
      await profile.save();
    } else {
      profile = new AlumniProfile({
        user: req.user.id, phone, department, graduationYear, currentCompany, designation, location, skills, linkedin, bio
      });
      await profile.save();
    }

    res.json({ message: 'Profile saved', profile });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ADMIN manually adds a new alumni record (auto-approved, no waiting for self-registration)
router.post('/add', verifyToken, verifyRole('admin'), async (req, res) => {
  try {
    const {
      name, email, password,
      department, graduationYear, currentCompany, designation, location, skills, linkedin,
    } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
      name, email, password: hashedPassword, role: 'alumni', isApproved: true,
    });
    await newUser.save();

    const profile = new AlumniProfile({
      user: newUser._id,
      department, graduationYear, currentCompany, designation, location,
      skills: Array.isArray(skills) ? skills : (skills ? skills.split(',').map(s => s.trim()).filter(Boolean) : []),
      linkedin,
    });
    await profile.save();

    res.status(201).json({ message: 'Alumni record added successfully', user: newUser, profile });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ADMIN edits an existing alumni record (name + profile fields)
router.put('/manage/:id', verifyToken, verifyRole('admin'), async (req, res) => {
  try {
    const {
      name, department, graduationYear, currentCompany, designation, location, skills, linkedin,
    } = req.body;

    const user = await User.findOne({ _id: req.params.id, role: 'alumni' });
    if (!user) {
      return res.status(404).json({ message: 'Alumni not found' });
    }

    if (name) {
      user.name = name;
      await user.save();
    }

    const skillsArray = Array.isArray(skills) ? skills : (skills ? skills.split(',').map(s => s.trim()).filter(Boolean) : []);

    let profile = await AlumniProfile.findOne({ user: req.params.id });
    if (profile) {
      profile.set({ department, graduationYear, currentCompany, designation, location, skills: skillsArray, linkedin });
      await profile.save();
    } else {
      profile = new AlumniProfile({
        user: req.params.id, department, graduationYear, currentCompany, designation, location, skills: skillsArray, linkedin,
      });
      await profile.save();
    }

    res.json({ message: 'Alumni record updated successfully', user, profile });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// REVOKE alumni membership (deletes the user account + their profile entirely)
router.delete('/remove/:id', verifyToken, verifyRole('admin'), async (req, res) => {
  try {
    const user = await User.findOne({ _id: req.params.id, role: 'alumni' });
    if (!user) {
      return res.status(404).json({ message: 'Alumni not found' });
    }

    await AlumniProfile.deleteOne({ user: req.params.id });
    await User.findByIdAndDelete(req.params.id);

    res.json({ message: 'Alumni membership revoked successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;