const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth');
const { workspaceAuth } = require('../middleware/workspaceAuth');
const { scanLimiter } = require('../middleware/rateLimiter');
const { asyncHandler } = require('../middleware/errorHandler');
const scanController = require('../controllers/scanController');

router.use(authMiddleware);
router.use(workspaceAuth);

router.post('/', scanLimiter, asyncHandler(scanController.create));
router.get('/:id', asyncHandler(scanController.get));
router.get('/:id/stream', scanController.stream); // Use raw controller for SSE, not asyncHandler
router.get('/:id/results', asyncHandler(scanController.results));
router.get('/website/:websiteId', asyncHandler(scanController.listByWebsite));

module.exports = router;
