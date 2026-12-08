import { createFileRoute } from '@tanstack/react-router';
import { PhotosPage } from '../../../pages/media/PhotosPage';

export const Route = createFileRoute('/_public/media/photos')({
  component: PhotosPage
});
