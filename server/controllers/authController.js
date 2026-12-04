const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AuditLog = require('../models/AuditLog');
const { isMongoConnected, getStore, saveStore } = require('../db');
const { getJwtSecret } = require('../middleware/authMiddleware');
const {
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
} = require('../utils/security');

const GENERIC_AUTH_ERROR = 'Invalid credentials.';
const GENERIC_FORGOT_MSG = 'If that account exists, we sent a link';

const getDefaultSeedUsers = () => [
  {
    userId: 'admin',
    email: 'dirgopca@gmail.com',
    password: process.env.ADMIN_PASSWORD || 'Gopca@Admin1860',
    name: 'Shri Anil Patel',
    role: 'admin',
    status: 'active'
  }
];

const getFrontendBaseUrl = (req) => {
  if (process.env.FRONTEND_URL) return process.env.FRONTEND_URL.replace(/\/$/, '');
  const origin = req.headers.origin;
  if (origin) return origin.replace(/\/$/, '');
  const host = req.get('host');
  const proto = req.headers['x-forwarded-proto'] || req.protocol || 'http';
  return host ? `${proto}://${host}` : 'http://localhost:5173';
};

const ensureDefaultUser = async () => {
  if (isMongoConnected()) {
    const count = await User.countDocuments();
    if (count === 0) {
      for (const u of getDefaultSeedUsers()) {
        await User.create(u);
      }
    }
    return;
  }

  const store = getStore();
  if (!Array.isArray(store.users) || store.users.length === 0) {
    store.users = getDefaultSeedUsers().map((u, idx) => ({
      id: `usr-${idx + 1}`,
      userId: u.userId.toLowerCase(),
      email: u.email.toLowerCase(),
      password: bcrypt.hashSync(u.password, 10),
      name: u.name,
      role: u.role,
      status: u.status,
      actionTokenHash: null,
      actionTokenExpiresAt: null,
      actionTokenType: null
    }));
    saveStore();
  }
};

const toPublicUser = (u) => ({
  id: String(u._id || u.id),
  userId: u.userId,
  email: u.email,
  name: u.name,
  role: u.role || 'editor',
  status: u.status || 'active'
});

exports.getOfficers = async (req, res) => {
  try {
    await ensureDefaultUser();
    const users = isMongoConnected()
      ? await User.find({}, '-password -actionTokenHash').sort({ createdAt: 1 }).lean()
      : (getStore().users || []);
    res.json({ success: true, officers: users.map(toPublicUser) });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Unable to fetch users.' });
  }
};

exports.login = async (req, res) => {
  try {
    await ensureDefaultUser();
    const parsed = loginSchema.safeParse({
      userId: req.body?.userId || req.body?.email || req.body?.officerId || '',
      password: req.body?.password || req.body?.pin || ''
    });

    if (!parsed.success) {
      return res.status(401).json({ success: false, message: GENERIC_AUTH_ERROR });
    }

    const identifier = parsed.data.userId;
    const rawPassword = parsed.data.password;

    let user = null;
    let isMatch = false;

    if (isMongoConnected()) {
      user = await User.findOne({
        $or: [{ userId: identifier }, { email: identifier }]
      });
      if (user && user.status === 'active' && user.password) {
        isMatch = await user.comparePassword(rawPassword);
      }
    } else {
      const users = getStore().users || [];
      user = users.find(
        (u) =>
          String(u.userId || '').toLowerCase() === identifier ||
          String(u.email || '').toLowerCase() === identifier
      );
      if (user && user.status !== 'invited' && user.password) {
        isMatch = await bcrypt.compare(rawPassword, user.password);
      }
    }

    if (!user || !isMatch) {
      return res.status(401).json({ success: false, message: GENERIC_AUTH_ERROR });
    }

    const officer = toPublicUser(user);
    const token = jwt.sign(officer, getJwtSecret(), { expiresIn: '24h' });

    res.json({
      success: true,
      message: 'Authentication successful.',
      token,
      officer
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Authentication error.' });
  }
};

exports.me = (req, res) => {
  res.json({
    success: true,
    officer: req.user
  });
};

exports.logout = (req, res) => {
  res.json({
    success: true,
    message: 'Logged out successfully.'
  });
};

exports.createUser = async (req, res) => {
  try {
    const parsed = inviteUserSchema.safeParse(req.body || {});
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: parsed.error.issues[0]?.message || 'Invalid user payload.'
      });
    }

    const { email, name, role } = parsed.data;
    const userId = parsed.data.userId || email.split('@')[0].replace(/[^a-z0-9._-]/g, '');
    const { rawToken, tokenHash, expiresAt } = generateActionToken();
    const setupLink = `${getFrontendBaseUrl(req)}/set-password?token=${rawToken}`;

    let createdUser = null;

    if (isMongoConnected()) {
      const existing = await User.findOne({ $or: [{ email }, { userId }] });
      if (existing) {
        return res.status(409).json({ success: false, message: 'Unable to create invite with provided details.' });
      }
      createdUser = await User.create({
        userId,
        email,
        name,
        role,
        password: '',
        status: 'invited',
        actionTokenHash: tokenHash,
        actionTokenExpiresAt: expiresAt,
        actionTokenType: 'invite'
      });
    } else {
      const store = getStore();
      const users = store.users || [];
      if (users.some((u) => u.email === email || u.userId === userId)) {
        return res.status(409).json({ success: false, message: 'Unable to create invite with provided details.' });
      }
      createdUser = {
        id: `usr-${Date.now()}`,
        userId,
        email,
        name,
        role,
        password: '',
        status: 'invited',
        actionTokenHash: tokenHash,
        actionTokenExpiresAt: expiresAt.toISOString(),
        actionTokenType: 'invite'
      };
      store.users = [...users, createdUser];
      saveStore();
    }

    const emailResult = await sendAuthEmail({
      to: email,
      subject: 'GOPCA CMS Invitation — Set Your Password',
      text: `Hello ${name},\n\nYou have been invited to the GOPCA CMS Directorate.\nPlease set your password (minimum 12 characters) using this link (valid for 1 hour):\n${setupLink}\n\nUser ID: ${userId}\n`,
      html: `<p>Hello <strong>${name}</strong>,</p><p>You have been invited to the GOPCA CMS Directorate.</p><p><a href="${setupLink}">Click here to set your password</a> (valid for 1 hour).</p><p><strong>User ID:</strong> ${userId}</p>`
    });

    const publicUser = toPublicUser(createdUser);
    req._auditLogged = true;
    await recordAudit({
      actor: req.user,
      action: 'USER_CREATE',
      method: req.method,
      path: req.originalUrl,
      target: publicUser,
      details: `Invited user ${publicUser.email} with role ${publicUser.role}`
    });

    res.status(201).json({
      success: true,
      message: 'User invited. Password setup link sent to email.',
      user: publicUser,
      ...(emailResult.mode === 'console' ? { previewLink: setupLink } : {})
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Unable to invite user.' });
  }
};

exports.forgotPassword = async (req, res) => {
  try {
    const parsed = forgotPasswordSchema.safeParse(req.body || {});
    if (!parsed.success) {
      return res.status(200).json({ success: true, message: GENERIC_FORGOT_MSG });
    }

    const { email } = parsed.data;
    const { rawToken, tokenHash, expiresAt } = generateActionToken();
    const resetLink = `${getFrontendBaseUrl(req)}/set-password?token=${rawToken}`;

    let targetUser = null;

    if (isMongoConnected()) {
      targetUser = await User.findOne({ email });
      if (targetUser) {
        targetUser.actionTokenHash = tokenHash;
        targetUser.actionTokenExpiresAt = expiresAt;
        targetUser.actionTokenType = 'reset';
        await targetUser.save();
      }
    } else {
      const store = getStore();
      targetUser = (store.users || []).find((u) => String(u.email || '').toLowerCase() === email);
      if (targetUser) {
        targetUser.actionTokenHash = tokenHash;
        targetUser.actionTokenExpiresAt = expiresAt.toISOString();
        targetUser.actionTokenType = 'reset';
        saveStore();
      }
    }

    if (targetUser) {
      await sendAuthEmail({
        to: email,
        subject: 'GOPCA CMS — Password Reset Link',
        text: `Hello ${targetUser.name},\n\nUse this link to set a new password (minimum 12 characters, valid for 1 hour):\n${resetLink}\n`,
        html: `<p>Hello <strong>${targetUser.name}</strong>,</p><p><a href="${resetLink}">Click here to reset your password</a> (valid for 1 hour).</p>`
      });
      await recordAudit({
        actor: toPublicUser(targetUser),
        action: 'PASSWORD_RESET_REQUEST',
        target: toPublicUser(targetUser),
        details: `Password reset requested for ${email}`
      });
    }

    return res.status(200).json({ success: true, message: GENERIC_FORGOT_MSG });
  } catch (err) {
    return res.status(200).json({ success: true, message: GENERIC_FORGOT_MSG });
  }
};

exports.setPassword = async (req, res) => {
  try {
    const parsed = setPasswordSchema.safeParse(req.body || {});
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: parsed.error.issues[0]?.message || 'Invalid token or password.'
      });
    }

    const { token, password } = parsed.data;
    if (await isPasswordBreached(password)) {
      return res.status(400).json({
        success: false,
        message: 'This password appears in known data breaches. Please choose a stronger, unique password.'
      });
    }

    const tokenHash = hashToken(token);
    const now = new Date();
    let user = null;

    if (isMongoConnected()) {
      user = await User.findOne({
        actionTokenHash: tokenHash,
        actionTokenExpiresAt: { $gt: now }
      });
      if (!user) {
        return res.status(400).json({ success: false, message: 'Invalid or expired password link.' });
      }
      user.password = password;
      user.status = 'active';
      user.actionTokenHash = null;
      user.actionTokenExpiresAt = null;
      user.actionTokenType = null;
      await user.save();
    } else {
      const store = getStore();
      user = (store.users || []).find(
        (u) =>
          u.actionTokenHash === tokenHash &&
          u.actionTokenExpiresAt &&
          new Date(u.actionTokenExpiresAt) > now
      );
      if (!user) {
        return res.status(400).json({ success: false, message: 'Invalid or expired password link.' });
      }
      user.password = await bcrypt.hash(password, 10);
      user.status = 'active';
      user.actionTokenHash = null;
      user.actionTokenExpiresAt = null;
      user.actionTokenType = null;
      saveStore();
    }

    const publicUser = toPublicUser(user);
    await recordAudit({
      actor: publicUser,
      action: 'PASSWORD_SET',
      target: publicUser,
      details: `Password set via secure email link for ${publicUser.email}`
    });

    res.json({ success: true, message: 'Password set successfully. You can now log in.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Unable to set password.' });
  }
};

exports.changeUserRole = async (req, res) => {
  try {
    const parsed = roleChangeSchema.safeParse(req.body || {});
    if (!parsed.success) {
      return res.status(400).json({ success: false, message: 'Invalid role.' });
    }
    const nextRole = parsed.data.role;

    if (isMongoConnected()) {
      const target = await User.findById(req.params.id);
      if (!target) return res.status(404).json({ success: false, message: 'User not found.' });
      const prevRole = target.role;
      target.role = nextRole;
      await target.save();
      const publicTarget = toPublicUser(target);
      req._auditLogged = true;
      await recordAudit({
        actor: req.user,
        action: 'ROLE_CHANGE',
        method: req.method,
        path: req.originalUrl,
        target: publicTarget,
        details: `Role changed from ${prevRole} to ${nextRole}`
      });
      return res.json({ success: true, user: publicTarget });
    }

    const store = getStore();
    const target = (store.users || []).find((u) => String(u.id) === String(req.params.id));
    if (!target) return res.status(404).json({ success: false, message: 'User not found.' });
    const prevRole = target.role || 'editor';
    target.role = nextRole;
    saveStore();
    const publicTarget = toPublicUser(target);
    await recordAudit({
      actor: req.user,
      action: 'ROLE_CHANGE',
      target: publicTarget,
      details: `Role changed from ${prevRole} to ${nextRole}`
    });
    res.json({ success: true, user: publicTarget });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Unable to update role.' });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    if (String(req.params.id) === String(req.user.id)) {
      return res.status(400).json({ success: false, message: 'You cannot delete the currently logged-in user.' });
    }

    let deletedUser = null;
    if (isMongoConnected()) {
      deletedUser = await User.findByIdAndDelete(req.params.id).lean();
    } else {
      const store = getStore();
      deletedUser = (store.users || []).find((u) => String(u.id) === String(req.params.id));
      store.users = (store.users || []).filter((u) => String(u.id) !== String(req.params.id));
      saveStore();
    }

    if (deletedUser) {
      const publicTarget = toPublicUser(deletedUser);
      req._auditLogged = true;
      await recordAudit({
        actor: req.user,
        action: 'USER_DELETE',
        method: req.method,
        path: req.originalUrl,
        target: publicTarget,
        details: `Deleted user ${publicTarget.email} (${publicTarget.userId})`
      });
    }

    res.json({ success: true, message: 'User removed successfully.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Unable to remove user.' });
  }
};

exports.getAuditLogs = async (req, res) => {
  try {
    const logs = isMongoConnected()
      ? await AuditLog.find({}).sort({ timestamp: -1 }).limit(100).lean()
      : (getStore().auditLogs || []).slice(0, 100);
    res.json({ success: true, count: logs.length, logs });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Unable to load audit logs.' });
  }
};
