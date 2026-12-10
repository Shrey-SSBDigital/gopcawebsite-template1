import React, { useState, useRef, useMemo, useEffect } from 'react';
import { Plus, Trash2, Edit, Upload, Download, Search, FileCheck } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '../../services/api';
import { LoadingSpinner } from '../common/LoadingSpinner';
import { StyledSelect } from '../common/StyledSelect';
import { readFileAsDataUrl, formatFileSize, triggerDocumentDownload } from '../../utils/fileDownload';

const DOCUMENT_CATEGORIES = ['Application Form', 'Guideline & Standard', 'Other'];

const INITIAL_FORM = {
  title: '',
  subtitle: '',
  category: '',
  filesize: '',
  fileUrl: '',
  fileName: '',
  file: null
};

export const DownloadsTab = () => {
  const [downloads, setDownloads] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadDownloads = async () => {
    setLoading(true);
    try {
      const res = await api.getDownloads();
      setDownloads(Array.isArray(res?.downloads) ? res.downloads : []);
    } catch (err) {
      toast.error(err.message || 'Failed to load downloads');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDownloads();
  }, []);

  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formState, setFormState] = useState(INITIAL_FORM);
  const [downloadingId, setDownloadingId] = useState(null);
  const fileInputRef = useRef(null);

  const filteredDownloads = useMemo(() => {
    const q = searchTerm.toLowerCase().trim();
    return downloads.filter((d) => {
      const matchesCat = selectedCategory === 'All' || d.category === selectedCategory;
      const matchesSearch =
        !q ||
        (d.title || '').toLowerCase().includes(q) ||
        (d.subtitle || '').toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [downloads, selectedCategory, searchTerm]);

  const resetForm = () => {
    setShowModal(false);
    setEditingId(null);
    setFormState(INITIAL_FORM);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const openAddModal = () => {
    setEditingId(null);
    setFormState(INITIAL_FORM);
    if (fileInputRef.current) fileInputRef.current.value = '';
    setShowModal(true);
  };

  const openEditModal = (item) => {
    setEditingId(item.id || item._id);
    setFormState({
      title: item.title || '',
      subtitle: item.subtitle || '',
      category: DOCUMENT_CATEGORIES.includes(item.category) ? item.category : '',
      filesize: item.filesize || '',
      fileUrl: item.fileUrl || '',
      fileName: item.fileUrl ? item.fileUrl.split('/').pop() : '',
      file: null
    });
    if (fileInputRef.current) fileInputRef.current.value = '';
    setShowModal(true);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 20 * 1024 * 1024) {
      alert('File size must be under 20 MB.');
      e.target.value = '';
      return;
    }
    setFormState((prev) => ({
      ...prev,
      file,
      fileName: file.name,
      filesize: formatFileSize(file.size)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formState.title.trim()) return;
    if (!formState.file && !formState.fileUrl.trim()) {
      alert('Please upload a document file.');
      return;
    }

    let payload;
    if (formState.file) {
      payload = new FormData();
      payload.append('title', formState.title.trim());
      payload.append('subtitle', formState.subtitle.trim());
      payload.append('category', formState.category);
      payload.append('filesize', formState.filesize.trim());
      payload.append('file', formState.file);
    } else {
      payload = {
        title: formState.title.trim(),
        subtitle: formState.subtitle.trim(),
        category: formState.category,
        filesize: formState.filesize.trim(),
        fileUrl: formState.fileUrl.trim()
      };
    }

    try {
      if (editingId) {
        await api.updateDownload(editingId, payload);
        toast.success('Document updated');
      } else {
        await api.addDownload(payload);
        toast.success('Document added');
      }
      resetForm();
      await loadDownloads();
    } catch (err) {
      toast.error(err.message || 'Failed to save document');
    }
  };

  const handleDownload = (item) => {
    const itemId = item.id || item._id;
    setDownloadingId(itemId);
    triggerDocumentDownload(item);
    setTimeout(() => setDownloadingId(null), 1500);
  };

  if (loading) {
    return <LoadingSpinner message="Loading documents..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#18231C]">
            Documents &amp; Downloads Management
          </h2>
          <p className="text-xs text-[#6A786F]">
            Upload and manage {downloads.length} official documents published to the /documents table.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white bg-[#1B3826] rounded-xl hover:bg-[#132A1C] transition-colors shrink-0"
        >
          <Plus className="w-3.5 h-3.5 text-[#D4A373]" />
          <span>Add Document</span>
        </button>
      </div>

      {/* Category Filter & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {['All', ...DOCUMENT_CATEGORIES].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-xl text-xs transition-colors ${
                selectedCategory === cat
                  ? 'bg-[#1B3826] text-white font-semibold shadow-xs'
                  : 'bg-white text-[#4A574D] border border-[#DFD8CC] hover:bg-[#F2EDE2]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-[#8C6D37] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search documents by title..."
            className="w-full pl-9 pr-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs"
          />
        </div>
      </div>

      {/* Documents Table */}
      <div className="bg-white rounded-3xl border border-[#D5CEBF] overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[680px]">
            <thead className="bg-[#FAF8F5] text-[#6A786F] text-[11px] uppercase tracking-wider border-b border-[#EDE7DC]">
              <tr>
                <th className="py-3 px-4 w-16">Sr. No</th>
                <th className="py-3 px-4">Title &amp; Subtitle</th>
                <th className="py-3 px-4 w-44">Category</th>
                <th className="py-3 px-4 w-28">File Size</th>
                <th className="py-3 px-4 text-right w-48">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDE7DC]">
              {filteredDownloads.map((item, idx) => {
                const itemId = item.id || item._id || idx;
                return (
                  <tr key={itemId} className="hover:bg-[#FAF8F5]">
                    <td className="py-3.5 px-4 font-mono text-[#8C6D37] font-semibold">
                      {idx + 1}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-[#18231C]">{item.title}</div>
                      {item.subtitle && (
                        <div className="text-[11px] text-[#526055] mt-0.5">{item.subtitle}</div>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      {item.category ? (
                        <span className="inline-block px-2.5 py-1 rounded-lg bg-[#EBF2ED] text-[#1B3826] text-[11px] font-medium">
                          {item.category}
                        </span>
                      ) : (
                        <span className="text-[#8A978E]">—</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[11px] text-[#526055]">
                      {item.filesize || '—'}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleDownload(item)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#1B3826] bg-[#FAF8F5] border border-[#DFD8CC] rounded-lg hover:bg-[#1B3826] hover:text-white transition-colors"
                          title="Download Document"
                        >
                          {downloadingId === itemId ? (
                            <>
                              <FileCheck className="w-3.5 h-3.5 text-emerald-600" />
                              <span>Done</span>
                            </>
                          ) : (
                            <>
                              <Download className="w-3.5 h-3.5" />
                              <span>Download</span>
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(item)}
                          className="p-1.5 text-[#1B3826] hover:bg-[#EFECE4] rounded-lg"
                          title="Edit Document"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            if (confirm(`Remove "${item.title}" from documents?`)) {
                              try {
                                await api.deleteDownload(item.id || item._id);
                                toast.success('Document removed');
                                await loadDownloads();
                              } catch (err) {
                                toast.error(err.message || 'Failed to remove document');
                              }
                            }
                          }}
                          className="p-1.5 text-rose-700 hover:bg-rose-50 rounded-lg"
                          title="Delete Document"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filteredDownloads.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-xs text-[#718075]">
                    No documents found. Click <strong>Add Document</strong> to upload one.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Document Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 overflow-y-auto">
          <div className="bg-[#FAF8F5] rounded-3xl max-w-lg w-full border border-[#D5CEBF] shadow-2xl overflow-hidden my-auto">
            <div className="bg-[#1B3826] text-white px-5 py-4 flex items-center justify-between">
              <h3 className="font-serif text-lg font-bold">
                {editingId ? 'Edit Document' : 'Upload Document'}
              </h3>
              <button type="button" onClick={resetForm} className="p-1 text-white/80">✕</button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
              <div>
                <label className="block font-medium mb-1">Title *</label>
                <input
                  type="text"
                  required
                  value={formState.title}
                  onChange={(e) => setFormState({ ...formState, title: e.target.value })}
                  placeholder="e.g. Individual Farmer Certification Application Form"
                  className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs"
                />
              </div>

              <div>
                <label className="block font-medium mb-1">Subtitle</label>
                <input
                  type="text"
                  value={formState.subtitle}
                  onChange={(e) => setFormState({ ...formState, subtitle: e.target.value })}
                  placeholder="e.g. Prescribed format for individual organic producers"
                  className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium mb-1">Category (Optional)</label>
                  <StyledSelect
                    value={formState.category}
                    onChange={(val) => setFormState({ ...formState, category: val })}
                    ariaLabel="Document Category"
                    variant="white"
                    placeholder="-- Optional / None --"
                    options={[
                      { value: '', label: '-- Optional / None --' },
                      ...DOCUMENT_CATEGORIES.map((cat) => ({ value: cat, label: cat }))
                    ]}
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">File Size</label>
                  <input
                    type="text"
                    value={formState.filesize}
                    onChange={(e) => setFormState({ ...formState, filesize: e.target.value })}
                    placeholder="Auto-filled on upload"
                    className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium mb-1.5">
                  Upload File {editingId ? '(Optional to replace)' : '*'}
                </label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.doc,.docx,.xls,.xlsx,.txt,.jpg,.jpeg,.png"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#1B3826] bg-white border border-[#D5CEBF] rounded-xl hover:bg-[#EFECE4] transition-colors"
                  >
                    <Upload className="w-3.5 h-3.5 text-[#8C6D37]" />
                    <span>{formState.file || formState.fileUrl ? 'Change File' : 'Upload File'}</span>
                  </button>
                  {formState.fileName && (
                    <span className="text-[11px] text-[#38463D] font-medium truncate max-w-[230px]">
                      {formState.fileName} ({formState.filesize})
                    </span>
                  )}
                  {!formState.fileName && formState.fileUrl && (
                    <span className="text-[11px] text-emerald-700 font-medium">
                      File attached
                    </span>
                  )}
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
                  {editingId ? 'Update Document' : 'Save Document'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
