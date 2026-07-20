// backend/controllers/resetController.js
const Profile = require('../models/profileRule');
const bcrypt = require('bcryptjs');
const { validationResult } = require('express-validator');
// const { sendOTPEmail } = require('../utils/sendEmail');

// Generate 6-digit OTP
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Step 1: Send OTP
const sendOTP = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }

    const { email } = req.body;

    const profile = await Profile.findOne({ email });
    if (!profile) {
      return res.status(404).json({ message: 'No account found with this email' });
    }

    const otp = generateOTP();

    // Store OTP and expiry (5 minutes)
    await Profile.updateOne(
      { _id: profile._id },
      {
        resetOTP: otp,
        resetOTPExpires: Date.now() + 5 * 60 * 1000
      }
    );

    // Uncomment when email service is ready
    // await sendOTPEmail(email, otp);

    console.log('========================================');
    console.log(`OTP for ${email}: ${otp}`);
    console.log('========================================');

    res.json({ message: 'OTP sent to your email' });
  } catch (error) {
    console.error('Send OTP error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Step 2: Verify OTP
const verifyOTP = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }

    const { email, otp } = req.body;

    // ✅ Fixed: use `profile` consistently
    const profile = await Profile.findOne({
      email,
      resetOTP: otp,
      resetOTPExpires: { $gt: Date.now() }
    });

    if (!profile) {
      return res.status(400).json({ message: 'Invalid or expired OTP' });
    }

    res.json({ message: 'OTP verified' });
  } catch (error) {
    console.error('Verify OTP error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Step 3: Reset password
const resetPassword = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }

    const { email, otp, newPassword } = req.body;

    // ✅ Fixed: use `profile` consistently
    const profile = await Profile.findOne({
      email,
      resetOTP: otp,
      resetOTPExpires: { $gt: Date.now() }
    });

    if (!profile) {
      return res.status(400).json({ message: 'Invalid or expired OTP' });
    }

    // Hash new password manually to bypass pre-save hook (which might interfere with updateOne)
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    // Update password and clear OTP fields
    await Profile.updateOne(
      { _id: profile._id },
      {
        password: hashedPassword,
        resetOTP: null,
        resetOTPExpires: null
      }
    );

    res.json({ message: 'Password reset successful' });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { sendOTP, verifyOTP, resetPassword };