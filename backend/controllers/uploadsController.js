// backend/controllers/uploadController.js
const Upload = require('../models/uploadsRule');
const path = require('path');
const fs = require('fs');
const sharp = require('sharp');

// Helper to ensure uploads directory exists
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

// GET all uploads
exports.getAllUploads = async (req, res) => {
  try {
    const userId = req.user.id;
    const uploads = await Upload.find({ userId });
    res.status(200).json(uploads);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST – create new uploads (multiple images)
exports.createUploads = async (req, res) => {
  try {
    const { jobNumber, counts } = req.body;
    const files = req.files;

    if (!jobNumber) return res.status(400).json({ message: 'Job number is required' });
    if (!files || files.length === 0) return res.status(400).json({ message: 'No files uploaded' });

    // Parse counts
    let countsArray = [];
    try {
      countsArray = JSON.parse(counts);
      if (!Array.isArray(countsArray) || countsArray.length !== files.length) {
        throw new Error('Counts array length must match files');
      }
    } catch (e) {
      return res.status(400).json({ message: 'Invalid counts data' });
    }

    const userId = req.user.id;
    const saved = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const originalPath = file.path;

      // ✅ Resize the image using a buffer (fixes the "same file" error)
      try {
        const resizedBuffer = await sharp(originalPath)
          .resize(800, 800, { fit: 'inside', withoutEnlargement: true })
          .toBuffer();
        fs.writeFileSync(originalPath, resizedBuffer);
      } catch (err) {
        console.error(`Failed to resize image ${file.filename}:`, err);
        // Continue without resizing? Or return error? For now, we'll just log and proceed.
      }

      const imageUrl = `/uploads/${file.filename}`;
      const countData = countsArray[i] || { A: {}, B: {}, F: {} };

      const newUpload = new Upload({
        jobNumber,
        imageUrl,
        userId,
        counts: {
          A: { d1: countData.A?.d1 || 0, d2: countData.A?.d2 || 0, d3: countData.A?.d3 || 0, d4: countData.A?.d4 || 0 },
          B: { d1: countData.B?.d1 || 0, d2: countData.B?.d2 || 0, d3: countData.B?.d3 || 0, d4: countData.B?.d4 || 0 },
          F: { d1: countData.F?.d1 || 0, d2: countData.F?.d2 || 0, d3: countData.F?.d3 || 0, d4: countData.F?.d4 || 0 }
        }
      });
      await newUpload.save();
      saved.push(newUpload);
    }

    res.status(201).json(saved);
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ message: error.message });
  }
};

// DELETE – remove an upload by id (and delete image file)
exports.deleteUpload = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const upload = await Upload.findOne({ _id: id, userId });
    if (!upload) return res.status(404).json({ message: 'Upload not found' });

    const filePath = path.join(__dirname, '..', upload.imageUrl);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);

    await upload.deleteOne();
    res.status(200).json({ message: 'Deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};