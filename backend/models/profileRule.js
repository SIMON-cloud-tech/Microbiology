// backend/models/profileRule.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const profileSchema = new mongoose.Schema({
  companyName: { type: String, trim: true, default: 'My Lab' },
  username: { type: String, trim: true, default: 'admin' },
  email: { type: String, trim: true, default: 'simonmbithi143@gmail.com' },
  password: { type: String, trim: true, default: 'password123' },
  logo: { type: String, default: '/uploads/default-logo.png' },
  resetOTP: { type: String },
  resetOTPExpires: { type: Date }
}, { timestamps: true });

// ✅ FIXED: No 'next' parameter – just use async/await
profileSchema.pre('save', async function() {
  if (!this.isModified('password') || !this.password) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Compare password
profileSchema.methods.comparePassword = async function(candidatePassword) {
  if (!this.password) return false;
  return await bcrypt.compare(candidatePassword, this.password);
};

// Singleton
profileSchema.statics.getProfile = async function() {
  let profile = await this.findOne();
  if (!profile) {
    profile = await this.create({});
  }
  return profile;
};

module.exports = mongoose.model('Profile', profileSchema);