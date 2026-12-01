import React from 'react';
import { StandardsView } from '../components/StandardsView';

export const StandardsPage = ({ standardType, onNavigate }) => {
  return <StandardsView standardType={standardType} onNavigate={onNavigate} />;
};
