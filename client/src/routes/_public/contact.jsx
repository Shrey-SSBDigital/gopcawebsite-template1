import { createFileRoute } from '@tanstack/react-router';
import { ContactPage } from '../../pages/ResourcesPage';

export const Route = createFileRoute('/_public/contact')({
  component: ContactPage
});
