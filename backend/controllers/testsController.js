// backend/controllers/testsController.js
const Upload = require('../models/uploadsRule');
const Result = require('../models/resultsRule');
const Job = require('../models/Job'); // <-- NEW Job model

// Analyze a specific microorganism (creates a background job)
exports.analyze = async (req, res) => {
  try {
    const { jobNumber, alphabet } = req.body;
    const userId = req.user.id;

    if (!jobNumber || !alphabet) {
      return res.status(400).json({ message: 'Job number and alphabet are required' });
    }

    // ✅ CHECK CACHE FIRST
    const cachedResult = await Result.findOne({ jobNumber, alphabet, userId });
    if (cachedResult) {
      console.log(`✅ Cache hit: job ${jobNumber}, alphabet ${alphabet}`);
      return res.status(200).json({
        jobNumber: cachedResult.jobNumber,
        alphabet: cachedResult.alphabet,
        counts: cachedResult.counts,
        cached: true
      });
    }

    console.log(`🔄 Cache miss: job ${jobNumber}, alphabet ${alphabet} – creating background job...`);

    // ✅ CREATE A BACKGROUND JOB
    const job = new Job({
      jobNumber,
      alphabet,
      userId,
      status: 'pending',
      imageCount: 0 // will be updated by worker
    });
    await job.save();

    // Respond immediately with job ID
    res.status(202).json({
      jobId: job._id,
      status: 'pending',
      message: 'Analysis started. Poll /api/tests/job/:jobId for status.'
    });
  } catch (error) {
    console.error('Analyze error:', error);
    res.status(500).json({ message: error.message });
  }
};

// Get job status and result (for polling)
exports.getJobStatus = async (req, res) => {
  try {
    const { jobId } = req.params;
    const userId = req.user.id;

    const job = await Job.findOne({ _id: jobId, userId });
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    // If job is completed, you might also want to return the result
    const response = {
      jobId: job._id,
      status: job.status,
      result: job.result,
      error: job.error,
      createdAt: job.createdAt,
      updatedAt: job.updatedAt
    };

    // If completed and result is stored in Result collection, you could also
    // return it from there if needed, but we already have it in job.result.
    res.status(200).json(response);
  } catch (error) {
    console.error('Get job status error:', error);
    res.status(500).json({ message: error.message });
  }
};

// Get combined data for a job (for "View All")
exports.getJobReport = async (req, res) => {
  try {
    const { jobNumber } = req.params;
    const userId = req.user.id;

    const results = await Result.find({ jobNumber, userId });

    if (results.length === 0) {
      return res.status(404).json({ message: 'No results found for this job' });
    }

    const aggregated = {
      jobNumber,
      A: { d1: 0, d2: 0, d3: 0, d4: 0 },
      B: { d1: 0, d2: 0, d3: 0, d4: 0 },
      F: { d1: 0, d2: 0, d3: 0, d4: 0 }
    };

    results.forEach(r => {
      const alpha = r.alphabet;
      ['d1', 'd2', 'd3', 'd4'].forEach(d => {
        aggregated[alpha][d] += (r.counts[d] || 0);
      });
    });

    res.status(200).json(aggregated);
  } catch (error) {
    console.error('Get job report error:', error);
    res.status(500).json({ message: error.message });
  }
};