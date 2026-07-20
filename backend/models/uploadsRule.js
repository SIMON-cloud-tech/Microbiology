// backend/models/uploadModel.js
const mongoose = require('mongoose');

const countSchema = new mongoose.Schema({
  d1: { type: Number, default: 0 },
  d2: { type: Number, default: 0 },
  d3: { type: Number, default: 0 },
  d4: { type: Number, default: 0 }
});

const uploadSchema = new mongoose.Schema({
  jobNumber: { type: String, required: true, trim: true },
  imageUrl: { type: String, required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, 
  counts: {
    A: { type: countSchema, default: () => ({}) },
    B: { type: countSchema, default: () => ({}) },
    F: { type: countSchema, default: () => ({}) }
  },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Upload', uploadSchema);