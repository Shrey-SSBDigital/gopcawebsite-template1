import { createFileRoute } from '@tanstack/react-router';
import { DownloadsPage } from '../../pages/ResourcesPage';

export const Route = createFileRoute('/_public/documents')({
  component: DownloadsPage
});
