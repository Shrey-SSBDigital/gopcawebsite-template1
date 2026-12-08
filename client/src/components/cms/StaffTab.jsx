import React, { useState, useRef, useEffect } from 'react';
import { toast } from 'sonner';
import { Plus, Trash2, Upload, UserCheck, Edit } from 'lucide-react';
import { api } from '../../services/api';
import { readAndResizeImage } from '../../utils/imageUpload';
import { usePagination, TablePagination } from '../common/TablePagination';
import { LoadingSpinner } from '../common/LoadingSpinner';

const INITIAL_STAFF_FORM = {
  name: '',
  designation: 'INSPECTOR',
  headquarter: 'Ahmedabad (Head Office)',
  contactNumber: '',
  email: '',
  photo: ''
};

export const StaffTab = () => {
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const pagination = usePagination(staff, 10, 'staff');

  const loadStaff = async () => {
    setLoading(true);
    try {
      const res = await api.getStaff();
      if (Array.isArray(res?.staff)) setStaff(res.staff);
    } catch (err) {
      toast.error(err?.message || 'Failed to load staff directory.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStaff();
  }, []);

  const [showAddStaffModal, setShowAddStaffModal] = useState(false);
  const [editingStaffId, setEditingStaffId] = useState(null);
  const [newStaff, setNewStaff] = useState(INITIAL_STAFF_FORM);
  const [staffPhotoName, setStaffPhotoName] = useState('');
  const staffPhotoInputRef = useRef(null);

  const handleStaffPhotoChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readAndResizeImage(file);
      setNewStaff((prev) => ({ ...prev, photo: dataUrl }));
      setStaffPhotoName(file.name);
    } catch (err) {
      alert(err.message);
      e.target.value = '';
    }
  };

  const resetForm = () => {
    setShowAddStaffModal(false);
    setEditingStaffId(null);
    setStaffPhotoName('');
    if (staffPhotoInputRef.current) staffPhotoInputRef.current.value = '';
    setNewStaff(INITIAL_STAFF_FORM);
  };

  const openEditModal = (member) => {
    setEditingStaffId(member.id);
    setNewStaff({
      name: member.name || '',
      designation: member.designation || 'INSPECTOR',
      headquarter: member.headquarter || '',
      contactNumber: member.contactNumber || '',
      email: member.email || '',
      photo: member.photo || ''
    });
    setStaffPhotoName('');
    if (staffPhotoInputRef.current) staffPhotoInputRef.current.value = '';
    setShowAddStaffModal(true);
  };

  const handleAddStaff = async (e) => {
    e.preventDefault();
    if (!newStaff.name || !newStaff.designation) return;
    try {
      if (editingStaffId) {
        await api.updateStaff(editingStaffId, newStaff);
        toast.success('Staff profile updated.');
      } else {
        await api.addStaff({ ...newStaff, id: `st-${Date.now()}` });
        toast.success(`Officer "${newStaff.name}" added to directory.`);
      }
      resetForm();
      await loadStaff();
    } catch (err) {
      toast.error(err?.message || 'Failed to save staff member.');
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading staff directory..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#18231C]">
            Personnel &amp; Staff Directory Management
          </h2>
          <p className="text-xs text-[#6A786F]">
            Manage {staff.length} executive officers, quality managers, technical evaluators, and field inspectors stored in MongoDB.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddStaffModal(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white bg-[#1B3826] rounded-xl hover:bg-[#132A1C] transition-colors"
        >
          <Plus className="w-3.5 h-3.5 text-[#D4A373]" />
          <span>Add Personnel / Staff</span>
        </button>
      </div>

      <div className="bg-white rounded-3xl border border-[#D5CEBF] overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[760px]">
            <thead className="bg-[#FAF8F5] text-[#6A786F] text-[11px] uppercase tracking-wider border-b border-[#EDE7DC]">
              <tr>
                <th className="py-3 px-4">Photo</th>
                <th className="py-3 px-4">Name &amp; Headquarter</th>
                <th className="py-3 px-4">Designation</th>
                <th className="py-3 px-4">Contact Number</th>
                <th className="py-3 px-4 min-w-[240px]">Email</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDE7DC]">
              {pagination.paginatedItems.map((member, idx) => (
                <tr key={member.id || idx} className="hover:bg-[#FAF8F5]">
                  <td className="py-3 px-4">
                    <div className="w-20 h-24 sm:w-24 sm:h-28 aspect-[3/4] rounded-xl overflow-hidden bg-[#E8E2D5] border-2 border-[#D5CEBE] shadow-xs">
                      {member.photo ? (
                        <img
                          src={member.photo}
                          alt={member.name}
                          className="w-full h-full object-cover object-top"
                          onError={(e) => {
                            const tried = e.currentTarget.getAttribute('data-tried');
                            if (!tried && member.photo && member.photo.includes('%2c')) {
                              e.currentTarget.setAttribute('data-tried', '1');
                              e.currentTarget.src = decodeURIComponent(member.photo);
                            } else if (!tried && member.photo && member.photo.includes(',')) {
                              e.currentTarget.setAttribute('data-tried', '1');
                              e.currentTarget.src = encodeURI(member.photo);
                            } else {
                              e.currentTarget.style.display = 'none';
                              if (e.currentTarget.nextElementSibling) {
                                e.currentTarget.nextElementSibling.style.display = 'flex';
                              }
                            }
                          }}
                        />
                      ) : null}
                      <div
                        className="w-full h-full flex items-center justify-center text-[#8C6D37]"
                        style={{ display: member.photo ? 'none' : 'flex' }}
                      >
                        <UserCheck className="w-6 h-6" />
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-[#18231C]">{member.name}</div>
                    <div className="text-[11px] text-[#6F7D73]">HQ: {member.headquarter || 'Ahmedabad'}</div>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-[11px] text-[#1B3826] font-semibold">
                    {member.designation}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-[#526055]">{member.contactNumber || '—'}</td>
                  <td className="py-3.5 px-4 text-[#1B3826] min-w-[240px] whitespace-nowrap">{member.email || '—'}</td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="inline-flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => openEditModal(member)}
                        className="p-1.5 text-[#1B3826] hover:bg-[#EFECE4] rounded-lg"
                        title="Edit Staff Member"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          if (confirm(`Remove staff member "${member.name}" from database?`)) {
                            try {
                              await api.deleteStaff(member.id);
                              toast.success('Staff member removed.');
                              await loadStaff();
                            } catch (err) {
                              toast.error(err?.message || 'Failed to remove staff member.');
                            }
                          }
                        }}
                        className="p-1.5 text-rose-700 hover:bg-rose-50 rounded-lg"
                        title="Delete Staff Member"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <TablePagination
          currentPage={pagination.currentPage}
          totalPages={pagination.totalPages}
          totalItems={pagination.totalItems}
          startIndex={pagination.startIndex}
          endIndex={pagination.endIndex}
          pageSize={pagination.pageSize}
          onPageChange={pagination.setCurrentPage}
          onPageSizeChange={pagination.setPageSize}
          itemLabel="staff members"
        />
      </div>

      {/* MODAL: ADD PERSONNEL / STAFF */}
      {showAddStaffModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 overflow-y-auto">
          <div className="bg-[#FAF8F5] rounded-3xl max-w-lg w-full border border-[#D5CEBF] shadow-2xl overflow-hidden my-auto">
            <div className="bg-[#1B3826] text-white px-5 py-4 flex items-center justify-between">
              <h3 className="font-serif text-lg font-bold">
                {editingStaffId ? 'Edit Personnel / Staff Member' : 'Add Personnel / Staff Member'}
              </h3>
              <button type="button" onClick={resetForm} className="p-1 text-white/80">✕</button>
            </div>

            <form onSubmit={handleAddStaff} className="p-5 space-y-4 text-xs">
              <div>
                <label className="block font-medium mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={newStaff.name}
                  onChange={(e) => setNewStaff({ ...newStaff, name: e.target.value })}
                  placeholder="e.g. Rajesh Patel"
                  className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium mb-1">Designation *</label>
                  <input
                    type="text"
                    required
                    value={newStaff.designation}
                    onChange={(e) => setNewStaff({ ...newStaff, designation: e.target.value })}
                    placeholder="e.g. INSPECTOR / EVALUATOR"
                    className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">Headquarter</label>
                  <input
                    type="text"
                    value={newStaff.headquarter}
                    onChange={(e) => setNewStaff({ ...newStaff, headquarter: e.target.value })}
                    placeholder="Ahmedabad (Head Office)"
                    className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium mb-1">Contact Number</label>
                  <input
                    type="text"
                    value={newStaff.contactNumber}
                    onChange={(e) => setNewStaff({ ...newStaff, contactNumber: e.target.value })}
                    placeholder="10-digit phone"
                    className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">Email ID</label>
                  <input
                    type="email"
                    value={newStaff.email}
                    onChange={(e) => setNewStaff({ ...newStaff, email: e.target.value })}
                    placeholder="officer@gopca.org"
                    className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium mb-1.5">Profile Photo (Optional)</label>
                <input
                  ref={staffPhotoInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleStaffPhotoChange}
                  className="hidden"
                />
                <div className="flex items-center gap-3">
                  {newStaff.photo ? (
                    <div className="w-16 h-20 rounded-xl overflow-hidden bg-[#E8E2D5] border border-[#D5CEBE] shrink-0">
                      <img
                        src={newStaff.photo}
                        alt="Staff Preview"
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                  ) : null}
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => staffPhotoInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#1B3826] bg-white border border-[#D5CEBF] rounded-xl hover:bg-[#EFECE4] transition-colors"
                    >
                      <Upload className="w-3.5 h-3.5 text-[#8C6D37]" />
                      <span>{newStaff.photo ? 'Change Photo' : 'Upload Photo'}</span>
                    </button>
                    {newStaff.photo && (
                      <button
                        type="button"
                        onClick={() => {
                          setNewStaff({ ...newStaff, photo: '' });
                          setStaffPhotoName('');
                          if (staffPhotoInputRef.current) staffPhotoInputRef.current.value = '';
                        }}
                        className="px-3 py-2 text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-xl hover:bg-rose-100 transition-colors"
                      >
                        Remove
                      </button>
                    )}
                    {staffPhotoName && (
                      <span className="text-[11px] text-[#526055] truncate max-w-[200px]">
                        {staffPhotoName}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-[#EDE7DC]">
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-2 text-xs font-medium text-[#505F55]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold uppercase text-white bg-[#1B3826] rounded-xl hover:bg-[#132A1C]"
                >
                  {editingStaffId ? 'Update Staff Member' : 'Save Staff to Database'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
