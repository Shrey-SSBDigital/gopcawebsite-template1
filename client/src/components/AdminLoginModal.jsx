import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import {
  ShieldCheck,
  X,
  Lock,
  User,
  Mail,
  ArrowRight,
  AlertCircle,
  UserCheck,
  Eye,
  EyeOff,
  CheckCircle2
} from 'lucide-react';

export const AdminLoginModal = ({ isOpen, onClose, onSuccess }) => {
  const { loginAdmin } = useAuth();
  const [mode, setMode] = useState('login'); // 'login' | 'forgot'
  const [userId, setUserId] = useState('admin');
  const [password, setPassword] = useState('Gopca@Admin1860');
  const [showPassword, setShowPassword] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotMessage, setForgotMessage] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setMode('login');
      setUserId('admin');
      setPassword('Gopca@Admin1860');
      setShowPassword(false);
      setForgotEmail('');
      setForgotMessage(null);
      setError(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (!userId.trim() || !password) {
      setError('Please enter both User ID / Email and Password.');
      return;
    }
    setLoading(true);
    setError(null);

    const result = await loginAdmin(userId.trim(), password);
    setLoading(false);

    if (result && result.success) {
      setPassword('');
      onSuccess();
    } else {
      setError(result?.message || 'Invalid credentials.');
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    if (!forgotEmail.trim()) return;
    setLoading(true);
    setError(null);
    setForgotMessage(null);
    try {
      const res = await api.forgotPassword(forgotEmail.trim());
      setForgotMessage(res?.message || 'If that account exists, we sent a link');
    } catch (err) {
      setForgotMessage('If that account exists, we sent a link');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-150">
      <div className="bg-[#FAF8F5] rounded-3xl max-w-md w-full border border-[#D5CEBF] shadow-2xl overflow-hidden my-auto">
        <div className="bg-[#1B3826] text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#D4A373]" />
            <h3 className="font-serif text-base sm:text-lg font-bold">
              {mode === 'forgot' ? 'Reset CMS Password' : 'GOPCA Directorate Officer Login'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 hover:bg-white/10 rounded-md text-white/80 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {mode === 'login' ? (
          <form onSubmit={handleLoginSubmit} className="p-5 sm:p-6 space-y-4 text-xs">
            <div>
              <label className="block font-medium text-[#445348] mb-1">
                User ID or Email *
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#8C6D37] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={userId}
                  onChange={(e) => {
                    setUserId(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="Enter User ID or Email"
                  autoComplete="username"
                  className="w-full pl-9 pr-3 py-2.5 bg-white border border-[#DFD8CC] rounded-xl text-xs text-[#18231C] focus:outline-none focus:border-[#1B3826]"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block font-medium text-[#445348]">
                  Password *
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setMode('forgot');
                    setError(null);
                    setForgotMessage(null);
                  }}
                  className="text-[11px] font-semibold text-[#1B3826] hover:underline"
                >
                  Forgot Password?
                </button>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#8C6D37] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="Enter your Password"
                  autoComplete="current-password"
                  className="w-full pl-9 pr-10 py-2.5 bg-white border border-[#DFD8CC] rounded-xl text-xs text-[#18231C] focus:outline-none focus:border-[#1B3826]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#6A786F] hover:text-[#18231C]"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 p-2.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                <span>{error}</span>
              </div>
            )}

            <div className="p-3 bg-[#EBF2ED] rounded-xl border border-[#CCE0D3] text-[11px] text-[#2A4333] leading-relaxed flex items-start gap-2">
              <UserCheck className="w-4 h-4 text-[#1B3826] shrink-0 mt-0.5" />
              <div>
                <strong>Audit Notice:</strong> Invite-only CMS authenticated with bcrypt-encrypted credentials and JWT session token.
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-medium text-[#505F55] hover:text-[#18231C] transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white bg-[#1B3826] rounded-xl hover:bg-[#132A1C] transition-colors shadow-xs disabled:opacity-60"
              >
                <span>{loading ? 'Authenticating...' : 'Access CMS Workspace'}</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#D4A373]" />
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleForgotSubmit} className="p-5 sm:p-6 space-y-4 text-xs">
            <p className="text-[#526055] leading-relaxed">
              Enter your registered email address and we will send you a password reset link.
            </p>

            <div>
              <label className="block font-medium text-[#445348] mb-1">
                Email Address *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#8C6D37] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  placeholder="officer@gopca.org"
                  className="w-full pl-9 pr-3 py-2.5 bg-white border border-[#DFD8CC] rounded-xl text-xs text-[#18231C] focus:outline-none focus:border-[#1B3826]"
                />
              </div>
            </div>

            {forgotMessage && (
              <div className="flex items-center gap-2 p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                <span>{forgotMessage}</span>
              </div>
            )}

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => setMode('login')}
                className="px-3 py-2 text-xs font-medium text-[#1B3826] hover:underline"
              >
                ← Back to Login
              </button>
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white bg-[#1B3826] rounded-xl hover:bg-[#132A1C] transition-colors shadow-xs disabled:opacity-60"
              >
                <span>{loading ? 'Sending...' : 'Send Reset Link'}</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#D4A373]" />
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
