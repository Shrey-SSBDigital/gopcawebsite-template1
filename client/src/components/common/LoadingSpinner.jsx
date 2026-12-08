import React from 'react';
import { useSiteConfig } from '../../context/SiteConfigContext';

export const LoadingSpinner = ({ message = 'Loading...', fullScreen = false }) => {
  const { siteConfig } = useSiteConfig();
  const branding = siteConfig?.branding || {};

  if (!fullScreen) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-14 px-4 text-center">
        <div className="relative">
          <div
            className="absolute -inset-2 rounded-full border-2 border-dashed border-[#8C6D37]/40 animate-spin"
            style={{ animationDuration: '12s' }}
          ></div>
          <div
            className="absolute -inset-3.5 rounded-full border border-[#1B3826]/15 animate-spin"
            style={{ animationDuration: '20s', animationDirection: 'reverse' }}
          ></div>
          <div className="relative w-14 h-14 rounded-full bg-white p-1.5 shadow-md border border-[#DFD8CC] flex items-center justify-center">
            <img
              src={branding.logoUrl || '/images/gopca_logo.png'}
              alt={branding.fullName || 'GOPCA Official Logo'}
              className="w-full h-full object-contain rounded-full animate-pulse"
              style={{ animationDuration: '2.5s' }}
            />
          </div>
        </div>
        <p className="text-xs font-medium tracking-wide text-[#526055]">{message}</p>
      </div>
    );
  }

  return (
    <div
      aria-live="polite"
      aria-label="Loading GOPCA Portal"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#FAF8F5]"
    >
      <div className="absolute inset-0 bg-[radial-gradient(#EDE7DC_1px,transparent_1px)] [background-size:20px_20px] opacity-60 pointer-events-none"></div>

      <div className="relative z-10 flex flex-col items-center px-4 text-center max-w-md w-full">
        <div className="relative mb-6">
          <div
            className="absolute -inset-2.5 rounded-full border-2 border-dashed border-[#8C6D37]/40 animate-spin"
            style={{ animationDuration: '12s' }}
          ></div>
          <div
            className="absolute -inset-5 rounded-full border border-[#1B3826]/15 animate-spin"
            style={{ animationDuration: '20s', animationDirection: 'reverse' }}
          ></div>

          <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-white p-2 shadow-xl border border-[#DFD8CC] flex items-center justify-center">
            <img
              src={branding.logoUrl || '/images/gopca_logo.png'}
              alt={branding.fullName || 'GOPCA Official Logo'}
              className="w-full h-full object-contain rounded-full animate-pulse"
              style={{ animationDuration: '2.5s' }}
            />
          </div>
        </div>

        <h2 className="font-serif text-2xl sm:text-3xl font-medium text-[#17221A] tracking-tight leading-snug">
          {branding.fullName || 'Gujarat Organic Products Certification Agency'}
        </h2>

        <div className="text-[11px] sm:text-xs font-semibold text-[#8C6D37] uppercase tracking-[0.2em] mt-2 font-sans">
          {branding.loaderSubtitle || 'GOPCA · Government of Gujarat'}
        </div>

        <div className="w-64 sm:w-72 h-1.5 bg-[#E5DFD4] rounded-full overflow-hidden mt-7 relative shadow-inner">
          <div
            className="h-full bg-gradient-to-r from-[#1B3826] via-[#2D5A3C] to-[#8C6D37] rounded-full"
            style={{ animation: 'gopcaPreload 1.2s infinite ease-in-out' }}
          ></div>
        </div>

        <div className="text-[11px] text-[#556358] font-sans mt-2.5">
          {message}
        </div>

        <div className="text-[10px] text-[#7E8C82] font-sans mt-8 text-center leading-relaxed">
          Department of Agriculture, Farmers Welfare &amp; Co-operation
          <br />
          Societies Registration Act, 1860 · Government of Gujarat
        </div>
      </div>
    </div>
  );
};
