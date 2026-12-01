import React from 'react';
import { DownloadsSection } from '../components/DownloadsSection';
import { ContactSection } from '../components/ContactSection';
import { InfoSubViews } from '../components/InfoSubViews';

export const DownloadsPage = () => (
  <div className="py-8">
    <DownloadsSection />
  </div>
);

export const ContactPage = () => (
  <div className="py-8">
    <ContactSection />
  </div>
);

export const ResourcesPage = ({ pageType, onNavigate, onOpenApply }) => (
  <InfoSubViews
    pageType={pageType}
    onNavigate={onNavigate}
    onOpenApply={() => onOpenApply()}
  />
);
