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

export const HomePage = ({ onOpenApply, onNavigate, onSelectOperator }) => {
  return (
    <>
      <Hero onOpenApply={() => onOpenApply()} onNavigate={onNavigate} />
      <StatsBanner />
      <AboutSection />
      <CertificationStreams onSelectStream={(scope) => onOpenApply(scope)} />
      <OperatorRegistryPreview onSelectOperator={onSelectOperator} />
      <TariffCalculator onPreFillApply={(scope, area) => onOpenApply(scope, area)} />
      <DownloadsSection />
      <CircularsSection />
      <ContactSection />
    </>
  );
};
