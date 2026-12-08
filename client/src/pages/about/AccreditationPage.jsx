import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { PageShell } from '../../components/common/PageShell';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

export const AccreditationPage = ({ onNavigate }) => {
  const [page, setPage] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.getPageContent('accreditation')
      .then((res) => setPage(res?.page || null))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <LoadingSpinner fullScreen message="Loading Accreditation..." />;
  }

  const data = page?.data || {};

  return (
    <PageShell section="GOPCA Directorate" label="Accreditation" onNavigate={onNavigate}>
      <div className="space-y-10">
        <div className="max-w-3xl">
          <h1 className="font-serif text-3xl sm:text-5xl font-normal text-[#17221A] leading-tight mb-4">
            {page?.title || 'APEDA Accreditation'}
          </h1>
          <p className="text-base text-[#46544A] leading-relaxed">
            {page?.subtitle}
          </p>
        </div>

        <div className="bg-white rounded-3xl border border-[#D5CEBF] p-6 sm:p-10 shadow-sm space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EDE7DC] pb-4">
            <div>
              <div className="text-[10px] font-mono text-[#8C6D37] uppercase font-bold">
                Accreditation Number
              </div>
              <div className="font-serif text-2xl sm:text-3xl font-bold text-[#18231C]">
                {data.accreditationNumber || 'NPOP / NAB / 0028'}
              </div>
            </div>
            <div className="text-right">
              <span className="px-3 py-1 rounded bg-[#EAF2ED] text-[#1B3826] font-semibold text-xs border border-[#CCE0D3]">
                {data.validUntil || 'Accreditation valid up to 19/06/2026'}
              </span>
            </div>
          </div>

          <p className="text-sm text-[#4E5C52] leading-relaxed">
            {data.description}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-2">
            <div className="p-4 bg-[#FAF8F5] rounded-xl border border-[#DFD8CC]">
              <span className="text-[#78887D] block mb-1">{data.scopesLabel || 'Accredited Scopes:'}</span>
              <strong className="text-[#18231C]">{data.scopesValue || 'Crops, Grower Groups (ICS), Processing & Input Approvals'}</strong>
            </div>
            <div className="p-4 bg-[#FAF8F5] rounded-xl border border-[#DFD8CC]">
              <span className="text-[#78887D] block mb-1">{data.registryLabel || 'National Registry:'}</span>
              <strong className="text-[#18231C]">{data.registryValue || 'APEDA TraceNet System Integrated'}</strong>
            </div>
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
