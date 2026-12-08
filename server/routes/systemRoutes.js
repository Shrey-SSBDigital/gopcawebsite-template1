const express = require('express');
const router = express.Router();
const systemController = require('../controllers/systemController');
const { requireAuth } = require('../middleware/authMiddleware');

router.get('/health', systemController.getHealth);
router.get('/stats', systemController.getStats);
router.get('/home', systemController.getHomeData);
router.get('/backup', requireAuth, systemController.getBackup);
router.post('/backup', requireAuth, systemController.importBackup);
router.post('/reset', requireAuth, systemController.resetDatabase);

module.exports = router;
