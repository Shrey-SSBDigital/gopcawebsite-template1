const express = require('express');
const router = express.Router();
const governingBoardController = require('../controllers/governingBoardController');
const { requireAuth } = require('../middleware/authMiddleware');

router.get('/', governingBoardController.getGoverningBoard);
router.post('/', requireAuth, governingBoardController.createGoverningBoardMember);
router.put('/:id', requireAuth, governingBoardController.updateGoverningBoardMember);
router.delete('/:id', requireAuth, governingBoardController.deleteGoverningBoardMember);

module.exports = router;
