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
      default:
        return null;
    }
  };

  return <>{order.map((key) => renderSection(key))}</>;
};
