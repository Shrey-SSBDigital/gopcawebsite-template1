const express = require('express');
const router = express.Router();
const staffController = require('../controllers/staffController');
const { requireAuth } = require('../middleware/authMiddleware');

router.get('/', staffController.getStaff);
router.post('/', requireAuth, staffController.createStaff);
router.put('/:id', requireAuth, staffController.updateStaff);
router.delete('/:id', requireAuth, staffController.deleteStaff);

module.exports = router;
