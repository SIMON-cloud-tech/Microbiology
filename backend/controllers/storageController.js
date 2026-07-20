// backend/controllers/storageController.js
const fs = require('fs');
const path = require('path');

const UPLOADS_DIR = path.join(__dirname, '../uploads');
const DUMP_DIR = path.join(__dirname, '../dump');

// Ensure both directories exist
if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });
if (!fs.existsSync(DUMP_DIR)) fs.mkdirSync(DUMP_DIR, { recursive: true });

// Get storage status (file counts)
exports.getStatus = async (req, res) => {
  try {
    const uploads = fs.readdirSync(UPLOADS_DIR).filter(f => f !== '.gitkeep');
    const dump = fs.readdirSync(DUMP_DIR).filter(f => f !== '.gitkeep');
    res.status(200).json({
      uploads: uploads.length,
      dump: dump.length
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Move all files from uploads → dump (Archive)
exports.archiveAll = async (req, res) => {
  try {
    const files = fs.readdirSync(UPLOADS_DIR).filter(f => f !== '.gitkeep');
    if (files.length === 0) {
      return res.status(200).json({ message: 'No files to archive', count: 0 });
    }

    let moved = 0;
    for (const file of files) {
      const src = path.join(UPLOADS_DIR, file);
      const dest = path.join(DUMP_DIR, file);
      fs.renameSync(src, dest);
      moved++;
    }

    res.status(200).json({ message: `${moved} files archived`, count: moved });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Move all files from dump → uploads (Restore)
exports.restoreAll = async (req, res) => {
  try {
    const files = fs.readdirSync(DUMP_DIR).filter(f => f !== '.gitkeep');
    if (files.length === 0) {
      return res.status(200).json({ message: 'No files to restore', count: 0 });
    }

    let moved = 0;
    for (const file of files) {
      const src = path.join(DUMP_DIR, file);
      const dest = path.join(UPLOADS_DIR, file);
      fs.renameSync(src, dest);
      moved++;
    }

    res.status(200).json({ message: `${moved} files restored`, count: moved });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Permanently delete all files from dump (Empty Trash)
exports.emptyTrash = async (req, res) => {
  try {
    const files = fs.readdirSync(DUMP_DIR).filter(f => f !== '.gitkeep');
    if (files.length === 0) {
      return res.status(200).json({ message: 'Trash is already empty', count: 0 });
    }

    let deleted = 0;
    for (const file of files) {
      const filePath = path.join(DUMP_DIR, file);
      fs.unlinkSync(filePath);
      deleted++;
    }

    res.status(200).json({ message: `${deleted} files permanently deleted`, count: deleted });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};