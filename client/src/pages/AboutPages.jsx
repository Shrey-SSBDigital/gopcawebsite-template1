import React from 'react';
import { AboutSubViews } from '../components/AboutSubViews';

export const AboutPages = ({ view, onNavigate, onOpenApply }) => {
  return (
    <AboutSubViews
      view={view}
      onNavigate={onNavigate}
      onOpenApply={() => onOpenApply()}
    />
  );
};
