const express = require('express');
const router = express.Router();
const { getCompletedReport, getPendingReport, getSummaryReport } = require('../controllers/reportController');

// GET /api/reports/completed
router.get('/completed', getCompletedReport);

// GET /api/reports/pending
router.get('/pending', getPendingReport);

// GET /api/reports/summary
router.get('/summary', getSummaryReport);

module.exports = router;