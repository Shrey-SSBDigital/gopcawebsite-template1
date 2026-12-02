const crypto = require('crypto');
const nodemailer = require('nodemailer');
const { z } = require('zod');
const AuditLog = require('../models/AuditLog');
const { isMongoConnected, getStore, saveStore } = require('../db');

const COMMON_BREACHED_PASSWORDS = new Set([
  '123456789012',
  'password1234',
  'password12345',
  'qwerty123456',
  'admin1234567',
  'letmein12345',
  'welcome12345',
  'iloveyou1234',
  'abc123456789',
  '111111111111',
  '000000000000'
]);

const emailSchema = z.string().trim().toLowerCase().email('Invalid email format.');
const passwordSchema = z.string().min(12, 'Password must be at least 12 characters long.');

const inviteUserSchema = z.object({
  userId: z.string().trim().toLowerCase().min(2, 'User ID is required.').optional(),
  email: emailSchema,
  name: z.string().trim().min(1, 'Name is required.'),
  role: z.enum(['admin', 'editor']).optional().default('editor')
});

const loginSchema = z.object({
  userId: z.string().trim().toLowerCase().min(1),
  password: z.string().min(1)
});

const setPasswordSchema = z.object({
  token: z.string().trim().min(16, 'Invalid or missing token.'),
  password: passwordSchema
});

const forgotPasswordSchema = z.object({
  email: emailSchema
});

const roleChangeSchema = z.object({
  role: z.enum(['admin', 'editor'])
});

const hashToken = (rawToken) =>
  crypto.createHash('sha256').update(String(rawToken)).digest('hex');

const generateActionToken = () => {
  const rawToken = crypto.randomBytes(32).toString('hex');
  return {
    rawToken,
    tokenHash: hashToken(rawToken),
    expiresAt: new Date(Date.now() + 60 * 60 * 1000) // 1 hour
  };
};

async function isPasswordBreached(password) {
  const normalized = String(password || '').toLowerCase();
  if (COMMON_BREACHED_PASSWORDS.has(normalized)) {
    return true;
  }

  // K-anonymity check against HaveIBeenPwned Pwned Passwords API (only sends first 5 SHA-1 chars)
  try {
    const sha1 = crypto.createHash('sha1').update(String(password)).digest('hex').toUpperCase();
    const prefix = sha1.slice(0, 5);
    const suffix = sha1.slice(5);
    const res = await fetch(`https://api.pwnedpasswords.com/range/${prefix}`, {
      signal: AbortSignal.timeout(2000)
    });
    if (!res.ok) return false;
    const text = await res.text();
    return text.split('\n').some((line) => line.split(':')[0].trim().toUpperCase() === suffix);
  } catch (e) {
    // Offline or timeout: fall back cleanly to local breached set
    return false;
  }
}

async function sendAuthEmail({ to, subject, text, html }) {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const from = process.env.SMTP_FROM || user || 'no-reply@gopca.org';

  if (host && user && pass) {
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass }
    });
    await transporter.sendMail({ from, to, subject, text, html });
    return { delivered: true, mode: 'smtp' };
  }

  console.info(`[GOPCA AUTH EMAIL PREVIEW] To: ${to} | Subject: ${subject}\n${text}`);
  return { delivered: false, mode: 'console' };
}

async function recordAudit({ actor, action, target, details = '' }) {
  const entry = {
    actorId: actor?.id || actor?.userId || 'system',
    actorEmail: actor?.email || actor?.userId || 'system',
    action,
    targetId: target?.id || target?.userId || '',
    targetEmail: target?.email || target?.userId || '',
    details,
    timestamp: new Date()
  };

  try {
    if (isMongoConnected()) {
      await AuditLog.create(entry);
      return;
    }
    const store = getStore();
    store.auditLogs = [entry, ...(store.auditLogs || [])].slice(0, 500);
    saveStore();
  } catch (err) {
    console.warn('Audit log write failed:', err.message);
  }
}

module.exports = {
  inviteUserSchema,
  loginSchema,
  setPasswordSchema,
  forgotPasswordSchema,
  roleChangeSchema,
  hashToken,
  generateActionToken,
  isPasswordBreached,
  sendAuthEmail,
  recordAudit
};
