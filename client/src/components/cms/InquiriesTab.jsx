import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Trash2, Edit } from 'lucide-react';
import { api } from '../../services/api';
import { LoadingSpinner } from '../common/LoadingSpinner';

export const InquiriesTab = () => {
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadInquiries = async () => {
    setLoading(true);
    try {
      const res = await api.getInquiries();
      if (Array.isArray(res?.inquiries)) setInquiries(res.inquiries);
    } catch (err) {
      toast.error(err?.message || 'Failed to load inquiries.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInquiries();
  }, []);

  const [editingInquiry, setEditingInquiry] = useState(null);
  const [formState, setFormState] = useState({
    name: '',
    contact: '',
    email: '',
    address: '',
    message: '',
    status: 'Pending'
  });

  const openEditModal = (inq) => {
    setEditingInquiry(inq);
    setFormState({
      name: inq.name || '',
      contact: inq.contact || '',
      email: inq.email || '',
      address: inq.address || '',
      message: inq.message || '',
      status: inq.status || 'Pending'
    });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingInquiry || !formState.name.trim()) return;
    try {
      await api.updateInquiry(editingInquiry.id, formState);
      toast.success('Inquiry updated.');
      setEditingInquiry(null);
      await loadInquiries();
    } catch (err) {
      toast.error(err?.message || 'Failed to update inquiry.');
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading inquiries..." />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-bold text-[#18231C]">
          Citizen &amp; Farmer Grievances Desk
        </h2>
        <p className="text-xs text-[#6A786F]">
          Inquiries and support requests submitted through the online public portal.
        </p>
      </div>

      <div className="space-y-4">
        {inquiries.map((inq) => (
          <div
            key={inq.id}
            className="bg-white rounded-2xl border border-[#D5CEBF] p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div className="space-y-1.5">
              <div className="flex items-center gap-3">
                <span className="font-semibold text-sm text-[#18231C]">{inq.name}</span>
                <span className="text-xs text-[#718075]">📞 {inq.contact}</span>
                {inq.email && <span className="text-xs text-[#718075]">✉ {inq.email}</span>}
              </div>

              <div className="text-xs text-[#526055]">
                Location: {inq.address || 'Gujarat State'}
              </div>

              <p className="text-xs text-[#38463D] bg-[#FAF8F5] p-3 rounded-xl border border-[#EDE7DC] leading-relaxed">
                "{inq.message}"
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <select
                value={inq.status}
                onChange={async (e) => {
                  try {
                    await api.updateInquiry(inq.id, { status: e.target.value });
                    toast.success(`Inquiry status updated to "${e.target.value}".`);
                    loadInquiries();
                  } catch (err) {
                    toast.error(err?.message || 'Failed to update status.');
                  }
                }}
                className="px-3 py-1.5 bg-white border border-[#DFD8CC] rounded-xl text-xs font-semibold text-[#18231C]"
              >
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
              </select>

              <button
                type="button"
                onClick={() => openEditModal(inq)}
                className="p-2 text-[#1B3826] hover:bg-[#EFECE4] rounded-lg"
                title="Edit Inquiry"
              >
                <Edit className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={async () => {
                  try {
                    await api.deleteInquiry(inq.id);
                    toast.success('Inquiry deleted.');
                    loadInquiries();
                  } catch (err) {
                    toast.error(err?.message || 'Failed to delete inquiry.');
                  }
                }}
                className="p-2 text-rose-700 hover:bg-rose-50 rounded-lg"
                title="Delete Inquiry"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {editingInquiry && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 overflow-y-auto">
          <div className="bg-[#FAF8F5] rounded-3xl max-w-lg w-full border border-[#D5CEBF] shadow-2xl overflow-hidden my-auto">
            <div className="bg-[#1B3826] text-white px-5 py-4 flex items-center justify-between">
              <h3 className="font-serif text-lg font-bold">Edit Citizen / Farmer Inquiry</h3>
              <button type="button" onClick={() => setEditingInquiry(null)} className="p-1 text-white/80">✕</button>
            </div>

            <form onSubmit={handleSaveEdit} className="p-5 space-y-4 text-xs">
              <div>
                <label className="block font-medium mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={formState.name}
                  onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium mb-1">Contact Number</label>
                  <input
                    type="text"
                    value={formState.contact}
                    onChange={(e) => setFormState({ ...formState, contact: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">Email</label>
                  <input
                    type="email"
                    value={formState.email}
                    onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium mb-1">Location / Address</label>
                  <input
                    type="text"
                    value={formState.address}
                    onChange={(e) => setFormState({ ...formState, address: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">Status</label>
                  <select
                    value={formState.status}
                    onChange={(e) => setFormState({ ...formState, status: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs font-semibold"
                  >
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-medium mb-1">Message / Grievance</label>
                <textarea
                  rows={3}
                  value={formState.message}
                  onChange={(e) => setFormState({ ...formState, message: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-[#EDE7DC]">
                <button
                  type="button"
                  onClick={() => setEditingInquiry(null)}
                  className="px-4 py-2 text-xs font-medium text-[#505F55]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold uppercase text-white bg-[#1B3826] rounded-xl hover:bg-[#132A1C]"
                >
                  Update Inquiry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
