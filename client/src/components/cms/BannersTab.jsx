import React, { useState, useRef, useEffect } from 'react';
import { toast } from 'sonner';
import { Plus, Trash2, Upload, Image as ImageIcon, Edit } from 'lucide-react';
import { api } from '../../services/api';
import { LoadingSpinner } from '../common/LoadingSpinner';
import { readAndResizeImage } from '../../utils/imageUpload';

const INITIAL_BANNER_FORM = {
  image: '',
  title: '',
  subtitle: '',
  tag: 'Field Visit'
};

export const BannersTab = () => {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadBanners = async () => {
    setLoading(true);
    try {
      const res = await api.getBanners();
      if (Array.isArray(res?.banners)) setBanners(res.banners);
    } catch (err) {
      toast.error(err?.message || 'Failed to load banners.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBanners();
  }, []);

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingBannerId, setEditingBannerId] = useState(null);
  const [newBanner, setNewBanner] = useState(INITIAL_BANNER_FORM);
  const [imageFileName, setImageFileName] = useState('');
  const imageInputRef = useRef(null);

  const handleImageChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readAndResizeImage(file, 1280);
      setNewBanner((prev) => ({ ...prev, image: dataUrl }));
      setImageFileName(file.name);
    } catch (err) {
      alert(err.message);
      e.target.value = '';
    }
  };

  const resetForm = () => {
    setShowAddModal(false);
    setEditingBannerId(null);
    setImageFileName('');
    if (imageInputRef.current) imageInputRef.current.value = '';
    setNewBanner(INITIAL_BANNER_FORM);
  };

  const openEditModal = (banner) => {
    setEditingBannerId(banner.id);
    setNewBanner({
      image: banner.image || '',
      title: banner.title || '',
      subtitle: banner.subtitle || '',
      tag: banner.tag || 'Field Visit'
    });
    setImageFileName('');
    if (imageInputRef.current) imageInputRef.current.value = '';
    setShowAddModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newBanner.image || !newBanner.title) {
      toast.error('Please upload a banner image and enter a title.');
      return;
    }
    try {
      if (editingBannerId) {
        await api.updateBanner(editingBannerId, newBanner);
        toast.success('Banner updated.');
      } else {
        await api.addBanner({ ...newBanner, id: `bn-${Date.now()}` });
        toast.success(`Banner "${newBanner.title}" published.`);
      }
      resetForm();
      await loadBanners();
    } catch (err) {
      toast.error(err?.message || 'Failed to save banner.');
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading home banners..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#18231C]">
            Home Page Carousel Banners
          </h2>
          <p className="text-xs text-[#6A786F]">
            Manage {banners.length} slides displayed in the Home Page Hero carousel synced with MongoDB.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white bg-[#1B3826] rounded-xl hover:bg-[#132A1C] transition-colors"
        >
          <Plus className="w-3.5 h-3.5 text-[#D4A373]" />
          <span>Add Home Banner</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {banners.map((banner, idx) => (
          <div
            key={banner.id || idx}
            className="bg-white rounded-3xl border border-[#D5CEBF] overflow-hidden shadow-xs flex flex-col justify-between"
          >
            <div>
              <div className="relative aspect-[16/10] bg-[#E8E2D5] overflow-hidden">
                {banner.image ? (
                  <img
                    src={banner.image}
                    alt={banner.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[#8C6D37]">
                    <ImageIcon className="w-8 h-8 opacity-40" />
                  </div>
                )}
                <div className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-black/60 text-white font-mono text-[11px]">
                  #{idx + 1}
                </div>
                {banner.tag && (
                  <div className="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-[#1B3826] text-white text-[10px] font-semibold">
                    {banner.tag}
                  </div>
                )}
              </div>

              <div className="p-4 space-y-1.5">
                <h3 className="font-serif text-base font-bold text-[#18231C] line-clamp-2">
                  {banner.title}
                </h3>
                <p className="text-xs text-[#526055] line-clamp-2">
                  {banner.subtitle || '—'}
                </p>
              </div>
            </div>

            <div className="px-4 py-3 border-t border-[#EDE7DC] flex items-center justify-between bg-[#FAF8F5]/60">
              <span className="font-mono text-[10px] text-[#718075] truncate max-w-[140px]">
                Slide {idx + 1} of {banners.length}
              </span>
              <div className="inline-flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => openEditModal(banner)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-[#1B3826] hover:bg-[#EFECE4] rounded-lg"
                  title="Edit Banner"
                >
                  <Edit className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    if (confirm(`Remove banner "${banner.title}" from Home Page?`)) {
                      try {
                        await api.deleteBanner(banner.id);
                        toast.success('Banner deleted.');
                        await loadBanners();
                      } catch (err) {
                        toast.error(err?.message || 'Failed to delete banner.');
                      }
                    }
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-rose-700 hover:bg-rose-50 rounded-lg"
                  title="Delete Banner"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* MODAL: ADD HOME BANNER */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 overflow-y-auto">
          <div className="bg-[#FAF8F5] rounded-3xl max-w-lg w-full border border-[#D5CEBF] shadow-2xl overflow-hidden my-auto">
            <div className="bg-[#1B3826] text-white px-5 py-4 flex items-center justify-between">
              <h3 className="font-serif text-lg font-bold">
                {editingBannerId ? 'Edit Home Page Banner Slide' : 'Add Home Page Banner Slide'}
              </h3>
              <button type="button" onClick={resetForm} className="p-1 text-white/80">✕</button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
              <div>
                <label className="block font-medium mb-1.5">Banner Photo *</label>
                <input
                  ref={imageInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
                <div className="space-y-2.5">
                  {newBanner.image && (
                    <div className="aspect-[16/10] w-full rounded-2xl overflow-hidden bg-[#E8E2D5] border border-[#D5CEBE]">
                      <img
                        src={newBanner.image}
                        alt="Banner Preview"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => imageInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#1B3826] bg-white border border-[#D5CEBF] rounded-xl hover:bg-[#EFECE4] transition-colors"
                    >
                      <Upload className="w-3.5 h-3.5 text-[#8C6D37]" />
                      <span>{newBanner.image ? 'Change Image' : 'Upload Banner Image'}</span>
                    </button>
                    {newBanner.image && (
                      <button
                        type="button"
                        onClick={() => {
                          setNewBanner({ ...newBanner, image: '' });
                          setImageFileName('');
                          if (imageInputRef.current) imageInputRef.current.value = '';
                        }}
                        className="px-3 py-2 text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-xl hover:bg-rose-100"
                      >
                        Remove
                      </button>
                    )}
                    {imageFileName && (
                      <span className="text-[11px] text-[#526055] truncate max-w-[200px]">
                        {imageFileName}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block font-medium mb-1">Slide Title *</label>
                  <input
                    type="text"
                    required
                    value={newBanner.title}
                    onChange={(e) => setNewBanner({ ...newBanner, title: e.target.value })}
                    placeholder="e.g. APEDA Evaluation Committee On-Site Field Visit"
                    className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">Tag Badge</label>
                  <input
                    type="text"
                    value={newBanner.tag}
                    onChange={(e) => setNewBanner({ ...newBanner, tag: e.target.value })}
                    placeholder="e.g. APEDA Audit"
                    className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium mb-1">Subtitle / Caption</label>
                <input
                  type="text"
                  value={newBanner.subtitle}
                  onChange={(e) => setNewBanner({ ...newBanner, subtitle: e.target.value })}
                  placeholder="e.g. Rigorous peer inspection of GOPCA certified organic agricultural plots"
                  className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs"
                />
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
                  {editingBannerId ? 'Update Banner' : 'Save Banner to Database'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
