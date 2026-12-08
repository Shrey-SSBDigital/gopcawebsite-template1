import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { PageShell } from '../../components/common/PageShell';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

export const IcsCircularPage = ({ onNavigate }) => {
  const [page, setPage] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.getPageContent('ics-circular')
      .then((res) => setPage(res?.page || null))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <LoadingSpinner fullScreen message="Loading ICS Circular..." />;
  }

  const data = page?.data || {};

  return (
    <PageShell section="More About GOPCA" label="ICS Circular" onNavigate={onNavigate}>
      <div className="space-y-8">
        <div className="max-w-3xl">
          <h1 className="font-serif text-3xl sm:text-5xl font-normal text-[#17221A] leading-tight mb-2">
            {page?.title || 'Circular for ICS / OGG as per NPOP 2024'}
          </h1>
          <p className="text-base text-[#46544A] leading-relaxed">
            {page?.subtitle}
          </p>
        </div>

        <div className="bg-white rounded-3xl border border-[#D5CEBF] p-6 sm:p-10 shadow-sm space-y-6 text-xs text-[#38463D] leading-relaxed">
          <div className="p-4 bg-[#FAF8F5] rounded-xl border border-[#DFD8CC] font-mono text-[11px] text-[#1B3826]">
            {data.subject}
          </div>

          <div className="space-y-4 text-sm leading-relaxed text-[#4A574E]">
            <p>{data.intro}</p>

            {(data.sections || []).map((sec, idx) => (
              <div key={idx} className="space-y-2">
                <h3 className="font-serif text-xl font-bold text-[#18231C]">
                  {sec.heading}
                </h3>
                <p>{sec.text}</p>
              </div>
            ))}
          </div>
        </div>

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
