const express = require('express');
const router = express.Router();
const pageContentController = require('../controllers/pageContentController');
const { requireAuth } = require('../middleware/authMiddleware');

router.get('/', pageContentController.getAllPages);
router.get('/:key', pageContentController.getPageByKey);
router.put('/:key', requireAuth, pageContentController.updatePageByKey);
router.post('/:key/reset', requireAuth, pageContentController.resetPageByKey);

module.exports = router;
