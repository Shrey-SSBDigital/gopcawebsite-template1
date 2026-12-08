import React, { useState, useEffect } from 'react';
import { UserPlus, Trash2, CheckCircle2, AlertCircle, Copy, RefreshCw } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';

export const UsersTab = () => {
  const { currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [formState, setFormState] = useState({
    name: '',
    email: '',
    userId: '',
    role: 'editor'
  });
  const [statusMsg, setStatusMsg] = useState(null);
  const [previewLink, setPreviewLink] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const res = await api.getUsers();
      if (Array.isArray(res?.officers)) setUsers(res.officers);
    } catch (err) {
      setStatusMsg({ type: 'error', message: err.message || 'Failed to load users.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleInvite = async (e) => {
    e.preventDefault();
    setStatusMsg(null);
    setPreviewLink('');
    setSubmitting(true);
    try {
      const payload = {
        name: formState.name.trim(),
        email: formState.email.trim(),
        role: formState.role,
        ...(formState.userId.trim() ? { userId: formState.userId.trim() } : {})
      };
      const res = await api.createUser(payload);
      if (res?.user) {
        setUsers((prev) => [...prev, res.user]);
      }
      if (res?.previewLink) {
        setPreviewLink(res.previewLink);
      }
      setStatusMsg({
        type: 'success',
        message: res?.message || `Invitation sent to ${payload.email}.`
      });
      setFormState({ name: '', email: '', userId: '', role: 'editor' });
      setShowInviteModal(false);
    } catch (err) {
      setStatusMsg({ type: 'error', message: err.message || 'Failed to invite user.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleRoleChange = async (user, nextRole) => {
    setStatusMsg(null);
    try {
      const res = await api.changeUserRole(user.id, nextRole);
      if (res?.user) {
        setUsers((prev) => prev.map((u) => (u.id === user.id ? res.user : u)));
      }
      setStatusMsg({
        type: 'success',
        message: `Role updated to "${nextRole}" for ${user.name}.`
      });
    } catch (err) {
      setStatusMsg({ type: 'error', message: err.message || 'Failed to update role.' });
    }
  };

  const handleDelete = async (user) => {
    if (!confirm(`Delete CMS user "${user.name}" (${user.email})?`)) return;
    setStatusMsg(null);
    try {
      await api.deleteUser(user.id);
      setUsers((prev) => prev.filter((u) => u.id !== user.id));
      setStatusMsg({ type: 'success', message: `Removed user "${user.name}".` });
    } catch (err) {
      setStatusMsg({ type: 'error', message: err.message || 'Failed to delete user.' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#18231C]">
            Invite-Only CMS Users
          </h2>
          <p className="text-xs text-[#6A786F]">
            Invite officers via email to set their own password, manage roles (Admin / Editor), or remove access.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={loadUsers}
            className="p-2.5 bg-white border border-[#D5CEBF] rounded-xl text-[#1B3826] hover:bg-[#FAF8F5]"
            title="Refresh Users"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            type="button"
            onClick={() => {
              setStatusMsg(null);
              setShowInviteModal(true);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white bg-[#1B3826] rounded-xl hover:bg-[#132A1C] transition-colors"
          >
            <UserPlus className="w-3.5 h-3.5 text-[#D4A373]" />
            <span>Invite User</span>
          </button>
        </div>
      </div>

      {statusMsg && (
        <div
          className={`p-3.5 rounded-2xl border text-xs flex items-center gap-2 ${
            statusMsg.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-rose-50 border-rose-200 text-rose-900'
          }`}
        >
          {statusMsg.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
          )}
          <span>{statusMsg.message}</span>
        </div>
      )}

      {previewLink && (
        <div className="p-4 bg-[#EBF2ED] border border-[#CDE0D3] rounded-2xl text-xs text-[#1B3826] space-y-1.5">
          <div className="font-semibold">Password Setup Link (SMTP not configured — dev preview):</div>
          <div className="flex items-center justify-between gap-2 bg-white px-3 py-2 rounded-xl border border-[#DFD8CC]">
            <code className="text-[11px] break-all">{previewLink}</code>
            <button
              type="button"
              onClick={() => navigator.clipboard?.writeText(previewLink)}
              className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#1B3826] text-white rounded-lg text-[11px] shrink-0"
            >
              <Copy className="w-3 h-3" />
              <span>Copy</span>
            </button>
          </div>
        </div>
      )}

      <div className="bg-white rounded-3xl border border-[#D5CEBF] overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[660px]">
            <thead className="bg-[#FAF8F5] text-[#6A786F] text-[11px] uppercase tracking-wider border-b border-[#EDE7DC]">
              <tr>
                <th className="py-3 px-4">Name &amp; User ID</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDE7DC]">
              {users.map((u) => {
                const isSelf = String(u.id) === String(currentUser?.id);
                return (
                  <tr key={u.id} className="hover:bg-[#FAF8F5]">
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-[#18231C]">
                        {u.name} {isSelf && <span className="text-[10px] text-[#8C6D37]">(You)</span>}
                      </div>
                      <div className="font-mono text-[11px] text-[#6F7D73]">{u.userId}</div>
                    </td>
                    <td className="py-3.5 px-4 text-[#1B3826]">{u.email}</td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-md text-[11px] font-semibold border ${
                          u.status === 'invited'
                            ? 'bg-amber-50 text-amber-800 border-amber-200'
                            : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        }`}
                      >
                        {u.status === 'invited' ? 'Invited (Pending)' : 'Active'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <select
                        value={u.role || 'editor'}
                        disabled={isSelf}
                        onChange={(e) => handleRoleChange(u, e.target.value)}
                        className="px-2.5 py-1 bg-white border border-[#DFD8CC] rounded-lg text-xs font-semibold text-[#18231C] disabled:opacity-60"
                      >
                        <option value="editor">editor</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {!isSelf && (
                        <button
                          type="button"
                          onClick={() => handleDelete(u)}
                          className="p-1.5 text-rose-700 hover:bg-rose-50 rounded-lg"
                          title="Delete User"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
              {!loading && users.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-xs text-[#718075]">
                    No users found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showInviteModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 overflow-y-auto">
          <div className="bg-[#FAF8F5] rounded-3xl max-w-md w-full border border-[#D5CEBF] shadow-2xl overflow-hidden my-auto">
            <div className="bg-[#1B3826] text-white px-5 py-4 flex items-center justify-between">
              <h3 className="font-serif text-lg font-bold">Invite CMS User</h3>
              <button type="button" onClick={() => setShowInviteModal(false)} className="p-1 text-white/80">✕</button>
            </div>

            <form onSubmit={handleInvite} className="p-5 space-y-4 text-xs">
              <div>
                <label className="block font-medium mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={formState.name}
                  onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                  placeholder="e.g. Dr. Meera Desai"
                  className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs"
                />
              </div>

              <div>
                <label className="block font-medium mb-1">Email Address *</label>
                <input
                  type="email"
                  required
                  value={formState.email}
                  onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                  placeholder="officer@gopca.org"
                  className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium mb-1">User ID (Optional)</label>
                  <input
                    type="text"
                    value={formState.userId}
                    onChange={(e) => setFormState({ ...formState, userId: e.target.value })}
                    placeholder="Auto from email"
                    className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">Role *</label>
                  <select
                    value={formState.role}
                    onChange={(e) => setFormState({ ...formState, role: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs font-semibold"
                  >
                    <option value="editor">editor</option>
                    <option value="admin">admin</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-[#EDE7DC]">
                <button
                  type="button"
                  onClick={() => setShowInviteModal(false)}
                  className="px-4 py-2 text-xs font-medium text-[#505F55]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 text-xs font-semibold uppercase text-white bg-[#1B3826] rounded-xl hover:bg-[#132A1C] disabled:opacity-60"
                >
                  {submitting ? 'Sending Invite...' : 'Send Invite Link'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
