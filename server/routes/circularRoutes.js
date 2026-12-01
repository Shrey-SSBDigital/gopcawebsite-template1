const express = require('express');
const router = express.Router();
const circularController = require('../controllers/circularController');

router.get('/', circularController.getCirculars);
router.post('/', circularController.createCircular);
router.put('/:id', circularController.updateCircular);
router.delete('/:id', circularController.deleteCircular);

module.exports = router;
