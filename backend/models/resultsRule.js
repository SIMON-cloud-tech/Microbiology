// backend/models/resultsRule.js
const mongoose = require('mongoose');

const resultSchema = new mongoose.Schema({
  jobNumber: {
    type: String,
    required: true,
    trim: true
  },
  alphabet: {
    type: String,
    enum: ['A', 'B', 'F'],
    required: true
  },
  counts: {
    d1: { type: Number, default: 0 },
    d2: { type: Number, default: 0 },
    d3: { type: Number, default: 0 },
    d4: { type: Number, default: 0 }
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Profile',
    required: true
  },
  imageCount: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

// Compound index for fast lookups
resultSchema.index({ jobNumber: 1, alphabet: 1, userId: 1 });

module.exports = mongoose.model('Result', resultSchema);