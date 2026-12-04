const mongoose = require('mongoose');

const AuditLogSchema = new mongoose.Schema({
  actorId: { type: String, default: 'system' },
  actorEmail: { type: String, default: '' },
  actorRole: { type: String, default: '' },
  action: {
    type: String,
    required: true,
    index: true
  },
  method: { type: String, default: '' },
  path: { type: String, default: '' },
  targetId: { type: String, default: '' },
  targetEmail: { type: String, default: '' },
  details: { type: String, default: '' },
  timestamp: { type: Date, default: Date.now, index: true }
});

module.exports = mongoose.model('AuditLog', AuditLogSchema);
