const express = require('express');
const router = express.Router();
const icsController = require('../controllers/icsController');

router.get('/', icsController.getICSList);
router.post('/', icsController.createICS);
router.post('/bulk', icsController.bulkImportICS);
router.put('/:id', icsController.updateICS);
router.delete('/:id', icsController.deleteICS);

module.exports = router;
