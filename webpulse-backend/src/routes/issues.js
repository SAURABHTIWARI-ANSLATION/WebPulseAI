const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');
const issueController = require('../controllers/issueController');

router.use(authMiddleware);

router.get('/:scanId', asyncHandler(issueController.list));
router.get('/:scanId/summary', asyncHandler(issueController.summary));

module.exports = router;
