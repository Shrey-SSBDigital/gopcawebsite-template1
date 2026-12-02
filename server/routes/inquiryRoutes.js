const express = require('express');
const router = express.Router();
const inquiryController = require('../controllers/inquiryController');
const { requireAuth } = require('../middleware/authMiddleware');

router.get('/', requireAuth, inquiryController.getInquiries);
router.post('/', inquiryController.createInquiry);
router.put('/:id', requireAuth, inquiryController.updateInquiry);
router.delete('/:id', requireAuth, inquiryController.deleteInquiry);

module.exports = router;
