import { createFileRoute } from '@tanstack/react-router';
import { RtiPage } from '../../../pages/resources/RtiPage';

export const Route = createFileRoute('/_public/resources/rti')({
  component: RtiPage
});
