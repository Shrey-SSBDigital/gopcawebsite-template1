import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { PageShell } from '../../components/common/PageShell';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

export const RtiPage = ({ onNavigate }) => {
  const [page, setPage] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.getPageContent('rti')
      .then((res) => setPage(res?.page || null))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <LoadingSpinner fullScreen message="Loading RTI Disclosures..." />;
  }

  const data = page?.data || {};

  return (
    <PageShell section="More About GOPCA" label="RTI Disclosures" onNavigate={onNavigate}>
      <div className="space-y-8">
        <div className="max-w-3xl">
          <h1 className="font-serif text-3xl sm:text-5xl font-normal text-[#17221A] leading-tight mb-2">
            {page?.title || 'Right to Information (RTI) Disclosures'}
          </h1>
          <p className="text-base text-[#46544A] leading-relaxed">
            {page?.subtitle}
          </p>
        </div>

        <div className="bg-white rounded-3xl border border-[#D5CEBF] p-6 sm:p-10 shadow-sm space-y-6 text-xs text-[#38463D]">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {(data.officers || []).map((officer, idx) => (
              <div key={idx} className="p-5 bg-[#FAF8F5] rounded-2xl border border-[#DFD8CC] space-y-2">
                <span className="text-[10px] uppercase font-mono tracking-wider text-[#8C6D37] font-semibold">
                  {officer.role}
                </span>
                <div className="font-serif text-xl font-bold text-[#18231C]">
                  {officer.name}
                </div>
                <div className="text-xs text-[#526055]">
                  {officer.designation}
                </div>
                <div className="pt-2 text-xs text-[#445248] space-y-1">
                  <div>{officer.contact}</div>
                  <div>{officer.email}</div>
                  <div className="text-[11px] text-[#718075]">{officer.office}</div>
                </div>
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
