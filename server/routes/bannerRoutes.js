const express = require('express');
const router = express.Router();
const bannerController = require('../controllers/bannerController');
const { requireAuth } = require('../middleware/authMiddleware');

router.get('/', bannerController.getBanners);
router.post('/', requireAuth, bannerController.createBanner);
router.put('/:id', requireAuth, bannerController.updateBanner);
router.delete('/:id', requireAuth, bannerController.deleteBanner);

module.exports = router;
