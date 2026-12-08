import React, { useState, useEffect } from 'react';
import { QrCode, Building2 } from 'lucide-react';
import { api } from '../../services/api';
import { PageShell } from '../../components/common/PageShell';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

export const PaymentQrPage = ({ onNavigate }) => {
  const [page, setPage] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.getPageContent('payment-qr')
      .then((res) => setPage(res?.page || null))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <LoadingSpinner fullScreen message="Loading payment details..." />;
  }

  const data = page?.data || {};

  return (
    <PageShell section="More About GOPCA" label="Payment QR" onNavigate={onNavigate}>
      <div className="space-y-8">
        <div className="max-w-3xl">
          <h1 className="font-serif text-3xl sm:text-5xl font-normal text-[#17221A] leading-tight mb-2">
            {page?.title || 'Fee Payment Mode & Official QR Code'}
          </h1>
          <p className="text-base text-[#46544A] leading-relaxed">
            {page?.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 bg-white rounded-3xl border border-[#D5CEBF] p-6 sm:p-8 space-y-6 shadow-sm">
            <h2 className="font-serif text-2xl font-bold text-[#18231C]">
              {data.bankHeading || 'Official Banking Coordinates'}
            </h2>

            <div className="p-5 bg-[#FAF8F5] rounded-2xl border border-[#DFD8CC] space-y-2 text-xs">
              <div className="flex items-center gap-2 text-[#1B3826] font-semibold text-sm">
                <Building2 className="w-4 h-4 text-[#8C6D37]" />
                <span>{data.bankName || 'State Bank of India (SBI)'}</span>
              </div>
              <div className="grid grid-cols-2 gap-2 pt-2">
                <div>
                  <span className="text-[#78887D] block">Account Name:</span>
                  <strong className="text-[#18231C]">{data.accountName || 'Gujarat Organic Products Certification Agency'}</strong>
                </div>
                <div>
                  <span className="text-[#78887D] block">Account Number:</span>
                  <strong className="font-mono text-[#18231C]">{data.accountNumber || '30987654321'}</strong>
                </div>
                <div>
                  <span className="text-[#78887D] block">IFSC Code:</span>
                  <strong className="font-mono text-[#18231C]">{data.ifscCode || 'SBIN0003055'}</strong>
                </div>
                <div>
                  <span className="text-[#78887D] block">Branch:</span>
                  <span className="text-[#18231C]">{data.branch || 'Satellite Branch, Ahmedabad'}</span>
                </div>
              </div>
            </div>

            <div className="space-y-2 text-xs text-[#526055] leading-relaxed">
              <h4 className="font-semibold text-[#18231C] text-sm">Mandatory Payment Instructions:</h4>
              {(data.instructions || []).map((inst, idx) => (
                <p key={idx}>{inst}</p>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 bg-white rounded-3xl border border-[#D5CEBF] p-6 sm:p-8 text-center space-y-4 shadow-sm">
            <div className="w-12 h-12 rounded-2xl bg-[#EBF2ED] text-[#1B3826] flex items-center justify-center mx-auto">
              <QrCode className="w-6 h-6 text-[#1B3826]" />
            </div>
            <h3 className="font-serif text-xl font-bold text-[#18231C]">
              {data.qrTitle || 'UPI Instant Fee Payment'}
            </h3>
            <p className="text-xs text-[#6A786F]">
              {data.qrSubtitle || 'Scan using BHIM, Google Pay, PhonePe, or any authorized UPI mobile application.'}
            </p>

            <div className="p-4 bg-[#FAF8F5] rounded-2xl border border-[#DFD8CC] inline-block shadow-inner">
              <div className="w-56 h-56 bg-white border border-[#DCD5C5] rounded-xl flex items-center justify-center p-2 relative overflow-hidden">
                <img
                  src={data.qrImageUrl || '/images/gopca_payment_qr.png'}
                  alt="GOPCA Official Bharat QR Code for Fees Payment"
                  className="w-full h-full object-contain"
                />
              </div>
            </div>

            <div className="text-xs font-mono font-semibold text-[#1B3826]">
              {data.qrLabel || 'GOPCA Bharat QR / UPI Code'}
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
