const express = require('express');
const rateLimit = require('express-rate-limit');
const router = express.Router();
const authController = require('../controllers/authController');
const { requireAuth, requireAdmin } = require('../middleware/authMiddleware');

const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: Number(process.env.AUTH_RATE_LIMIT_MAX || 25),
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests. Please try again later.'
  }
});

router.get('/officers', requireAuth, authController.getOfficers);
router.post('/login', authRateLimiter, authController.login);
router.post('/logout', authController.logout);
router.get('/me', requireAuth, authController.me);

router.post('/forgot-password', authRateLimiter, authController.forgotPassword);
router.post('/set-password', authRateLimiter, authController.setPassword);

// Invite-only CMS user management + audit logs (admin only)
router.get('/users', requireAuth, requireAdmin, authController.getOfficers);
router.post('/users', authRateLimiter, requireAuth, requireAdmin, authController.createUser);
router.patch('/users/:id/role', requireAuth, requireAdmin, authController.changeUserRole);
router.delete('/users/:id', requireAuth, requireAdmin, authController.deleteUser);
router.get('/audit-logs', requireAuth, requireAdmin, authController.getAuditLogs);

module.exports = router;
