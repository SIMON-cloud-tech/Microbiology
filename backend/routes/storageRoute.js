// backend/routes/storageRoute.js
const express = require('express');
const router = express.Router();
const {
  getStatus,
  archiveAll,
  restoreAll,
  emptyTrash
} = require('../controllers/storageController');

router.get('/status', getStatus);
router.post('/archive', archiveAll);
router.post('/restore', restoreAll);
router.delete('/empty-trash', emptyTrash);

module.exports = router;