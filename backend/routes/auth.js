const express = require('express');
const router  = express.Router();
const bcrypt  = require('bcryptjs');
const jwt     = require('jsonwebtoken');
const crypto  = require('crypto');          // built-in — no install needed
const nodemailer = require('nodemailer');   // npm install nodemailer
const User    = require('../models/User');

// ── Email transporter ────────────────────────────────────────────────
// Dev → Mailtrap (free test inbox at https://mailtrap.io)
// Prod → swap SMTP_HOST / PORT / USER / PASS in your .env for Gmail / SendGrid etc.
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
  tls: {
    rejectUnauthorized: false,
  },
});

// ── Password-strength validator (also enforced on backend) ───────────
function isStrongPassword(pw) {
  return (
    pw.length >= 8        &&
    /[A-Z]/.test(pw)      &&   // at least one uppercase
    /[0-9]/.test(pw)      &&   // at least one number
    /[!@#$%^&*()\-_=+\[\]{};':",.<>/?`~\\|]/.test(pw)  // at least one special char
  );
}

// ════════════════════════════════════════════════════════════════════
// REGISTER
// ════════════════════════════════════════════════════════════════════
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // ── Password strength check on registration too ──
    if (!isStrongPassword(password)) {
      return res.status(400).json({
        message: 'Password must be at least 8 characters and include an uppercase letter, a number, and a special character (!@#$... etc.).',
      });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const isApproved = role === 'alumni' ? false : true;

    const newUser = new User({ name, email, password: hashedPassword, role, isApproved });
    await newUser.save();

    res.status(201).json({
      message: role === 'alumni'
        ? 'Registration successful. Awaiting admin approval.'
        : 'Registration successful. You can now log in.',
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ════════════════════════════════════════════════════════════════════
// LOGIN
// ════════════════════════════════════════════════════════════════════
router.post('/login', async (req, res) => {
  try {
    const { email, password, role } = req.body;

    const user = await User.findOne({ email, role });
    if (!user) {
      return res.status(400).json({ message: 'Invalid email or role' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid password' });
    }

    if (user.role === 'alumni' && !user.isApproved) {
      return res.status(403).json({ message: 'Your account is awaiting admin approval' });
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ════════════════════════════════════════════════════════════════════
// FORGOT PASSWORD  —  POST /api/auth/forgot-password
// Body: { email }
// ════════════════════════════════════════════════════════════════════
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ message: 'Email is required.' });
    }

    // Always return the same message to prevent email enumeration
    const genericMsg = 'If that email is registered, a reset link has been sent.';

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(200).json({ message: genericMsg });
    }

    // Generate a secure random token (64 hex chars = 32 bytes)
    const rawToken  = crypto.randomBytes(32).toString('hex');
    const expiry    = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    user.resetPasswordToken  = rawToken;
    user.resetPasswordExpiry = expiry;
    await user.save();

    // Build the reset URL — FRONTEND_URL must be set in .env
    const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password.html?token=${rawToken}`;

    await transporter.sendMail({
      from:    `"Alumni Connect" <${process.env.SMTP_FROM || 'noreply@alumniconnect.com'}>`,
      to:      user.email,
      subject: 'Password Reset Request — Alumni Connect',
      html: `
        <div style="font-family:Inter,Arial,sans-serif;max-width:500px;margin:auto;background:#f8f9fa;padding:32px;border-radius:12px;">
          <div style="background:#022448;padding:20px 24px;border-radius:8px 8px 0 0;">
            <h1 style="color:#fff;margin:0;font-size:22px;font-weight:700;">Alumni Connect</h1>
          </div>
          <div style="background:#ffffff;padding:28px 24px;border-radius:0 0 8px 8px;border:1px solid #c4c6cf;border-top:none;">
            <p style="font-size:15px;color:#191c1d;">Hi <strong>${user.name}</strong>,</p>
            <p style="font-size:14px;color:#43474e;line-height:1.6;">
              We received a request to reset your Alumni Connect password.
              Click the button below — this link expires in <strong>1 hour</strong>.
            </p>
            <div style="text-align:center;margin:28px 0;">
              <a href="${resetUrl}"
                 style="background:#022448;color:#ffffff;padding:14px 36px;border-radius:8px;
                        text-decoration:none;font-weight:600;font-size:15px;display:inline-block;">
                Reset My Password
              </a>
            </div>
            <p style="font-size:12px;color:#74777f;">
              Or paste this link in your browser:<br/>
              <a href="${resetUrl}" style="color:#022448;word-break:break-all;">${resetUrl}</a>
            </p>
            <hr style="border:none;border-top:1px solid #c4c6cf;margin:24px 0;"/>
            <p style="font-size:12px;color:#74777f;margin:0;">
              If you didn't request this, you can safely ignore this email.
              Your password will not change.
            </p>
          </div>
          <p style="text-align:center;font-size:11px;color:#aab0bd;margin-top:16px;">
            © 2026 Alumni Connect University Portal
          </p>
        </div>
      `,
    });

    res.status(200).json({ message: genericMsg });
  } catch (err) {
    console.error('Forgot-password error:', err);
    res.status(500).json({ message: 'Server error. Please try again later.' });
  }
});

// ════════════════════════════════════════════════════════════════════
// RESET PASSWORD  —  POST /api/auth/reset-password/:token
// Body: { password }
// ════════════════════════════════════════════════════════════════════
router.post('/reset-password/:token', async (req, res) => {
  try {
    const { token }    = req.params;
    const { password } = req.body;

    if (!password) {
      return res.status(400).json({ message: 'Password is required.' });
    }

    // Enforce strength on the backend — never trust only the frontend
    if (!isStrongPassword(password)) {
      return res.status(400).json({
        message: 'Password must be at least 8 characters and include an uppercase letter, a number, and a special character.',
      });
    }

    // Find a user whose token matches AND hasn't expired yet
    const user = await User.findOne({
      resetPasswordToken:  token,
      resetPasswordExpiry: { $gt: new Date() },
    });

    if (!user) {
      return res.status(400).json({
        message: 'This reset link is invalid or has expired. Please request a new one.',
      });
    }

    // Hash and save the new password, then clear the token fields
    user.password            = await bcrypt.hash(password, 10);
    user.resetPasswordToken  = undefined;
    user.resetPasswordExpiry = undefined;
    await user.save();

    res.status(200).json({ message: 'Password has been reset successfully. You can now log in.' });
  } catch (err) {
    console.error('Reset-password error:', err);
    res.status(500).json({ message: 'Server error. Please try again later.' });
  }
});

module.exports = router;