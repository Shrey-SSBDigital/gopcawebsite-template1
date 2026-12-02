const express = require('express');
const router = express.Router();
const faqController = require('../controllers/faqController');
const { requireAuth } = require('../middleware/authMiddleware');

router.get('/', faqController.getFAQs);
router.post('/', requireAuth, faqController.createFAQ);
router.put('/:id', requireAuth, faqController.updateFAQ);
router.delete('/:id', requireAuth, faqController.deleteFAQ);

module.exports = router;
