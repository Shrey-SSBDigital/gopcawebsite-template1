const { getStore } = require('../db');

exports.getOfficers = (req, res) => {
  const store = getStore();
  const officers = store.officers || [];
  const safeOfficers = officers.map((o) => ({
    id: o.id,
    username: o.username,
    name: o.name,
    role: o.role,
    email: o.email,
    badge: o.badge,
    division: o.division
  }));
  res.json({ success: true, officers: safeOfficers });
};

exports.login = (req, res) => {
  const { officerId, pin } = req.body;
  const store = getStore();
  const officers = store.officers || [];

  const officer = officers.find((o) => o.id === officerId || o.username === officerId);
  if (!officer) {
    return res.status(404).json({ success: false, message: 'Officer record not found in GOPCA roster.' });
  }

  // Official PIN is 1860 (from Societies Registration Act 1860) or custom per officer
  const validPin = officer.pin || '1860';
  if (String(pin).trim() !== String(validPin).trim()) {
    return res.status(401).json({ success: false, message: 'Invalid 4-digit Officer PIN.' });
  }

  res.json({
    success: true,
    message: 'Authentication successful. Officer session initiated.',
    officer: {
      id: officer.id,
      username: officer.username,
      name: officer.name,
      role: officer.role,
      email: officer.email,
      badge: officer.badge,
      division: officer.division
    },
    token: `gopca-jwt-${Date.now()}`
  });
};
