const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');
const reportController = require('../controllers/reportController');

router.use(authMiddleware);

router.get('/:scanId', asyncHandler(reportController.get));
router.get('/:scanId/pdf', asyncHandler(reportController.downloadPdf));
router.post('/:scanId/generate', asyncHandler(reportController.generate));

module.exports = router;
