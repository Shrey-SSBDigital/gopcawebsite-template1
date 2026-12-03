const express = require('express');
const router = express.Router();
const siteConfigController = require('../controllers/siteConfigController');
const { requireAuth } = require('../middleware/authMiddleware');

router.get('/', siteConfigController.getSiteConfig);
router.put('/', requireAuth, siteConfigController.updateSiteConfig);
router.post('/reset', requireAuth, siteConfigController.resetSiteConfig);

module.exports = router;
