import { createFileRoute } from '@tanstack/react-router';
import { SuspendedOperatorsPage } from '../../../pages/registers/SuspendedOperatorsPage';

export const Route = createFileRoute('/_public/registers/suspended')({
  component: SuspendedOperatorsPage
});
