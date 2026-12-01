import React from 'react';
import { MediaGallery } from '../components/MediaGallery';

export const MediaPage = ({ mediaType, onNavigate }) => {
  return <MediaGallery mediaType={mediaType} onNavigate={onNavigate} />;
};
