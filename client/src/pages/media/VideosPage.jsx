import React, { useState, useEffect } from 'react';
import { Play } from 'lucide-react';
import { api } from '../../services/api';
import { formatDateDDMMYYYY } from '../../utils/dateFormat';
import { PageShell } from '../../components/common/PageShell';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

export const VideosPage = ({ onNavigate }) => {
  const [page, setPage] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.getPageContent('videos')
      .then((res) => setPage(res?.page || null))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <LoadingSpinner fullScreen message="Loading video documentaries..." />;
  }

  const videos = page?.data?.videos || [];

  return (
    <PageShell section="Media & Archives" label="Video Documentaries" onNavigate={onNavigate}>
      <div className="max-w-3xl mb-8">
        <h1 className="font-serif text-3xl sm:text-5xl font-normal text-[#17221A] leading-tight mb-2">
          {page?.title || 'Educational Video Documentaries'}
        </h1>
        <p className="text-base text-[#46544A] leading-relaxed">
          {page?.subtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {videos.map((vid) => (
          <div
            key={vid.id}
            className="bg-white rounded-2xl border border-[#D5CEBF] overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between group"
          >
            <div>
              <div className="relative aspect-video overflow-hidden bg-[#1B3826]">
                <img
                  src={vid.thumbnailUrl}
                  alt={vid.title}
                  className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
                />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-12 h-12 rounded-full bg-white/90 text-[#1B3826] flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                    <Play className="w-5 h-5 ml-0.5 fill-[#1B3826]" />
                  </div>
                </div>
                <div className="absolute bottom-2 right-2 px-2 py-0.5 bg-black/75 text-white text-[10px] font-mono rounded">
                  {vid.duration}
                </div>
              </div>

              <div className="p-5">
                <div className="text-[10px] uppercase font-semibold text-[#8C6D37] mb-1">
                  {vid.category}
                </div>
                <h3 className="font-serif text-lg font-bold text-[#18231C] leading-snug mb-2">
                  {vid.title}
                </h3>
                <p className="text-xs text-[#526055] leading-relaxed">
                  {vid.description}
                </p>
              </div>
            </div>

            <div className="px-5 pb-5 pt-2 text-[11px] text-[#718075] border-t border-[#EDE7DC]">
              Published: {formatDateDDMMYYYY(vid.date)} · Directorate Media Division
            </div>
          </div>
        ))}
      </div>
    </PageShell>
  );
};
