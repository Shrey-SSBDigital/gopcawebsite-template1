const mongoose = require('mongoose');

const AuditLogSchema = new mongoose.Schema({
  actorId: { type: String, default: 'system' },
  actorEmail: { type: String, default: '' },
  action: {
    type: String,
    enum: ['USER_CREATE', 'USER_DELETE', 'ROLE_CHANGE', 'PASSWORD_SET', 'PASSWORD_RESET_REQUEST'],
    required: true,
    index: true
  },
  targetId: { type: String, default: '' },
  targetEmail: { type: String, default: '' },
  details: { type: String, default: '' },
  timestamp: { type: Date, default: Date.now, index: true }
});

module.exports = mongoose.model('AuditLog', AuditLogSchema);
