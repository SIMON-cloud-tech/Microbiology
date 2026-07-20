// backend/controllers/dashboardController.js
const Upload = require('../models/uploadsRule');
const Result = require('../models/resultsRule');

exports.getStats = async (req, res) => {
  try {
    const userId = req.user.id;

    // Total uploads for this user
    const totalUploads = await Upload.countDocuments({ userId });

    // Total reports (results) for this user
    const totalReports = await Result.countDocuments({ userId });

    // Pending = uploads that have NO corresponding results
    // Get all distinct job numbers from uploads
    const uploadJobNumbers = await Upload.distinct('jobNumber', { userId });
    // Get all distinct job numbers from results
    const resultJobNumbers = await Result.distinct('jobNumber', { userId });
    
    // Pending = job numbers that are in uploads but NOT in results
    const pendingJobNumbers = uploadJobNumbers.filter(
      job => !resultJobNumbers.includes(job)
    );
    const pending = pendingJobNumbers.length;

    // Also get total images (all uploads) – already have totalUploads

    res.status(200).json({
      reports: totalReports,
      uploads: totalUploads,
      pending: pending
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ message: error.message });
  }
};