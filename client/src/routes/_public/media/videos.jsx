import { createFileRoute } from '@tanstack/react-router';
import { VideosPage } from '../../../pages/media/VideosPage';

export const Route = createFileRoute('/_public/media/videos')({
  component: VideosPage
});
