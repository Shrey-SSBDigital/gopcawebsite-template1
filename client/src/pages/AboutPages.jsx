import React from 'react';
import { AboutSubViews } from '../components/AboutSubViews';

export const AboutPages = ({ view, onNavigate }) => {
  return <AboutSubViews view={view} onNavigate={onNavigate} />;
};
