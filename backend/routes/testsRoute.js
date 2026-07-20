// backend/routes/testsRoute.js
const express = require('express');
const router = express.Router(); 
const { analyze, getJobReport, getJobStatus } = require('../controllers/testsController');

router.post('/analyze', analyze);
router.get('/job/:jobId', getJobStatus);
router.get('/job/:jobNumber', getJobReport);

module.exports = router;