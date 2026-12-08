import { createFileRoute } from '@tanstack/react-router';
import { ActiveOperatorsPage } from '../../../pages/registers/ActiveOperatorsPage';

export const Route = createFileRoute('/_public/registers/operators')({
  component: ActiveOperatorsPage
});
