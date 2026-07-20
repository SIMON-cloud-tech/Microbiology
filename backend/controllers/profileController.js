// backend/controllers/profileController.js
const Profile = require('../models/profileRule');
const path = require('path');
const fs = require('fs');

// GET current profile
exports.getProfile = async (req, res) => {
  try {
    const profile = await Profile.getProfile();
    res.status(200).json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// UPDATE profile (with optional logo upload)
exports.updateProfile = async (req, res) => {
  try {
    const { companyName, username, email, password } = req.body;
    const profile = await Profile.getProfile();

    // Update fields if provided
    if (companyName !== undefined) profile.companyName = companyName;
    if (username !== undefined) profile.username = username;
    if (email !== undefined) profile.email = email;
    if (password && password.trim()) {
      profile.password = password;
    }

    // If a new logo file was uploaded, update the logo path
    if (req.file) {
      // Delete old logo if it exists and is not the default
      if (profile.logo && profile.logo !== '/uploads/default-logo.png') {
        const oldPath = path.join(__dirname, '..', profile.logo);
        if (fs.existsSync(oldPath)) {
          fs.unlinkSync(oldPath);
        }
      }
      profile.logo = `/uploads/${req.file.filename}`;
    }

    await profile.save();
    res.status(200).json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};