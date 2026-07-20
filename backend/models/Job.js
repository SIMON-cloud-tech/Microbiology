const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  jobNumber: { type: String, required: true },
  alphabet: { type: String, enum: ['A', 'B', 'F'], required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'Profile', required: true },
  status: {
    type: String,
    enum: ['pending', 'processing', 'completed', 'failed'],
    default: 'pending'
  },
  result: { type: Object, default: null },
  error: { type: String, default: null },
  imageCount: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Job', jobSchema);