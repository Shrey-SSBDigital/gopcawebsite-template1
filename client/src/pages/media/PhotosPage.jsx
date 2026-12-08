import React, { useState, useEffect } from 'react';
import { FolderOpen, X, ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react';
import { api } from '../../services/api';
import { PageShell } from '../../components/common/PageShell';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

export const PhotosPage = ({ onNavigate }) => {
  const [pageCfg, setPageCfg] = useState({});
  const [albums, setAlbums] = useState([]);
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedAlbumId, setSelectedAlbumId] = useState('all');
  const [lightboxPhoto, setLightboxPhoto] = useState(null);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      api.getAlbums(),
      api.getPageContent('photos').catch(() => null)
    ])
      .then(([res, pageRes]) => {
        if (Array.isArray(res?.albums)) setAlbums(res.albums);
        if (Array.isArray(res?.banners)) setBanners(res.banners);
        if (pageRes?.page) setPageCfg(pageRes.page);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const bannerAlbum = banners.length > 0
    ? {
        id: 'home-banners',
        title: 'Home Page Highlights & Field Visits',
        coverImage: banners[0]?.image || '',
        category: 'Home Banner Archive',
        description: 'Official field visits, governance meetings, and certification highlights featured on the home page.',
        photos: banners.map((b, idx) => ({
          id: `banner-${b.id || idx}`,
          src: b.image,
          caption: b.subtitle ? `${b.title} — ${b.subtitle}` : b.title
        }))
      }
    : null;

  const displayAlbums = bannerAlbum ? [...albums, bannerAlbum] : albums;

  const allPhotos = displayAlbums.flatMap((alb) =>
    (alb.photos || []).map((p) => ({
      ...p,
      albumTitle: alb.title,
      albumCategory: alb.category
    }))
  );

  const selectedAlbum = displayAlbums.find((a) => a.id === selectedAlbumId);

  const displayedPhotos =
    selectedAlbumId === 'all'
      ? allPhotos
      : (selectedAlbum?.photos || []).map((p) => ({
          ...p,
          albumTitle: selectedAlbum?.title,
          albumCategory: selectedAlbum?.category
        }));

  const nextLightbox = () => {
    if (!lightboxPhoto) return;
    const currentIdx = displayedPhotos.findIndex((p) => p.src === lightboxPhoto.src);
    setLightboxPhoto(displayedPhotos[(currentIdx + 1) % displayedPhotos.length]);
  };

  const prevLightbox = () => {
    if (!lightboxPhoto) return;
    const currentIdx = displayedPhotos.findIndex((p) => p.src === lightboxPhoto.src);
    setLightboxPhoto(displayedPhotos[(currentIdx - 1 + displayedPhotos.length) % displayedPhotos.length]);
  };

  if (loading) {
    return <LoadingSpinner fullScreen message="Loading photo gallery..." />;
  }

  return (
    <PageShell section="Media & Archives" label="Photo Gallery (Albums)" onNavigate={onNavigate}>
      <div className="max-w-3xl mb-8">
        <h1 className="font-serif text-3xl sm:text-5xl font-normal text-[#17221A] leading-tight mb-2">
          {pageCfg.title || 'Field Inspection & Training Albums'}
        </h1>
        <p className="text-base text-[#46544A] leading-relaxed">
          {pageCfg.subtitle || 'Official archival photographic documentation of APEDA training sessions, Anand Agricultural University orientations, and on-site grower group inspections in Gujarat.'}
        </p>
      </div>

      <div className="space-y-10">
        <div>
          <div className="flex items-center gap-2 text-xs uppercase font-mono tracking-wider text-[#8C6D37] font-bold mb-4">
            <FolderOpen className="w-4 h-4 text-[#1B3826]" />
            <span>Official Photo Albums ({displayAlbums.length})</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {displayAlbums.map((alb) => {
              const isActive = selectedAlbumId === alb.id;
              const photoCount = (alb.photos || []).length;
              return (
                <button
                  key={alb.id}
                  onClick={() => setSelectedAlbumId(isActive ? 'all' : alb.id)}
                  className={`text-left rounded-2xl border p-4 transition-all flex flex-col justify-between ${
                    isActive
                      ? 'bg-[#1B3826] text-white border-[#1B3826] shadow-lg scale-[1.02]'
                      : 'bg-white text-[#18231C] border-[#D5CEBF] hover:border-[#8C6D37] shadow-sm hover:shadow'
                  }`}
                >
                  <div>
                    <div className="relative aspect-[16/10] rounded-xl overflow-hidden mb-3 bg-[#EAE3D6]">
                      <img
                        src={alb.coverImage}
                        alt={alb.title}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.currentTarget.src = '/BannerImageFile/WELCOMINGDYNEMICDIRECTION1214202541117PM.jpg';
                        }}
                      />
                      <div className="absolute top-2 right-2 px-2 py-0.5 rounded-md bg-black/70 text-white text-[10px] font-mono">
                        {photoCount} Photos
                      </div>
                    </div>

                    <span
                      className={`text-[10px] uppercase font-mono tracking-wider font-semibold block mb-1 ${
                        isActive ? 'text-[#D4A373]' : 'text-[#8C6D37]'
                      }`}
                    >
                      {alb.category}
                    </span>
                    <h3 className="font-serif text-lg font-bold leading-snug">
                      {alb.title}
                    </h3>
                  </div>

                  <div
                    className={`text-xs mt-3 pt-3 border-t line-clamp-2 ${
                      isActive ? 'border-white/20 text-[#D0DEC4]' : 'border-[#EDE7DC] text-[#556458]'
                    }`}
                  >
                    {alb.description}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#EDE7DC]">
          <div className="text-xs text-[#526055]">
            Showing <strong className="text-[#18231C] font-semibold">{displayedPhotos.length}</strong> archival photographs{' '}
            {selectedAlbumId !== 'all' && <span>in "{selectedAlbum?.title}"</span>}
          </div>

          {selectedAlbumId !== 'all' && (
            <button
              onClick={() => setSelectedAlbumId('all')}
              className="text-xs font-semibold text-[#8C6D37] hover:text-[#18231C] underline underline-offset-4"
            >
              View All Albums ({allPhotos.length} photos)
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayedPhotos.map((photo, idx) => (
            <div
              key={photo.id || idx}
              onClick={() => setLightboxPhoto(photo)}
              className="bg-white rounded-2xl border border-[#D5CEBF] overflow-hidden shadow-sm hover:shadow-md transition-all group cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="relative aspect-[4/3] overflow-hidden bg-[#18231C]">
                  <img
                    src={photo.src}
                    alt={photo.caption}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    onError={(e) => {
                      e.currentTarget.src = '/BannerImageFile/WELCOMINGDYNEMICDIRECTION1214202541117PM.jpg';
                    }}
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors flex items-center justify-center">
                    <div className="w-10 h-10 rounded-full bg-white/90 text-[#1B3826] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-md">
                      <Maximize2 className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="absolute top-2.5 left-2.5 px-2.5 py-1 bg-[#1B3826]/90 backdrop-blur-xs text-white text-[10px] font-semibold uppercase tracking-wider rounded-md">
                    {photo.albumCategory || 'Archive'}
                  </div>
                </div>

                <div className="p-4">
                  <div className="text-[10px] font-mono text-[#8C6D37] uppercase font-bold mb-1">
                    {photo.albumTitle}
                  </div>
                  <h4 className="font-serif text-base font-semibold text-[#18231C] leading-snug">
                    {photo.caption}
                  </h4>
                </div>
              </div>

              <div className="px-4 pb-4 pt-2 border-t border-[#EDE7DC] flex items-center justify-between text-[11px] text-[#718075]">
                <span>Gujarat Organic Archives</span>
                <span className="text-[#8C6D37] font-semibold">Click to expand</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {lightboxPhoto && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
          <button
            onClick={() => setLightboxPhoto(null)}
            aria-label="Close Preview"
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/10 hover:bg-white/25 text-white flex items-center justify-center transition-colors"
          >
            <X className="w-6 h-6" />
          </button>

          <button
            onClick={prevLightbox}
            aria-label="Previous Photo"
            className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/10 hover:bg-white/25 text-white flex items-center justify-center transition-colors"
          >
            <ChevronLeft className="w-8 h-8" />
          </button>

          <button
            onClick={nextLightbox}
            aria-label="Next Photo"
            className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/10 hover:bg-white/25 text-white flex items-center justify-center transition-colors"
          >
            <ChevronRight className="w-8 h-8" />
          </button>

          <div className="max-w-4xl max-h-[85vh] flex flex-col items-center">
            <img
              src={lightboxPhoto.src}
              alt={lightboxPhoto.caption}
              className="max-w-full max-h-[70vh] object-contain rounded-xl shadow-2xl"
            />
            <div className="mt-4 text-center text-white max-w-xl">
              <span className="text-[11px] font-mono uppercase text-[#D4A373] tracking-wider block mb-1">
                {lightboxPhoto.albumTitle}
              </span>
              <p className="font-serif text-lg sm:text-xl font-normal leading-snug">
                {lightboxPhoto.caption}
              </p>
            </div>
          </div>
        </div>
      )}
    </PageShell>
  );
};
