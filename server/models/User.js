const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
    index: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
    index: true
  },
  password: {
    type: String,
    default: ''
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  role: {
    type: String,
    enum: ['admin', 'editor'],
    default: 'editor'
  },
  status: {
    type: String,
    enum: ['invited', 'active'],
    default: 'invited'
  },
  actionTokenHash: {
    type: String,
    default: null
  },
  actionTokenExpiresAt: {
    type: Date,
    default: null
  },
  actionTokenType: {
    type: String,
    enum: [null, 'invite', 'reset'],
    default: null
  }
}, { timestamps: true });

UserSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password') || !this.password) return next();
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (err) {
    next(err);
  }
});

UserSchema.methods.comparePassword = async function comparePassword(candidate) {
  if (!this.password) return false;
  return bcrypt.compare(String(candidate || ''), this.password);
};

module.exports = mongoose.model('User', UserSchema);
