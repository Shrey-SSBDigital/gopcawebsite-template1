const express = require('express');
const router = express.Router();
const managementReviewController = require('../controllers/managementReviewController');
const { requireAuth } = require('../middleware/authMiddleware');

router.get('/', requireAuth, managementReviewController.getManagementReviews);
router.post('/', requireAuth, managementReviewController.createManagementReview);
router.put('/:id', requireAuth, managementReviewController.updateManagementReview);
router.delete('/:id', requireAuth, managementReviewController.deleteManagementReview);

module.exports = router;
