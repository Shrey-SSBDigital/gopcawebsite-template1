import React, { useState, useRef } from 'react';
import { Plus, Trash2, Upload, FolderOpen, Image as ImageIcon } from 'lucide-react';
import { useCMS } from '../../context/CMSContext';
import { readAndResizeImage } from '../../utils/imageUpload';

const INITIAL_ALBUM_FORM = {
  title: '',
  category: 'Accreditation & Training',
  description: '',
  coverImage: ''
};

export const AlbumsTab = () => {
  const { albums, addAlbum, updateAlbum, deleteAlbum } = useCMS();

  const [showAddAlbumModal, setShowAddAlbumModal] = useState(false);
  const [newAlbum, setNewAlbum] = useState(INITIAL_ALBUM_FORM);
  const [coverFileName, setCoverFileName] = useState('');
  const coverInputRef = useRef(null);

  const [addPhotoTargetAlbum, setAddPhotoTargetAlbum] = useState(null);
  const [newPhoto, setNewPhoto] = useState({ src: '', caption: '' });
  const [photoFileName, setPhotoFileName] = useState('');
  const photoInputRef = useRef(null);

  const handleCoverChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readAndResizeImage(file, 1000);
      setNewAlbum((prev) => ({ ...prev, coverImage: dataUrl }));
      setCoverFileName(file.name);
    } catch (err) {
      alert(err.message);
      e.target.value = '';
    }
  };

  const handlePhotoFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readAndResizeImage(file, 1200);
      setNewPhoto((prev) => ({ ...prev, src: dataUrl }));
      setPhotoFileName(file.name);
    } catch (err) {
      alert(err.message);
      e.target.value = '';
    }
  };

  const handleCreateAlbum = (e) => {
    e.preventDefault();
    if (!newAlbum.title) return;
    addAlbum({
      ...newAlbum,
      photos: []
    });
    setShowAddAlbumModal(false);
    setNewAlbum(INITIAL_ALBUM_FORM);
    setCoverFileName('');
    if (coverInputRef.current) coverInputRef.current.value = '';
  };

  const handleAddPhotoToAlbum = (e) => {
    e.preventDefault();
    if (!addPhotoTargetAlbum || !newPhoto.src) {
      alert('Please upload a photo.');
      return;
    }
    const photoItem = {
      id: `p-${Date.now()}`,
      src: newPhoto.src,
      caption: newPhoto.caption || addPhotoTargetAlbum.title
    };
    const nextPhotos = [...(addPhotoTargetAlbum.photos || []), photoItem];
    updateAlbum(addPhotoTargetAlbum.id, {
      photos: nextPhotos,
      coverImage: addPhotoTargetAlbum.coverImage || photoItem.src
    });
    setAddPhotoTargetAlbum(null);
    setNewPhoto({ src: '', caption: '' });
    setPhotoFileName('');
    if (photoInputRef.current) photoInputRef.current.value = '';
  };

  const handleRemovePhoto = (album, photoId) => {
    const nextPhotos = (album.photos || []).filter((p) => p.id !== photoId);
    updateAlbum(album.id, { photos: nextPhotos });
  };

  const totalPhotos = albums.reduce((sum, a) => sum + (a.photos || []).length, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#18231C]">
            Photo Gallery &amp; Albums Management
          </h2>
          <p className="text-xs text-[#6A786F]">
            Manage {albums.length} archival albums ({totalPhotos} photos) synced with MongoDB and rendered on Media &amp; Archives → Photo Gallery.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddAlbumModal(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white bg-[#1B3826] rounded-xl hover:bg-[#132A1C] transition-colors"
        >
          <Plus className="w-3.5 h-3.5 text-[#D4A373]" />
          <span>Create New Album</span>
        </button>
      </div>

      <div className="space-y-6">
        {albums.map((alb) => (
          <div
            key={alb.id}
            className="bg-white rounded-3xl border border-[#D5CEBF] p-5 shadow-xs space-y-4"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#EDE7DC] pb-4">
              <div className="flex items-start gap-4">
                <div className="w-28 aspect-[16/10] rounded-xl overflow-hidden bg-[#EAE3D6] border border-[#D5CEBE] shrink-0">
                  {alb.coverImage ? (
                    <img src={alb.coverImage} alt={alb.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[#8C6D37]">
                      <FolderOpen className="w-6 h-6 opacity-50" />
                    </div>
                  )}
                </div>
                <div>
                  <span className="text-[10px] uppercase font-mono tracking-wider font-bold text-[#8C6D37]">
                    {alb.category}
                  </span>
                  <h3 className="font-serif text-lg font-bold text-[#18231C]">{alb.title}</h3>
                  <p className="text-xs text-[#526055] mt-0.5 max-w-2xl">{alb.description || '—'}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setAddPhotoTargetAlbum(alb)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#1B3826] bg-[#EBF2ED] border border-[#CDE0D3] rounded-xl hover:bg-[#DCE9E0]"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Photo</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (confirm(`Delete album "${alb.title}" and its ${(alb.photos || []).length} photos?`)) {
                      deleteAlbum(alb.id);
                    }
                  }}
                  className="p-2 text-rose-700 hover:bg-rose-50 rounded-xl"
                  title="Delete Album"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {(alb.photos || []).map((photo, idx) => (
                <div
                  key={photo.id || idx}
                  className="group relative rounded-2xl border border-[#E3DBD0] overflow-hidden bg-[#FAF8F5]"
                >
                  <div className="aspect-[4/3] bg-[#EAE3D6] overflow-hidden">
                    <img src={photo.src} alt={photo.caption} className="w-full h-full object-cover" />
                  </div>
                  <div className="p-2 text-[11px] text-[#38463D] line-clamp-2 min-h-[40px]">
                    {photo.caption || 'Untitled Photo'}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemovePhoto(alb, photo.id)}
                    className="absolute top-1.5 right-1.5 p-1.5 rounded-lg bg-white/90 text-rose-700 hover:bg-rose-50 shadow-xs opacity-90 hover:opacity-100"
                    title="Delete Photo"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
              {(alb.photos || []).length === 0 && (
                <div className="col-span-full py-6 text-center text-xs text-[#718075]">
                  No photos in this album yet. Click <strong>Add Photo</strong> to upload.
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* MODAL: CREATE ALBUM */}
      {showAddAlbumModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 overflow-y-auto">
          <div className="bg-[#FAF8F5] rounded-3xl max-w-lg w-full border border-[#D5CEBF] shadow-2xl overflow-hidden my-auto">
            <div className="bg-[#1B3826] text-white px-5 py-4 flex items-center justify-between">
              <h3 className="font-serif text-lg font-bold">Create Photo Album</h3>
              <button type="button" onClick={() => setShowAddAlbumModal(false)} className="p-1 text-white/80">✕</button>
            </div>

            <form onSubmit={handleCreateAlbum} className="p-5 space-y-4 text-xs">
              <div>
                <label className="block font-medium mb-1">Album Title *</label>
                <input
                  type="text"
                  required
                  value={newAlbum.title}
                  onChange={(e) => setNewAlbum({ ...newAlbum, title: e.target.value })}
                  placeholder="e.g. Organic Farmer Orientation Camp"
                  className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs"
                />
              </div>

              <div>
                <label className="block font-medium mb-1">Category</label>
                <input
                  type="text"
                  value={newAlbum.category}
                  onChange={(e) => setNewAlbum({ ...newAlbum, category: e.target.value })}
                  placeholder="e.g. Accreditation & Training"
                  className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs"
                />
              </div>

              <div>
                <label className="block font-medium mb-1">Description</label>
                <textarea
                  rows={2}
                  value={newAlbum.description}
                  onChange={(e) => setNewAlbum({ ...newAlbum, description: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs"
                />
              </div>

              <div>
                <label className="block font-medium mb-1.5">Cover Image (Optional)</label>
                <input
                  ref={coverInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleCoverChange}
                  className="hidden"
                />
                <div className="flex items-center gap-3">
                  {newAlbum.coverImage && (
                    <img
                      src={newAlbum.coverImage}
                      alt="Cover preview"
                      className="w-24 aspect-[16/10] rounded-xl object-cover border border-[#D5CEBE]"
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => coverInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#1B3826] bg-white border border-[#D5CEBF] rounded-xl hover:bg-[#EFECE4]"
                  >
                    <Upload className="w-3.5 h-3.5 text-[#8C6D37]" />
                    <span>{newAlbum.coverImage ? 'Change Cover' : 'Upload Cover Image'}</span>
                  </button>
                  {coverFileName && (
                    <span className="text-[11px] text-[#526055] truncate max-w-[160px]">{coverFileName}</span>
                  )}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-[#EDE7DC]">
                <button
                  type="button"
                  onClick={() => setShowAddAlbumModal(false)}
                  className="px-4 py-2 text-xs font-medium text-[#505F55]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold uppercase text-white bg-[#1B3826] rounded-xl hover:bg-[#132A1C]"
                >
                  Create Album
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD PHOTO TO ALBUM */}
      {addPhotoTargetAlbum && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 overflow-y-auto">
          <div className="bg-[#FAF8F5] rounded-3xl max-w-lg w-full border border-[#D5CEBF] shadow-2xl overflow-hidden my-auto">
            <div className="bg-[#1B3826] text-white px-5 py-4 flex items-center justify-between">
              <h3 className="font-serif text-lg font-bold">Add Photo to "{addPhotoTargetAlbum.title}"</h3>
              <button type="button" onClick={() => setAddPhotoTargetAlbum(null)} className="p-1 text-white/80">✕</button>
            </div>

            <form onSubmit={handleAddPhotoToAlbum} className="p-5 space-y-4 text-xs">
              <div>
                <label className="block font-medium mb-1.5">Photo File *</label>
                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoFileChange}
                  className="hidden"
                />
                <div className="space-y-2.5">
                  {newPhoto.src ? (
                    <div className="aspect-[16/10] w-full rounded-2xl overflow-hidden bg-[#EAE3D6] border border-[#D5CEBE]">
                      <img src={newPhoto.src} alt="Preview" className="w-full h-full object-cover" />
                    </div>
                  ) : (
                    <div className="aspect-[16/10] w-full rounded-2xl bg-[#EFECE4] border border-dashed border-[#C5BEAF] flex flex-col items-center justify-center text-[#8C6D37]">
                      <ImageIcon className="w-8 h-8 opacity-50 mb-1" />
                      <span>Select a photo to upload</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => photoInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#1B3826] bg-white border border-[#D5CEBF] rounded-xl hover:bg-[#EFECE4]"
                    >
                      <Upload className="w-3.5 h-3.5 text-[#8C6D37]" />
                      <span>{newPhoto.src ? 'Change Photo' : 'Upload Photo'}</span>
                    </button>
                    {photoFileName && (
                      <span className="text-[11px] text-[#526055] truncate max-w-[200px]">{photoFileName}</span>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <label className="block font-medium mb-1">Photo Caption</label>
                <input
                  type="text"
                  value={newPhoto.caption}
                  onChange={(e) => setNewPhoto({ ...newPhoto, caption: e.target.value })}
                  placeholder="e.g. Field Inspection Training Session"
                  className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-[#EDE7DC]">
                <button
                  type="button"
                  onClick={() => setAddPhotoTargetAlbum(null)}
                  className="px-4 py-2 text-xs font-medium text-[#505F55]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold uppercase text-white bg-[#1B3826] rounded-xl hover:bg-[#132A1C]"
                >
                  Save Photo to Album
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

