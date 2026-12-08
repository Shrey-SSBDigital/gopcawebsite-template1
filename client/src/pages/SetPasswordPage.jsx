import React, { useState } from 'react';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { Lock, ShieldCheck, CheckCircle2, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { api } from '../services/api';

export const SetPasswordPage = () => {
  const search = useSearch({ strict: false });
  const navigate = useNavigate();
  const token = search?.token || '';

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    if (!token) {
      setError('Invalid or missing password setup token.');
      return;
    }
    if (password.length < 12) {
      setError('Password must be at least 12 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await api.setPassword(token, password);
      setSuccess(true);
    } catch (err) {
      setError(err.message || 'Unable to set password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full border border-[#D5CEBF] shadow-xl overflow-hidden">
        <div className="bg-[#1B3826] text-white px-6 py-4 flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-[#D4A373]" />
          <h1 className="font-serif text-lg font-bold">GOPCA CMS — Set Password</h1>
        </div>

        <div className="p-6 text-xs">
          {success ? (
            <div className="space-y-4 text-center py-2">
              <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
              <h2 className="font-serif text-xl font-bold text-[#18231C]">Password Updated</h2>
              <p className="text-[#526055]">
                Your password has been set securely. You can now log in to the CMS workspace.
              </p>
              <button
                type="button"
                onClick={() => navigate({ to: '/cms/overview' })}
                className="w-full py-2.5 text-xs font-semibold uppercase tracking-wider text-white bg-[#1B3826] rounded-xl hover:bg-[#132A1C]"
              >
                Go to CMS Login
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <p className="text-[#526055] leading-relaxed">
                Choose a strong password (minimum <strong>12 characters</strong>, not found in known data breaches).
              </p>

              <div>
                <label className="block font-medium text-[#445348] mb-1">New Password *</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#8C6D37] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={12}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 12 characters"
                    className="w-full pl-9 pr-10 py-2.5 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#6A786F]"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block font-medium text-[#445348] mb-1">Confirm Password *</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#8C6D37] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={12}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full pl-9 pr-3 py-2.5 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs"
                  />
                </div>
              </div>

              {error && (
                <div className="flex items-center gap-2 p-2.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-800">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 text-xs font-semibold uppercase tracking-wider text-white bg-[#1B3826] rounded-xl hover:bg-[#132A1C] disabled:opacity-60"
              >
                {loading ? 'Saving...' : 'Set Password'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
