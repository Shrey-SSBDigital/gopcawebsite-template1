import React, { useState, useEffect } from 'react';
import { useSiteConfig } from '../context/SiteConfigContext';
import { api } from '../services/api';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { Hero } from '../components/Hero';
import { StatsBanner } from '../components/StatsBanner';
import { AboutSection } from '../components/AboutSection';
import { CertificationStreams } from '../components/CertificationStreams';
import { OperatorRegistryPreview } from '../components/OperatorRegistryPreview';
import { TariffCalculator } from '../components/TariffCalculator';
import { DownloadsSection } from '../components/DownloadsSection';
import { ContactSection } from '../components/ContactSection';

const DEFAULT_ORDER = [
  'hero',
  'stats',
  'registry',
  'aboutFlow',
  'streams',
  'tariff',
  'downloads',
  'contact'
];

export const HomePage = ({ onSelectOperator }) => {
  const { siteConfig } = useSiteConfig();
  const [homeData, setHomeData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.getHomeData()
      .then((res) => {
        setHomeData(res || {});
      })
      .catch(() => {
        setHomeData({});
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  if (loading) {
    return <LoadingSpinner fullScreen message="Loading portal data..." />;
  }

  const order = siteConfig?.homeSectionsOrder || DEFAULT_ORDER;
  const sections = siteConfig?.sections || {};

  const renderSection = (key) => {
    if (sections[key]?.visible === false) return null;
    switch (key) {
      case 'hero':
        return <Hero key={key} initialBanners={homeData?.banners || []} />;
      case 'stats':
        return <StatsBanner key={key} stats={homeData?.stats || []} />;
      case 'registry':
        return (
          <OperatorRegistryPreview
            key={key}
            onSelectOperator={onSelectOperator}
            initialOperators={homeData?.operators || []}
            initialIcs={homeData?.ics || []}
          />
        );
      case 'aboutFlow':
        return <AboutSection key={key} procedurePhases={homeData?.procedurePhases || []} />;
      case 'streams':
        return <CertificationStreams key={key} streams={homeData?.streams || []} />;
      case 'tariff':
        return <TariffCalculator key={key} feeStructure={homeData?.feeStructure || {}} />;
      case 'downloads':
        return <DownloadsSection key={key} initialDownloads={homeData?.downloads || []} />;
      case 'contact':
        return <ContactSection key={key} />;
      default: {
        const custom = sections[key];
        if (!custom || (!custom.isCustom && !key.startsWith('custom-'))) return null;
        return (
          <section key={key} className="py-16 sm:py-20 bg-[#FAF8F5] border-b border-[#E3DBD0]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
              <div className="max-w-3xl space-y-2">
                {custom.eyebrow && (
                  <div className="text-xs uppercase tracking-[0.2em] text-[#8C6D37] font-semibold">
                    {custom.eyebrow}
                  </div>
                )}
                {custom.title && (
                  <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#17221A] leading-tight">
                    {custom.title}
                  </h2>
                )}
                {custom.paragraph && (
                  <p className="text-sm sm:text-base text-[#47544B] leading-relaxed">
                    {custom.paragraph}
                  </p>
                )}
              </div>
              {Array.isArray(custom.cards) && custom.cards.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {custom.cards.map((card, cIdx) => (
                    <div key={cIdx} className="bg-white rounded-3xl border border-[#D5CEBF] p-6 shadow-sm space-y-2">
                      {card.title && (
                        <h3 className="font-serif text-xl font-bold text-[#18231C]">{card.title}</h3>
                      )}
                      {card.description && (
                        <p className="text-xs sm:text-sm text-[#4E5C52] leading-relaxed">{card.description}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        );
      }
    }
  };

  return <>{order.map((key) => renderSection(key))}</>;
};
