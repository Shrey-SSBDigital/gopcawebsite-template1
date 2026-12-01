const express = require('express');
const router = express.Router();
const approvedInputController = require('../controllers/approvedInputController');

router.get('/', approvedInputController.getInputs);
router.post('/', approvedInputController.createInput);
router.put('/:id', approvedInputController.updateInput);
router.delete('/:id', approvedInputController.deleteInput);

module.exports = router;
