import { createFileRoute } from '@tanstack/react-router';
import { CMSPage } from '../../../pages/CMSPage';

export const Route = createFileRoute('/_authenticated/cms/$tab')({
  component: CMSPage
});
