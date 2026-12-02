const express = require('express');
const router = express.Router();
const circularController = require('../controllers/circularController');
const { requireAuth } = require('../middleware/authMiddleware');

router.get('/', circularController.getCirculars);
router.post('/', requireAuth, circularController.createCircular);
router.put('/:id', requireAuth, circularController.updateCircular);
router.delete('/:id', requireAuth, circularController.deleteCircular);

module.exports = router;
