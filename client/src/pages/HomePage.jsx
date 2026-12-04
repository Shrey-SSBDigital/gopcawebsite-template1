import React from 'react';
import { useSiteConfig } from '../context/SiteConfigContext';
import { Hero } from '../components/Hero';
import { StatsBanner } from '../components/StatsBanner';
import { AboutSection } from '../components/AboutSection';
import { CertificationStreams } from '../components/CertificationStreams';
import { OperatorRegistryPreview } from '../components/OperatorRegistryPreview';
import { TariffCalculator } from '../components/TariffCalculator';
import { DownloadsSection } from '../components/DownloadsSection';
import { CircularsSection } from '../components/CircularsSection';
import { ContactSection } from '../components/ContactSection';

const DEFAULT_ORDER = [
  'hero',
  'stats',
  'registry',
  'aboutFlow',
  'streams',
  'tariff',
  'downloads',
  'circulars',
  'contact'
];

export const HomePage = ({ onNavigate, onSelectOperator }) => {
  const { siteConfig } = useSiteConfig();
  const order = siteConfig?.homeSectionsOrder || DEFAULT_ORDER;
  const sections = siteConfig?.sections || {};

  const renderSection = (key) => {
    if (sections[key]?.visible === false) return null;
    switch (key) {
      case 'hero':
        return <Hero key={key} onNavigate={onNavigate} />;
      case 'stats':
        return <StatsBanner key={key} />;
      case 'registry':
        return <OperatorRegistryPreview key={key} onSelectOperator={onSelectOperator} />;
      case 'aboutFlow':
        return <AboutSection key={key} />;
      case 'streams':
        return <CertificationStreams key={key} />;
      case 'tariff':
        return <TariffCalculator key={key} />;
      case 'downloads':
        return <DownloadsSection key={key} />;
      case 'circulars':
        return <CircularsSection key={key} />;
      case 'contact':
        return <ContactSection key={key} />;
      default:
        return null;
    }
  };

  return <>{order.map((key) => renderSection(key))}</>;
};
