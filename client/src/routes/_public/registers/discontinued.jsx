import { createFileRoute } from '@tanstack/react-router';
import { DiscontinuedOperatorsPage } from '../../../pages/registers/DiscontinuedOperatorsPage';

export const Route = createFileRoute('/_public/registers/discontinued')({
  component: DiscontinuedOperatorsPage
});
