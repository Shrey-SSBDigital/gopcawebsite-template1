import React, { useState, useEffect } from 'react';
import { Play, X, Video as VideoIcon } from 'lucide-react';
import { api } from '../../services/api';
import { formatDateDDMMYYYY } from '../../utils/dateFormat';
import { PageShell } from '../../components/common/PageShell';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

export const VideosPage = ({ onNavigate }) => {
  const [page, setPage] = useState(null);
  const [videos, setVideos] = useState([]);
  const [activeVideo, setActiveVideo] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      api.getVideos(),
      api.getPageContent('videos').catch(() => null)
    ])
      .then(([vidRes, pageRes]) => {
        if (Array.isArray(vidRes?.videos)) setVideos(vidRes.videos);
        if (pageRes?.page) setPage(pageRes.page);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <LoadingSpinner fullScreen message="Loading video documentaries..." />;
  }

  return (
    <PageShell section="Media & Archives" label="Video Documentaries" onNavigate={onNavigate}>
      <div className="max-w-3xl mb-8">
        <h1 className="font-serif text-3xl sm:text-5xl font-normal text-[#17221A] leading-tight mb-2">
          {page?.title || 'Educational Video Documentaries'}
        </h1>
        {page?.subtitle && (
          <p className="text-base text-[#46544A] leading-relaxed">
            {page.subtitle}
          </p>
        )}
      </div>

      {videos.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#D5CEBF] p-12 text-center space-y-2">
          <VideoIcon className="w-8 h-8 text-[#8C6D37] mx-auto opacity-70" />
          <div className="font-serif text-xl font-bold text-[#18231C]">No Videos Available</div>
          <p className="text-xs text-[#6A786F]">
            Uploaded training and documentary videos from the Directorate will appear here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {videos.map((vid) => {
            const vidId = vid.id || vid._id;
            return (
              <div
                key={vidId}
                onClick={() => setActiveVideo(vid)}
                className="bg-white rounded-2xl border border-[#D5CEBF] overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between group cursor-pointer"
              >
                <div>
                  <div className="relative aspect-video overflow-hidden bg-[#1B3826]">
                    {vid.thumbnailUrl ? (
                      <img
                        src={vid.thumbnailUrl}
                        alt={vid.title}
                        className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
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
                      <div className="w-12 h-12 rounded-full bg-white/90 text-[#1B3826] flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                        <Play className="w-5 h-5 ml-0.5 fill-[#1B3826]" />
                      </div>
                    </div>
                    {vid.duration && (
                      <div className="absolute bottom-2 right-2 px-2 py-0.5 bg-black/75 text-white text-[10px] font-mono rounded">
                        {vid.duration}
                      </div>
                    )}
                  </div>

                  <div className="p-5">
                    {vid.category && (
                      <div className="text-[10px] uppercase font-semibold text-[#8C6D37] mb-1">
                        {vid.category}
                      </div>
                    )}
                    <h3 className="font-serif text-lg font-bold text-[#18231C] leading-snug mb-2">
                      {vid.title}
                    </h3>
                    {vid.description && (
                      <p className="text-xs text-[#526055] leading-relaxed">
                        {vid.description}
                      </p>
                    )}
                  </div>
                </div>

                <div className="px-5 pb-5 pt-2 text-[11px] text-[#718075] border-t border-[#EDE7DC]">
                  Published: {formatDateDDMMYYYY(vid.publishedDate || vid.createdAt)} · Directorate Media Division
                </div>
              </div>
            );
          })}
        </div>
      )}

      {activeVideo && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setActiveVideo(null)}
        >
          <div
            className="w-full max-w-4xl bg-white rounded-3xl border border-[#D5CEBF] overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#EDE7DC]">
              <div>
                <h3 className="font-serif text-xl font-bold text-[#18231C]">{activeVideo.title}</h3>
                {activeVideo.category && (
                  <div className="text-[11px] text-[#8C6D37] font-semibold uppercase tracking-wider">
                    {activeVideo.category}
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={() => setActiveVideo(null)}
                className="p-2 rounded-xl hover:bg-[#FAF8F5] text-[#526055]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-black aspect-video">
              <video
                src={activeVideo.videoUrl}
                poster={activeVideo.thumbnailUrl || undefined}
                controls
                autoPlay
                className="w-full h-full"
              />
            </div>
            {activeVideo.description && (
              <div className="px-6 py-4 text-xs text-[#526055] bg-[#FAF8F5] border-t border-[#EDE7DC]">
                {activeVideo.description}
              </div>
            )}
          </div>
        </div>
      )}
    </PageShell>
  );
};
