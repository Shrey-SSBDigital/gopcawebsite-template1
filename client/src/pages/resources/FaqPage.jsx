import React, { useState, useEffect } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { api } from '../../services/api';
import { PageShell } from '../../components/common/PageShell';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

export const FaqPage = ({ onNavigate }) => {
  const [pageCfg, setPageCfg] = useState({});
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openFaq, setOpenFaq] = useState('faq-01');

  useEffect(() => {
    setLoading(true);
    Promise.all([
      api.getFAQs(),
      api.getPageContent('faq').catch(() => null)
    ])
      .then(([res, pageRes]) => {
        if (Array.isArray(res?.faqs)) setFaqs(res.faqs);
        if (pageRes?.page) setPageCfg(pageRes.page);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <LoadingSpinner fullScreen message="Loading FAQs..." />;
  }

  return (
    <PageShell section="More About GOPCA" label="FAQ" onNavigate={onNavigate}>
      <div className="space-y-8">
        <div className="max-w-3xl">
          <h1 className="font-serif text-3xl sm:text-5xl font-normal text-[#17221A] leading-tight mb-2">
            {pageCfg.title || 'Frequently Asked Questions'}
          </h1>
          <p className="text-base text-[#46544A] leading-relaxed">
            {pageCfg.subtitle || 'Official statutory guidance on organic certification procedures, validity, inspection timelines, conversion norms, and fee payments.'}
          </p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => {
            const qNum = faq.questionNumber || idx + 1;
            const questionText = faq.question || faq.q;
            const answerText = faq.answer || faq.a;
            const faqId = faq.id || `faq-${qNum}`;
            const isOpen = openFaq === faqId;
            return (
              <div
                key={faqId}
                className="bg-white rounded-2xl border border-[#D5CEBF] overflow-hidden transition-all shadow-2xs"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : faqId)}
                  className="w-full text-left p-5 sm:p-6 flex items-center justify-between gap-4 text-base sm:text-lg font-semibold text-[#18231C] hover:bg-[#FAF8F5]"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-sm px-2.5 py-1 rounded bg-[#EBF2ED] text-[#1B3826]">
                      Q{qNum}
                    </span>
                    <span>{questionText}</span>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="w-5 h-5 text-[#8C6D37] shrink-0" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-[#8C6D37] shrink-0" />
                  )}
                </button>

                {isOpen && (
                  <div className="px-5 sm:px-6 pb-6 pt-3 text-sm sm:text-base text-[#38463D] leading-relaxed border-t border-[#EDE7DC] bg-[#FAF8F5]/50 whitespace-pre-line">
                    {answerText}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </PageShell>
  );
};
