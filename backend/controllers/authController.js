// backend/controllers/authController.js
const Profile = require('../models/profileRule');
const jwt = require('jsonwebtoken');

const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

exports.register = async (req, res) => {
  try {
    const { fullName, email, password } = req.body;

    // Get the singleton profile
    const profile = await Profile.getProfile();

    // Update the existing profile (don't create a new one)
    profile.username = fullName;
    profile.email = email;
    profile.password = password;

    await profile.save();

    const token = generateToken(profile._id);

    res.status(201).json({
      message: 'Account created successfully',
      token,
      user: {
        id: profile._id,
        fullName: profile.username,
        email: profile.email
      }
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ message: error.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const profile = await Profile.getProfile();

    if (profile.email !== email) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isMatch = await profile.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = generateToken(profile._id);

    res.status(200).json({
      message: 'Login successful',
      token,
      user: {
        id: profile._id,
        fullName: profile.username,
        email: profile.email
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: error.message });
  }
};