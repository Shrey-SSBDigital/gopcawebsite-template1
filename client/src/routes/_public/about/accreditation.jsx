import { createFileRoute } from '@tanstack/react-router';
import { AccreditationPage } from '../../../pages/about/AccreditationPage';

export const Route = createFileRoute('/_public/about/accreditation')({
  component: AccreditationPage
});
