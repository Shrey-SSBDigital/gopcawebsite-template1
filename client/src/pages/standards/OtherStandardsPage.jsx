import React, { useState, useEffect } from 'react';
import { ExternalLink } from 'lucide-react';
import { api } from '../../services/api';
import { PageShell } from '../../components/common/PageShell';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

export const OtherStandardsPage = ({ onNavigate }) => {
  const [page, setPage] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.getPageContent('other-standards')
      .then((res) => setPage(res?.page || null))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <LoadingSpinner fullScreen message="Loading Other Standards..." />;
  }

  const data = page?.data || {};

  return (
    <PageShell section="Our Standards" label="Other Standards (EU/USDA/FSSAI)" onNavigate={onNavigate}>
      <div className="space-y-8">
        <div className="max-w-3xl">
          <h1 className="font-serif text-3xl sm:text-5xl font-normal text-[#17221A] leading-tight mb-2">
            {page?.title || 'International & Regulatory Equivalencies'}
          </h1>
          <p className="text-base text-[#46544A] leading-relaxed">
            {page?.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {(data.cards || []).map((c, idx) => (
            <div key={idx} className="bg-white rounded-2xl border border-[#D5CEBF] p-6 shadow-sm space-y-3">
              <div className="font-mono text-xs text-[#8C6D37] font-semibold">{c.badge}</div>
              <h3 className="font-serif text-xl font-bold text-[#18231C]">{c.title}</h3>
              <p className="text-xs text-[#526055] leading-relaxed">{c.description}</p>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-3xl border border-[#D5CEBF] p-6 sm:p-8 shadow-sm space-y-4">
          <h2 className="font-serif text-2xl font-bold text-[#18231C]">
            Other Standards Reference Links
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(data.links || []).map((item) => (
              <a
                key={item.num}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-4 p-5 bg-[#FAF8F5] rounded-2xl border border-[#DFD8CC] hover:border-[#8C6D37] hover:bg-[#F3EFE6] transition-all group"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 font-serif text-xl font-bold text-[#1B3826] group-hover:underline">
                    <span className="font-mono text-[#8C6D37]">{item.num}</span>
                    <span>{item.title}</span>
                  </div>
                  <p className="text-xs text-[#526055]">{item.subtitle}</p>
                </div>
                <ExternalLink className="w-4 h-4 text-[#8C6D37] shrink-0" />
              </a>
            ))}
          </div>
        </div>

        {(data.sections || []).map((sec, idx) => (
          <div key={idx} className="bg-white rounded-3xl border border-[#D5CEBF] p-6 sm:p-10 shadow-sm space-y-3">
            {sec.title && <h2 className="font-serif text-2xl font-bold text-[#18231C]">{sec.title}</h2>}
            {sec.paragraph && <p className="text-sm text-[#4E5C52] leading-relaxed whitespace-pre-line">{sec.paragraph}</p>}
          </div>
        ))}
      </div>
    </PageShell>
  );
};
