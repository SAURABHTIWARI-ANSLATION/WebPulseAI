const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');
const workspaceController = require('../controllers/workspaceController');

router.use(authMiddleware);

router.get('/', asyncHandler(workspaceController.list));
router.post('/', asyncHandler(workspaceController.create));
router.post('/:workspaceId/invite', asyncHandler(workspaceController.inviteMember));

module.exports = router;
