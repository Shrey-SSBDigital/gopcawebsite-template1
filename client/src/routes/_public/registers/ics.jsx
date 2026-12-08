import { createFileRoute } from '@tanstack/react-router';
import { ActiveIcsPage } from '../../../pages/registers/ActiveIcsPage';

export const Route = createFileRoute('/_public/registers/ics')({
  component: ActiveIcsPage
});
