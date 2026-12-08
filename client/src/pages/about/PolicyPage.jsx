import React, { useState, useEffect } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { api } from '../../services/api';
import { PageShell } from '../../components/common/PageShell';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

export const PolicyPage = ({ onNavigate }) => {
  const [page, setPage] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.getPageContent('policy')
      .then((res) => setPage(res?.page || null))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <LoadingSpinner fullScreen message="Loading Policy..." />;
  }

  const data = page?.data || {};

  return (
    <PageShell section="GOPCA Directorate" label="Policy" onNavigate={onNavigate}>
      <div className="space-y-10">
        <div className="max-w-3xl">
          <h1 className="font-serif text-3xl sm:text-5xl font-normal text-[#17221A] leading-tight mb-4">
            {page?.title || 'Quality & Impartiality Policy'}
          </h1>
          <p className="text-base text-[#46544A] leading-relaxed">
            {page?.subtitle}
          </p>
        </div>

        <div className="bg-white rounded-3xl border border-[#D5CEBF] p-6 sm:p-10 shadow-sm space-y-6">
          <div className="p-6 rounded-2xl bg-[#FAF8F5] border-l-4 border-[#1B3826] border-y border-r border-[#DFD8CC] space-y-2">
            <span className="text-xs uppercase font-mono tracking-widest text-[#8C6D37] font-bold block">
              {data.quoteLabel || 'Official Quality Policy Declaration'}
            </span>
            <p className="font-serif text-xl sm:text-2xl text-[#18231C] italic leading-relaxed">
              {data.quoteText}
            </p>
          </div>

          <h2 className="font-serif text-2xl font-bold text-[#18231C] pt-2">
            {data.heading || 'ISO/IEC 17065 & NPOP Impartiality Charter'}
          </h2>
          <p className="text-sm text-[#4E5C52] leading-relaxed">
            {data.intro}
          </p>

          <div className="space-y-4 pt-2">
            {(data.principles || []).map((item, idx) => (
              <div key={idx} className="flex items-start gap-3 text-xs text-[#2A372E] leading-relaxed">
                <CheckCircle2 className="w-4 h-4 text-[#1B3826] shrink-0 mt-0.5" />
                <span>{item}</span>
              </div>
            ))}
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
