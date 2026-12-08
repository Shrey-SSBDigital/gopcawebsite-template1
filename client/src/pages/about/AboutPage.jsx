import React, { useState, useEffect } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { api } from '../../services/api';
import { PageShell } from '../../components/common/PageShell';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

export const AboutPage = () => {
  const navigate = useNavigate();
  const [page, setPage] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.getPageContent('about')
      .then((res) => setPage(res?.page || null))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <LoadingSpinner fullScreen message="Loading About GOPCA..." />;
  }

  const data = page?.data || {};

  return (
    <PageShell section="GOPCA Directorate" label="About">
      <div className="space-y-10">
        <div className="max-w-3xl">
          <h1 className="font-serif text-3xl sm:text-5xl font-normal text-[#17221A] leading-tight mb-4">
            {page?.title || 'About GOPCA'}
          </h1>
          <p className="text-base text-[#46544A] leading-relaxed">
            {page?.subtitle}
          </p>
        </div>

        <div className="bg-white rounded-3xl border border-[#D5CEBF] p-6 sm:p-10 shadow-sm space-y-6">
          <h2 className="font-serif text-2xl font-bold text-[#18231C]">
            {data.sectionTitle || 'Establishment & Statutory Scope'}
          </h2>
          <p className="text-sm text-[#4E5C52] leading-relaxed">
            {data.bodyParagraph}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
            <div className="p-6 bg-[#FAF8F5] rounded-2xl border border-[#DFD8CC] space-y-2">
              <span className="text-xs uppercase font-mono tracking-widest text-[#8C6D37] font-bold block">
                {data.visionEyebrow || 'Statutory Direction'}
              </span>
              <h3 className="font-serif text-2xl font-bold text-[#1B3826]">
                {data.visionTitle || 'Our Vision'}
              </h3>
              <p className="text-sm text-[#526055] leading-relaxed">
                {data.visionText}
              </p>
            </div>

            <div className="p-6 bg-[#FAF8F5] rounded-2xl border border-[#DFD8CC] space-y-2">
              <span className="text-xs uppercase font-mono tracking-widest text-[#8C6D37] font-bold block">
                {data.missionEyebrow || 'Commitment to Farmers'}
              </span>
              <h3 className="font-serif text-2xl font-bold text-[#1B3826]">
                {data.missionTitle || 'Our Mission'}
              </h3>
              <p className="text-sm text-[#526055] leading-relaxed">
                {data.missionText}
              </p>
            </div>
          </div>

          <div className="pt-4 flex flex-wrap items-center gap-3">
            <button
              onClick={() => {
                navigate({ to: '/about/governing-board' });
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-2 px-5 py-3 text-xs font-semibold uppercase tracking-wider text-[#1B3826] bg-[#FAF8F5] border border-[#D5CEBF] rounded-xl hover:bg-[#EFE9DC] transition-colors"
            >
              <span>View Governing Board</span>
            </button>
          </div>
        </div>

        {(data.sections || []).map((sec, idx) => (
          <div key={idx} className="bg-white rounded-3xl border border-[#D5CEBF] p-6 sm:p-10 shadow-sm space-y-3">
            {sec.title && <h2 className="font-serif text-2xl font-bold text-[#18231C]">{sec.title}</h2>}
            {sec.paragraph && <p className="text-sm text-[#4E5C52] leading-relaxed whitespace-pre-line">{sec.paragraph}</p>}
          </div>
        ))}

        {Array.isArray(data.cards) && data.cards.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {data.cards.map((card, idx) => (
              <div key={idx} className="bg-white rounded-3xl border border-[#D5CEBF] p-6 shadow-sm space-y-2">
                {card.title && <h3 className="font-serif text-xl font-bold text-[#18231C]">{card.title}</h3>}
                {card.description && <p className="text-sm text-[#4E5C52] leading-relaxed whitespace-pre-line">{card.description}</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </PageShell>
  );
};
