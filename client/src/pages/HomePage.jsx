import React from 'react';
import { Hero } from '../components/Hero';
import { StatsBanner } from '../components/StatsBanner';
import { AboutSection } from '../components/AboutSection';
import { CertificationStreams } from '../components/CertificationStreams';
import { OperatorRegistryPreview } from '../components/OperatorRegistryPreview';
import { TariffCalculator } from '../components/TariffCalculator';
import { DownloadsSection } from '../components/DownloadsSection';
import { CircularsSection } from '../components/CircularsSection';
import { ContactSection } from '../components/ContactSection';

export const HomePage = ({ onNavigate, onSelectOperator }) => {
  return (
    <>
      <Hero onNavigate={onNavigate} />
      <StatsBanner />
      <OperatorRegistryPreview onSelectOperator={onSelectOperator} />
      <AboutSection />
      <CertificationStreams />
      <TariffCalculator />
      <DownloadsSection />
      <CircularsSection />
      <ContactSection />
    </>
  );
};
