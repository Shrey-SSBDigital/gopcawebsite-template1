import React, { useState, useEffect } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { api } from '../../services/api';
import { PageShell } from '../../components/common/PageShell';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

export const InternalStandardPage = ({ onNavigate }) => {
  const [page, setPage] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.getPageContent('internal-standard')
      .then((res) => setPage(res?.page || null))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <LoadingSpinner fullScreen message="Loading GOPCA Internal Standards..." />;
  }

  const sections = page?.data?.sections || [];

  return (
    <PageShell section="Our Standards" label="GOPCA Internal Standard" onNavigate={onNavigate}>
      <div className="space-y-8">
        <div className="max-w-3xl">
          <h1 className="font-serif text-3xl sm:text-5xl font-normal text-[#17221A] leading-tight mb-2">
            {page?.title || 'GOPCA Internal Standards'}
          </h1>
          <p className="text-base text-[#46544A] leading-relaxed">
            {page?.subtitle}
          </p>
        </div>

        <div className="bg-white rounded-3xl border border-[#D5CEBF] p-6 sm:p-10 shadow-sm space-y-6">
          <div className="border-b border-[#EDE7DC] pb-4">
            <span className="text-[11px] font-mono uppercase tracking-widest text-[#8C6D37] font-semibold">
              Statutory Compliance Manual
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#18231C] mt-1">
              CROP PRODUCTION (Farming)
            </h2>
          </div>

          <div className="space-y-6">
            {sections.map((section, sIdx) => (
              <div
                key={sIdx}
                className="p-5 sm:p-6 bg-[#FAF8F5] rounded-2xl border border-[#DFD8CC] space-y-3"
              >
                <h3 className="font-serif text-xl font-bold text-[#1B3826]">
                  {section.title}
                </h3>
                {section.subNote && (
                  <p className="text-xs font-semibold text-[#8C6D37] bg-white px-3.5 py-2 rounded-xl border border-[#E3DBD0]">
                    {section.subNote}
                  </p>
                )}
                <ul className="space-y-2.5 text-xs sm:text-sm text-[#38463D] leading-relaxed">
                  {(section.items || []).map((item, iIdx) => (
                    <li key={iIdx} className="flex items-start gap-2.5">
                      {section.numbered ? (
                        <span className="font-mono font-bold text-[#8C6D37] shrink-0 mt-0.5 w-5">
                          {iIdx + 1}.
                        </span>
                      ) : (
                        <CheckCircle2 className="w-4 h-4 text-[#1B3826] shrink-0 mt-1" />
                      )}
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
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
