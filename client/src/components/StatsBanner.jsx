import React from 'react';
import { useSiteConfig } from '../context/SiteConfigContext';
import { Reveal } from './common/Reveal';

export const StatsBanner = ({ stats = [] }) => {
  const { siteConfig } = useSiteConfig();
  const displayStats = siteConfig?.sections?.stats?.items || stats;

  return (
    <section className="bg-[#1B3826] text-white py-10 border-y border-[#264A34] relative overflow-hidden">
      {/* Background Subtle Accent */}
      <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#D4A373_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-5">
          {displayStats.map((item, idx) => {
            const valText = String(item.value ?? '');
            const isLongValue = valText.length > 7;
            return (
              <Reveal
                key={idx}
                variant="up"
                delay={idx * 100}
                className="min-w-0 p-5 rounded-2xl border border-white/10 bg-white/[0.02] hover:bg-white/[0.06] hover:border-[#D4A373]/40 transition-all duration-300"
              >
                <div className="w-8 h-0.5 bg-[#D4A373]/70 mb-2.5 rounded-full"></div>
                <div className="text-[11px] uppercase tracking-wider text-[#D4A373] font-semibold mb-1.5">
                  {item.label}
                </div>
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 min-w-0">
                  <span
                    className={`font-medium tracking-tight text-white font-mono tabular-nums break-words ${
                      isLongValue
                        ? 'text-2xl sm:text-[26px] xl:text-[28px]'
                        : 'text-3xl sm:text-4xl xl:text-5xl'
                    }`}
                  >
                    {item.value}
                  </span>
                  {item.unit && (
                    <span className="text-xs text-[#A8BEAF] font-medium whitespace-nowrap">
                      {item.unit}
                    </span>
                  )}
                </div>
                <div className="text-xs text-[#BED1C4] mt-2 leading-snug">
                  {item.context}
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
};
