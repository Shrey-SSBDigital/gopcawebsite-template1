const jwt = require('jsonwebtoken');
const { recordAudit } = require('../utils/security');

const getJwtSecret = () => process.env.JWT_SECRET || 'gopca-npop-1860-jwt-secret-change-in-prod';

const extractToken = (req) => {
  const authHeader = req.headers.authorization || '';
  if (authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return null;
};

function buildActivityAction(method, urlPath) {
  const cleanPath = String(urlPath || '').split('?')[0].replace(/^\/api\/?/, '');
  const parts = cleanPath.split('/').filter(Boolean);
  const resource = (parts[0] || 'CMS').toUpperCase().replace(/-/g, '_');

  if (parts.includes('bulk')) return `${resource}_BULK_IMPORT`;
  if (method === 'POST') return `${resource}_CREATE`;
  if (method === 'PUT' || method === 'PATCH') return `${resource}_UPDATE`;
  if (method === 'DELETE') return `${resource}_DELETE`;
  return `${resource}_${method}`;
}

function summarizeBodyChanges(method, body, params, urlPath) {
  if (!body || typeof body !== 'object') {
    return `${method} ${urlPath}`;
  }

  // Bulk import summary
  const bulkList = body.operators || body.ics || body.records;
  if (Array.isArray(bulkList)) {
    return `Imported ${bulkList.length} records (mode: ${body.mode || 'replace'})`;
  }

  // Delete summary
  if (method === 'DELETE') {
    return `Deleted record ${params?.id || urlPath}`;
  }

  // Create or Update: list changed/submitted fields cleanly
  const ignoredKeys = new Set(['_id', '__v', 'createdAt', 'updatedAt', 'password', 'passwordHash']);
  const fieldPairs = Object.entries(body)
    .filter(([k]) => !ignoredKeys.has(k))
    .slice(0, 5)
    .map(([k, v]) => {
      if (typeof v === 'string') {
        if (v.startsWith('data:image/')) return `${k}=[image]`;
        return `${k}="${v.length > 35 ? `${v.slice(0, 32)}...` : v}"`;
      }
      if (Array.isArray(v)) return `${k}=[${v.length} items]`;
      if (v && typeof v === 'object') return `${k}=[object]`;
      return `${k}=${v}`;
    });

  const prefix = method === 'POST' ? 'Created' : 'Updated';
  return fieldPairs.length > 0 ? `${prefix}: ${fieldPairs.join(', ')}` : `${method} ${urlPath}`;
}

function attachAuditHook(req, res) {
  const method = String(req.method || '').toUpperCase();
  if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) return;

  const urlPath = req.originalUrl || req.url || '';
  if (urlPath.includes('/auth/login') || urlPath.includes('/auth/logout')) return;

  const bodyCopy = req.body && typeof req.body === 'object' ? { ...req.body } : undefined;
  const paramsCopy = req.params ? { ...req.params } : {};

  res.on('finish', () => {
    if (req._auditLogged) return;
    if (res.statusCode < 200 || res.statusCode >= 400) return;

    const action = buildActivityAction(method, urlPath);
    const targetName =
      bodyCopy?.name ||
      bodyCopy?.title ||
      bodyCopy?.producerName ||
      bodyCopy?.question ||
      bodyCopy?.registrationNumber ||
      bodyCopy?.email ||
      paramsCopy?.id ||
      '';

    recordAudit({
      actor: req.user,
      action,
      method,
      path: urlPath,
      target: { id: paramsCopy?.id || bodyCopy?.id || '', name: targetName },
      details: summarizeBodyChanges(method, bodyCopy, paramsCopy, urlPath)
    });
  });
}

const requireAuth = (req, res, next) => {
  const token = extractToken(req);
  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required. Please log in.'
    });
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret());
    req.user = decoded;
    attachAuditHook(req, res);
    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: 'Session expired or invalid token. Please log in again.'
    });
  }
};

const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Admin privileges required.'
    });
  }
  next();
};

module.exports = {
  requireAuth,
  requireAdmin,
  getJwtSecret
};
