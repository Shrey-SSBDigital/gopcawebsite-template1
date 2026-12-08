import { createFileRoute } from '@tanstack/react-router';
import { ServicesPage } from '../../../pages/about/ServicesPage';

export const Route = createFileRoute('/_public/about/services')({
  component: ServicesPage
});
