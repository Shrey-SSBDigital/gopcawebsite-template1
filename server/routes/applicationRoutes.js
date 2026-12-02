const express = require('express');
const router = express.Router();
const applicationController = require('../controllers/applicationController');
const { requireAuth } = require('../middleware/authMiddleware');

router.get('/', requireAuth, applicationController.getApplications);
router.post('/', applicationController.createApplication);
router.put('/:id', requireAuth, applicationController.updateApplication);
router.delete('/:id', requireAuth, applicationController.deleteApplication);

module.exports = router;
