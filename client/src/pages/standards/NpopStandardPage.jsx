import React, { useState, useEffect } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { api } from '../../services/api';
import { PageShell } from '../../components/common/PageShell';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

export const NpopStandardPage = ({ onNavigate }) => {
  const [page, setPage] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.getPageContent('npop-standard')
      .then((res) => setPage(res?.page || null))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <LoadingSpinner fullScreen message="Loading NPOP 8th Edition..." />;
  }

  const data = page?.data || {};

  return (
    <PageShell section="Our Standards" label="NPOP 8th Edition" onNavigate={onNavigate}>
      <div className="space-y-8">
        <div className="max-w-3xl">
          <h1 className="font-serif text-3xl sm:text-5xl font-normal text-[#17221A] leading-tight mb-2">
            {page?.title || 'National Programme for Organic Production (NPOP) 8th Edition'}
          </h1>
          <p className="text-base text-[#46544A] leading-relaxed">
            {page?.subtitle}
          </p>
        </div>

        <div className="bg-white rounded-3xl border border-[#D5CEBF] p-6 sm:p-10 shadow-sm space-y-6">
          <h2 className="font-serif text-2xl font-bold text-[#18231C]">
            {data.heading || 'Key Chapters & Statutory Directives'}
          </h2>
          <p className="text-sm text-[#4E5C52] leading-relaxed">
            {data.intro}
          </p>

          <div className="space-y-3 pt-2 text-xs">
            {(data.directives || []).map((text, idx) => (
              <div key={idx} className="flex items-start gap-3 p-3 bg-[#FAF8F5] rounded-xl border border-[#E3DBD0]">
                <CheckCircle2 className="w-4 h-4 text-[#1B3826] shrink-0 mt-0.5" />
                <span className="text-[#2A372E] font-medium">{text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </PageShell>
  );
};
