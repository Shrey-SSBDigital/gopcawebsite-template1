import React, { useState, useEffect } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { api } from '../../services/api';
import { PageShell } from '../../components/common/PageShell';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

export const ServicesPage = ({ onNavigate }) => {
  const [page, setPage] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.getPageContent('services')
      .then((res) => setPage(res?.page || null))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <LoadingSpinner fullScreen message="Loading Services..." />;
  }

  const data = page?.data || {};

  return (
    <PageShell section="GOPCA Directorate" label="Services" onNavigate={onNavigate}>
      <div className="space-y-10">
        <div className="max-w-3xl">
          <h1 className="font-serif text-3xl sm:text-5xl font-normal text-[#17221A] leading-tight mb-4">
            {page?.title || 'Statutory Certification Services'}
          </h1>
          <p className="text-base text-[#46544A] leading-relaxed">
            {page?.subtitle}
          </p>
        </div>

        <div className="bg-white rounded-3xl border border-[#D5CEBF] p-6 sm:p-10 shadow-sm space-y-6">
          <div className="border-b border-[#EDE7DC] pb-4">
            <span className="text-xs uppercase font-mono tracking-widest text-[#8C6D37] font-bold block mb-1">
              {data.sectionEyebrow || 'Active Operational Scope'}
            </span>
            <h2 className="font-serif text-2xl font-bold text-[#18231C]">
              {data.sectionTitle || 'Inspection & Certification'}
            </h2>
            <p className="text-sm text-[#4E5C52] mt-2">
              {data.sectionIntro || 'At present the following certification activity is undertaken:'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            {(data.cards || []).map((s, idx) => (
              <div key={idx} className="bg-[#FAF8F5] rounded-2xl border border-[#D5CEBF] p-6 space-y-3">
                <h3 className="font-serif text-xl font-bold text-[#18231C]">{s.title}</h3>
                <ul className="space-y-1 text-xs text-[#2A372E]">
                  {(s.items || []).map((it, i) => (
                    <li key={i} className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#1B3826] shrink-0" />
                      <span>{it}</span>
                    </li>
                  ))}
                </ul>
                <p className="text-xs text-[#5D6D61] leading-relaxed pt-2 border-t border-[#DFD8CC]">
                  {s.desc}
                </p>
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
      </div>
    </PageShell>
  );
};
