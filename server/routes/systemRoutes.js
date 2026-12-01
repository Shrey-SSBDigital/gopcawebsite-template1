const express = require('express');
const router = express.Router();
const systemController = require('../controllers/systemController');

router.get('/health', systemController.getHealth);
router.get('/stats', systemController.getStats);
router.get('/backup', systemController.getBackup);
router.post('/backup', systemController.importBackup);
router.post('/reset', systemController.resetDatabase);

module.exports = router;
