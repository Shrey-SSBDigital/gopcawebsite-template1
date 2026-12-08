import React, { useState, useRef, useEffect } from 'react';
import { toast } from 'sonner';
import { Plus, Trash2, Upload, ShieldCheck, Edit } from 'lucide-react';
import { api } from '../../services/api';
import { readAndResizeImage } from '../../utils/imageUpload';
import { usePagination, TablePagination } from '../common/TablePagination';
import { LoadingSpinner } from '../common/LoadingSpinner';

const INITIAL_BOARD_FORM = {
  name: '',
  role: 'Member',
  address: '',
  contactNumber: '',
  email: '',
  photo: ''
};

export const GoverningBoardTab = () => {
  const [governingBoard, setGoverningBoard] = useState([]);
  const [loading, setLoading] = useState(true);
  const pagination = usePagination(governingBoard, 10, 'board');

  const loadBoard = async () => {
    setLoading(true);
    try {
      const res = await api.getGoverningBoard();
      if (Array.isArray(res?.governingBoard)) setGoverningBoard(res.governingBoard);
    } catch (err) {
      toast.error(err?.message || 'Failed to load Governing Board.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBoard();
  }, []);

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingMemberId, setEditingMemberId] = useState(null);
  const [newMember, setNewMember] = useState(INITIAL_BOARD_FORM);
  const [photoFileName, setPhotoFileName] = useState('');
  const photoInputRef = useRef(null);

  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readAndResizeImage(file);
      setNewMember((prev) => ({ ...prev, photo: dataUrl }));
      setPhotoFileName(file.name);
    } catch (err) {
      alert(err.message);
      e.target.value = '';
    }
  };

  const resetForm = () => {
    setShowAddModal(false);
    setEditingMemberId(null);
    setPhotoFileName('');
    if (photoInputRef.current) photoInputRef.current.value = '';
    setNewMember(INITIAL_BOARD_FORM);
  };

  const openEditModal = (member) => {
    setEditingMemberId(member.id);
    setNewMember({
      name: member.name || '',
      role: member.role || member.designation || 'Member',
      address: member.address || member.rawName || '',
      contactNumber: member.contactNumber || '',
      email: member.email || '',
      photo: member.photo || ''
    });
    setPhotoFileName('');
    if (photoInputRef.current) photoInputRef.current.value = '';
    setShowAddModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newMember.name || !newMember.role) return;
    const payload = {
      ...newMember,
      id: editingMemberId || `gb-${Date.now()}`,
      designation: newMember.role
    };
    try {
      if (editingMemberId) {
        await api.updateGoverningBoardMember(editingMemberId, payload);
        toast.success('Governing Board member updated.');
      } else {
        await api.addGoverningBoardMember(payload);
        toast.success(`"${payload.name}" added to Governing Board.`);
      }
      resetForm();
      await loadBoard();
    } catch (err) {
      toast.error(err?.message || 'Failed to save Governing Board member.');
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading Governing Board..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#18231C]">
            Governing Board Management
          </h2>
          <p className="text-xs text-[#6A786F]">
            Manage {governingBoard.length} statutory Governing Board members synced with MongoDB and published to the public About → Governing Board page.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white bg-[#1B3826] rounded-xl hover:bg-[#132A1C] transition-colors"
        >
          <Plus className="w-3.5 h-3.5 text-[#D4A373]" />
          <span>Add Board Member</span>
        </button>
      </div>

      <div className="bg-white rounded-3xl border border-[#D5CEBF] overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[760px]">
            <thead className="bg-[#FAF8F5] text-[#6A786F] text-[11px] uppercase tracking-wider border-b border-[#EDE7DC]">
              <tr>
                <th className="py-3 px-4">Photo</th>
                <th className="py-3 px-4">Name &amp; Address</th>
                <th className="py-3 px-4">Designation / Role</th>
                <th className="py-3 px-4">Contact Number</th>
                <th className="py-3 px-4 min-w-[240px]">Email</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDE7DC]">
              {pagination.paginatedItems.map((member, idx) => (
                <tr key={member.id || idx} className="hover:bg-[#FAF8F5]">
                  <td className="py-3 px-4">
                    <div className="w-20 h-24 sm:w-24 sm:h-28 aspect-[3/4] rounded-xl overflow-hidden bg-[#E7E0D2] border-2 border-[#D5CEBE] shadow-xs">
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
                        <ShieldCheck className="w-6 h-6" />
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-[#18231C]">{member.name}</div>
                    <div className="text-[11px] text-[#6F7D73] mt-0.5 max-w-sm">
                      {member.address || member.rawName || '—'}
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-block px-2.5 py-1 rounded text-[11px] font-semibold ${
                        member.role === 'Chairman'
                          ? 'bg-[#1B3826] text-white'
                          : member.role === 'Member Secretary'
                          ? 'bg-[#8C6D37] text-white'
                          : 'bg-[#EBF2ED] text-[#1B3826] border border-[#CCE0D3]'
                      }`}
                    >
                      {member.role || member.designation || 'Member'}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-[#526055]">{member.contactNumber || '—'}</td>
                  <td className="py-3.5 px-4 text-[#1B3826] min-w-[240px] whitespace-nowrap">{member.email || '—'}</td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="inline-flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => openEditModal(member)}
                        className="p-1.5 text-[#1B3826] hover:bg-[#EFECE4] rounded-lg"
                        title="Edit Board Member"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          if (confirm(`Remove Governing Board member "${member.name}" from database?`)) {
                            try {
                              await api.deleteGoverningBoardMember(member.id);
                              toast.success('Member removed from Governing Board.');
                              await loadBoard();
                            } catch (err) {
                              toast.error(err?.message || 'Failed to remove board member.');
                            }
                          }
                        }}
                        className="p-1.5 text-rose-700 hover:bg-rose-50 rounded-lg"
                        title="Delete Board Member"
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
          itemLabel="board members"
        />
      </div>

      {/* MODAL: ADD GOVERNING BOARD MEMBER */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 overflow-y-auto">
          <div className="bg-[#FAF8F5] rounded-3xl max-w-lg w-full border border-[#D5CEBF] shadow-2xl overflow-hidden my-auto">
            <div className="bg-[#1B3826] text-white px-5 py-4 flex items-center justify-between">
              <h3 className="font-serif text-lg font-bold">
                {editingMemberId ? 'Edit Governing Board Member' : 'Add Governing Board Member'}
              </h3>
              <button type="button" onClick={resetForm} className="p-1 text-white/80">✕</button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium mb-1">Member Name / Title *</label>
                  <input
                    type="text"
                    required
                    value={newMember.name}
                    onChange={(e) => setNewMember({ ...newMember, name: e.target.value })}
                    placeholder="e.g. Director of Agriculture"
                    className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">Role / Designation *</label>
                  <select
                    value={newMember.role}
                    onChange={(e) => setNewMember({ ...newMember, role: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs"
                  >
                    <option value="Chairman">Chairman</option>
                    <option value="Member Secretary">Member Secretary</option>
                    <option value="Member">Member</option>
                    <option value="Vice Chairman">Vice Chairman</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-medium mb-1">Department / Office Address</label>
                <input
                  type="text"
                  value={newMember.address}
                  onChange={(e) => setNewMember({ ...newMember, address: e.target.value })}
                  placeholder="e.g. Department of Agriculture, Krishi Bhavan, Gandhinagar"
                  className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium mb-1">Contact Number</label>
                  <input
                    type="text"
                    value={newMember.contactNumber}
                    onChange={(e) => setNewMember({ ...newMember, contactNumber: e.target.value })}
                    placeholder="e.g. 079-23256073"
                    className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">Email ID</label>
                  <input
                    type="email"
                    value={newMember.email}
                    onChange={(e) => setNewMember({ ...newMember, email: e.target.value })}
                    placeholder="member@gujarat.gov.in"
                    className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium mb-1.5">Profile Photo (Optional)</label>
                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  className="hidden"
                />
                <div className="flex items-center gap-3">
                  {newMember.photo ? (
                    <div className="w-16 h-20 rounded-xl overflow-hidden bg-[#E7E0D2] border border-[#D5CEBE] shrink-0">
                      <img
                        src={newMember.photo}
                        alt="Board Member Preview"
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                  ) : null}
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => photoInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#1B3826] bg-white border border-[#D5CEBF] rounded-xl hover:bg-[#EFECE4] transition-colors"
                    >
                      <Upload className="w-3.5 h-3.5 text-[#8C6D37]" />
                      <span>{newMember.photo ? 'Change Photo' : 'Upload Photo'}</span>
                    </button>
                    {newMember.photo && (
                      <button
                        type="button"
                        onClick={() => {
                          setNewMember({ ...newMember, photo: '' });
                          setPhotoFileName('');
                          if (photoInputRef.current) photoInputRef.current.value = '';
                        }}
                        className="px-3 py-2 text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-xl hover:bg-rose-100 transition-colors"
                      >
                        Remove
                      </button>
                    )}
                    {photoFileName && (
                      <span className="text-[11px] text-[#526055] truncate max-w-[200px]">
                        {photoFileName}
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
                  {editingMemberId ? 'Update Board Member' : 'Save Member to Database'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
