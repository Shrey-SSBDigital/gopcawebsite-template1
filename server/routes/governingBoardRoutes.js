const express = require('express');
const router = express.Router();
const governingBoardController = require('../controllers/governingBoardController');

router.get('/', governingBoardController.getGoverningBoard);
router.post('/', governingBoardController.createGoverningBoardMember);
router.put('/:id', governingBoardController.updateGoverningBoardMember);
router.delete('/:id', governingBoardController.deleteGoverningBoardMember);

module.exports = router;
