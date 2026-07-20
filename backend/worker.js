// backend/worker.js
require('dotenv').config();
const mongoose = require('mongoose');
const Job = require('./models/Job');
const Upload = require('./models/uploadsRule');
const Result = require('./models/resultsRule');

const MONGO_URI = process.env.MONGO_URI;
mongoose.connect(MONGO_URI).then(() => console.log('Worker connected to MongoDB'));

async function processJobs() {
  while (true) {
    let job =  null;
    try {
      // Pick the oldest pending job
      const job = await Job.findOneAndUpdate(
        { status: 'pending' },
        { status: 'processing', updatedAt: Date.now() },
        { sort: { createdAt: 1 } }
      );

      if (!job) {
        await new Promise(resolve => setTimeout(resolve, 2000));
        continue;
      }

      console.log(`🔄 Processing job ${job._id} (${job.jobNumber}, ${job.alphabet})...`);

      // Fetch uploads
      const uploads = await Upload.find({ jobNumber: job.jobNumber, userId: job.userId });
      if (uploads.length === 0) {
        throw new Error('No images found for this job');
      }
      job.imageCount = uploads.length;

      const imagePaths = uploads.map(u => u.imageUrl);

      // Call Python service
      const pythonResponse = await fetch('http://localhost:8000/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobNumber: job.jobNumber, alphabet: job.alphabet, imagePaths })
      });

      if (!pythonResponse.ok) {
        const errorText = await pythonResponse.text();
        throw new Error(`Python service error: ${errorText}`);
      }

      const result = await pythonResponse.json();

      // Save result to both Result collection (for caching) and job
      await Result.findOneAndUpdate(
        { jobNumber: job.jobNumber, alphabet: job.alphabet, userId: job.userId },
        { counts: result.counts, imageCount: uploads.length },
        { upsert: true }
      );

      job.status = 'completed';
      job.result = result;
      await job.save();

      console.log(`✅ Job ${job._id} completed`);
    } catch (error) {
      console.error('Worker error:', error);
      // Mark job as failed
      if (job && job._id) {
        job.status = 'failed';
        job.error = error.message;
        await job.save();
      }
    }
  }
}

processJobs();