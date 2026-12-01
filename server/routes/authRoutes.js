const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

router.get('/officers', authController.getOfficers);
router.post('/login', authController.login);

module.exports = router;
