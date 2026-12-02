const express = require('express');
const router = express.Router();
const approvedInputController = require('../controllers/approvedInputController');
const { requireAuth } = require('../middleware/authMiddleware');

router.get('/', approvedInputController.getInputs);
router.post('/', requireAuth, approvedInputController.createInput);
router.put('/:id', requireAuth, approvedInputController.updateInput);
router.delete('/:id', requireAuth, approvedInputController.deleteInput);

module.exports = router;
