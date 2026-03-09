const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth');
const { workspaceAuth } = require('../middleware/workspaceAuth');
const { asyncHandler } = require('../middleware/errorHandler');
const websiteController = require('../controllers/websiteController');

router.use(authMiddleware);
router.use(workspaceAuth);

router.get('/', asyncHandler(websiteController.list));
router.post('/', asyncHandler(websiteController.create));
router.get('/:id', asyncHandler(websiteController.get));
router.put('/:id', asyncHandler(websiteController.update));
router.delete('/:id', asyncHandler(websiteController.remove));

module.exports = router;
