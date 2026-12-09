import React, { useState, useRef, useMemo, useEffect } from 'react';
import {
  Plus,
  Trash2,
  Edit,
  Upload,
  Video as VideoIcon,
  Search,
  Play,
  X,
  Image as ImageIcon
} from 'lucide-react';
import { toast } from 'sonner';
import { api } from '../../services/api';
import { LoadingSpinner } from '../common/LoadingSpinner';
import { CmsConfirmDialog } from './CmsConfirmDialog';
import { formatFileSize } from '../../utils/fileDownload';

const VIDEO_CATEGORIES = ['Training', 'Inspection', 'Farmer Success', 'Standards', 'Other'];

const INITIAL_FORM = {
  title: '',
  category: '',
  duration: '',
  publishedDate: '',
  description: '',
  videoUrl: '',
  videoName: '',
  videoFile: null,
  thumbnailUrl: '',
  thumbnailName: '',
  thumbnailFile: null,
  fileSize: ''
};

export const VideosLibraryTab = ({ onDataChange }) => {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formState, setFormState] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [previewVideo, setPreviewVideo] = useState(null);

  const videoInputRef = useRef(null);
  const thumbInputRef = useRef(null);

  const loadVideos = async () => {
    setLoading(true);
    try {
      const res = await api.getVideos();
      setVideos(Array.isArray(res?.videos) ? res.videos : []);
    } catch (err) {
      toast.error(err?.message || 'Failed to load videos library');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadVideos();
  }, []);

  const filteredVideos = useMemo(() => {
    const q = searchTerm.toLowerCase().trim();
    return videos.filter((v) => {
      const matchesCat = selectedCategory === 'All' || v.category === selectedCategory;
      const matchesSearch =
        !q ||
        (v.title || '').toLowerCase().includes(q) ||
        (v.description || '').toLowerCase().includes(q) ||
        (v.category || '').toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [videos, selectedCategory, searchTerm]);

  const resetForm = () => {
    setShowModal(false);
    setEditingId(null);
    setFormState(INITIAL_FORM);
    if (videoInputRef.current) videoInputRef.current.value = '';
    if (thumbInputRef.current) thumbInputRef.current.value = '';
  };

  const openAddModal = () => {
    setEditingId(null);
    setFormState({
      ...INITIAL_FORM,
      publishedDate: new Date().toISOString().slice(0, 10)
    });
    if (videoInputRef.current) videoInputRef.current.value = '';
    if (thumbInputRef.current) thumbInputRef.current.value = '';
    setShowModal(true);
  };

  const openEditModal = (vid) => {
    setEditingId(vid.id || vid._id);
    setFormState({
      title: vid.title || '',
      category: vid.category || '',
      duration: vid.duration || '',
      publishedDate: vid.publishedDate || '',
      description: vid.description || '',
      videoUrl: vid.videoUrl || '',
      videoName: vid.videoUrl ? vid.videoUrl.split('/').pop() : '',
      videoFile: null,
      thumbnailUrl: vid.thumbnailUrl || '',
      thumbnailName: vid.thumbnailUrl ? vid.thumbnailUrl.split('/').pop() : '',
      thumbnailFile: null,
      fileSize: vid.fileSize || ''
    });
    if (videoInputRef.current) videoInputRef.current.value = '';
    if (thumbInputRef.current) thumbInputRef.current.value = '';
    setShowModal(true);
  };

  const handleVideoFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 100 * 1024 * 1024) {
      toast.error('Video file size must be under 100 MB.');
      e.target.value = '';
      return;
    }
    setFormState((prev) => ({
      ...prev,
      videoFile: file,
      videoName: file.name,
      fileSize: formatFileSize(file.size)
    }));
  };

  const handleThumbFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Thumbnail image must be under 5 MB.');
      e.target.value = '';
      return;
    }
    setFormState((prev) => ({
      ...prev,
      thumbnailFile: file,
      thumbnailName: file.name
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formState.title.trim()) {
      toast.error('Video title is required.');
      return;
    }
    if (!formState.videoFile && !formState.videoUrl.trim()) {
      toast.error('Please upload a video file or provide a static video path.');
      return;
    }

    const payload = new FormData();
    payload.append('title', formState.title.trim());
    payload.append('category', formState.category.trim());
    payload.append('duration', formState.duration.trim());
    payload.append('publishedDate', formState.publishedDate.trim());
    payload.append('description', formState.description.trim());
    payload.append('fileSize', formState.fileSize.trim());

    if (formState.videoFile) {
      payload.append('video', formState.videoFile);
    } else {
      payload.append('videoUrl', formState.videoUrl.trim());
    }

    if (formState.thumbnailFile) {
      payload.append('thumbnail', formState.thumbnailFile);
    } else {
      payload.append('thumbnailUrl', formState.thumbnailUrl.trim());
    }

    setSaving(true);
    try {
      if (editingId) {
        const res = await api.updateVideo(editingId, payload);
        if (res?.video) {
          setVideos((prev) =>
            prev.map((v) => ((v.id || v._id) === editingId ? res.video : v))
          );
        }
        toast.success('Video updated in backend and database.');
      } else {
        const res = await api.addVideo(payload);
        if (res?.video) {
          setVideos((prev) => [res.video, ...prev]);
        }
        toast.success('Video uploaded to /videos and saved in database.');
        onDataChange?.();
      }
      resetForm();
    } catch (err) {
      toast.error(err?.message || 'Failed to save video.');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const id = deleteTarget.id || deleteTarget._id;
    setDeleteTarget(null);
    try {
      await api.deleteVideo(id);
      setVideos((prev) => prev.filter((v) => (v.id || v._id) !== id));
      toast.success('Video deleted from server and database.');
      onDataChange?.();
    } catch (err) {
      toast.error(err?.message || 'Failed to delete video.');
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading videos library..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#18231C]">Videos Library</h2>
          <p className="text-xs text-[#6A786F]">
            Upload and manage videos stored in the backend <span className="font-mono">/videos</span> folder and MongoDB. Published videos appear live on the Video Documentaries page.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-white bg-[#1B3826] rounded-xl hover:bg-[#132A1C] transition-colors shadow-xs shrink-0"
        >
          <Plus className="w-4 h-4 text-[#D4A373]" />
          <span>Add Video</span>
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-[#D5CEBF]">
        <div className="flex flex-wrap items-center gap-1.5">
          {['All', ...VIDEO_CATEGORIES].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${
                selectedCategory === cat
                  ? 'bg-[#1B3826] text-white'
                  : 'bg-[#FAF8F5] text-[#4A574E] border border-[#DFD8CC] hover:bg-[#EFE9DC]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative min-w-[220px]">
          <Search className="w-3.5 h-3.5 text-[#8C6D37] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search videos..."
            className="w-full pl-8 pr-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs text-[#18231C] focus:outline-none focus:border-[#1B3826]"
          />
        </div>
      </div>

      {/* Video Cards Grid */}
      {filteredVideos.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#D5CEBF] p-12 text-center space-y-2">
          <VideoIcon className="w-8 h-8 text-[#8C6D37] mx-auto opacity-70" />
          <div className="font-serif text-lg font-bold text-[#18231C]">No videos uploaded yet</div>
          <p className="text-xs text-[#6A786F]">
            Click <strong>Add Video</strong> to upload a video file into <span className="font-mono">/videos</span> and publish it.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredVideos.map((vid) => {
            const vidId = vid.id || vid._id;
            return (
              <div
                key={vidId}
                className="bg-white rounded-2xl border border-[#D5CEBF] overflow-hidden shadow-xs flex flex-col justify-between"
              >
                <div>
                  <div
                    onClick={() => setPreviewVideo(vid)}
                    className="relative aspect-video bg-[#1B3826] cursor-pointer group overflow-hidden"
                  >
                    {vid.thumbnailUrl ? (
                      <img
                        src={vid.thumbnailUrl}
                        alt={vid.title}
                        className="w-full h-full object-cover opacity-85 group-hover:opacity-100 transition-opacity"
                      />
                    ) : (
                      <video
                        src={vid.videoUrl}
                        preload="metadata"
                        muted
                        className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity pointer-events-none"
                      />
                    )}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-11 h-11 rounded-full bg-white/90 text-[#1B3826] flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                        <Play className="w-4 h-4 ml-0.5 fill-[#1B3826]" />
                      </div>
                    </div>
                    {vid.duration && (
                      <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-black/75 text-white text-[10px] font-mono">
                        {vid.duration}
                      </span>
                    )}
                  </div>

                  <div className="p-4 space-y-1.5">
                    {vid.category && (
                      <div className="text-[10px] uppercase tracking-wider font-semibold text-[#8C6D37]">
                        {vid.category}
                      </div>
                    )}
                    <h3 className="font-serif text-lg font-bold text-[#18231C] leading-snug">
                      {vid.title}
                    </h3>
                    {vid.description && (
                      <p className="text-xs text-[#526055] line-clamp-2 leading-relaxed">
                        {vid.description}
                      </p>
                    )}
                    <div className="text-[10px] font-mono text-[#718075] truncate pt-1" title={vid.videoUrl}>
                      Path: {vid.videoUrl} {vid.fileSize ? `· ${vid.fileSize}` : ''}
                    </div>
                  </div>
                </div>

                <div className="px-4 py-3 border-t border-[#EDE7DC] bg-[#FAF8F5] flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono text-[#6A786F]">
                    {vid.publishedDate || (vid.createdAt ? vid.createdAt.slice(0, 10) : '')}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEditModal(vid)}
                      className="p-1.5 rounded-lg bg-white border border-[#DFD8CC] text-[#1B3826] hover:bg-[#EFE9DC]"
                      title="Edit Video"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(vid)}
                      className="p-1.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 hover:bg-rose-100"
                      title="Delete Video"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Video Modal */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={resetForm}
        >
          <div
            className="w-full max-w-xl bg-white rounded-3xl border border-[#D5CEBF] shadow-2xl p-6 space-y-4 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#EDE7DC] pb-3">
              <h3 className="font-serif text-xl font-bold text-[#18231C]">
                {editingId ? 'Edit Video' : 'Add Video to Library'}
              </h3>
              <button
                type="button"
                onClick={resetForm}
                className="p-1.5 rounded-lg hover:bg-[#FAF8F5] text-[#6A786F]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-[11px] font-semibold text-[#526055] block mb-1">
                  Video Title *
                </label>
                <input
                  type="text"
                  required
                  value={formState.title}
                  onChange={(e) => setFormState((prev) => ({ ...prev, title: e.target.value }))}
                  placeholder="Enter video title"
                  className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-[#526055] block mb-1">Category</label>
                  <select
                    value={formState.category}
                    onChange={(e) => setFormState((prev) => ({ ...prev, category: e.target.value }))}
                    className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs"
                  >
                    <option value="">Select Category</option>
                    {VIDEO_CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-[#526055] block mb-1">Duration</label>
                  <input
                    type="text"
                    value={formState.duration}
                    onChange={(e) => setFormState((prev) => ({ ...prev, duration: e.target.value }))}
                    placeholder="e.g. 05:30"
                    className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-[#526055] block mb-1">Published Date</label>
                  <input
                    type="date"
                    value={formState.publishedDate}
                    onChange={(e) => setFormState((prev) => ({ ...prev, publishedDate: e.target.value }))}
                    className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-[#526055] block mb-1">Description</label>
                <textarea
                  rows={3}
                  value={formState.description}
                  onChange={(e) => setFormState((prev) => ({ ...prev, description: e.target.value }))}
                  placeholder="Brief video description..."
                  className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs resize-y"
                />
              </div>

              {/* Video File Upload / Static Path */}
              <div className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#DFD8CC] space-y-2">
                <label className="text-[11px] font-semibold text-[#18231C] block">
                  Video File (saved to backend /videos) *
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#EBF2ED] text-[#1B3826] rounded-xl text-xs font-semibold cursor-pointer hover:bg-[#DCE8E0]">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{formState.videoFile ? 'Change Video File' : 'Upload Video'}</span>
                    <input
                      ref={videoInputRef}
                      type="file"
                      accept="video/*"
                      className="hidden"
                      onChange={handleVideoFileChange}
                    />
                  </label>
                  {formState.videoName && (
                    <span className="text-[11px] font-mono text-[#1B3826] truncate max-w-[260px]">
                      {formState.videoName} {formState.fileSize ? `(${formState.fileSize})` : ''}
                    </span>
                  )}
                </div>
                <input
                  type="text"
                  value={formState.videoUrl}
                  onChange={(e) => setFormState((prev) => ({ ...prev, videoUrl: e.target.value }))}
                  placeholder="/videos/filename.mp4 (auto-filled when uploaded)"
                  className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs font-mono"
                />
              </div>

              {/* Optional Thumbnail Upload */}
              <div className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#DFD8CC] space-y-2">
                <label className="text-[11px] font-semibold text-[#18231C] block">
                  Thumbnail Image (Optional)
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 px-3 py-2 bg-white border border-[#DFD8CC] text-[#1B3826] rounded-xl text-xs font-semibold cursor-pointer hover:bg-[#EFE9DC]">
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>Upload Thumbnail</span>
                    <input
                      ref={thumbInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleThumbFileChange}
                    />
                  </label>
                  {formState.thumbnailName && (
                    <span className="text-[11px] font-mono text-[#526055] truncate max-w-[260px]">
                      {formState.thumbnailName}
                    </span>
                  )}
                </div>
                <input
                  type="text"
                  value={formState.thumbnailUrl}
                  onChange={(e) => setFormState((prev) => ({ ...prev, thumbnailUrl: e.target.value }))}
                  placeholder="/videos/thumb.jpg or image URL"
                  className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs font-mono"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#EDE7DC]">
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-2 text-xs font-semibold text-[#526055] bg-[#FAF8F5] border border-[#D5CEBF] rounded-xl hover:bg-[#EDE7DC]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#1B3826] rounded-xl hover:bg-[#132A1C] disabled:opacity-50"
                >
                  {saving ? 'Saving...' : editingId ? 'Update Video' : 'Upload & Save Video'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Playback Preview Modal */}
      {previewVideo && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setPreviewVideo(null)}
        >
          <div
            className="w-full max-w-3xl bg-white rounded-3xl border border-[#D5CEBF] overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#EDE7DC]">
              <h3 className="font-serif text-lg font-bold text-[#18231C] truncate">
                {previewVideo.title}
              </h3>
              <button
                type="button"
                onClick={() => setPreviewVideo(null)}
                className="p-1.5 rounded-lg hover:bg-[#FAF8F5]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="bg-black aspect-video">
              <video
                src={previewVideo.videoUrl}
                poster={previewVideo.thumbnailUrl || undefined}
                controls
                autoPlay
                className="w-full h-full"
              />
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <CmsConfirmDialog
        isOpen={Boolean(deleteTarget)}
        icon={Trash2}
        tone="danger"
        title={deleteTarget ? `Delete "${deleteTarget.title}"?` : ''}
        description="This will permanently remove the video file from the server and delete its record from MongoDB."
        confirmLabel="Yes, Delete Video"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
};
