import { createFileRoute } from '@tanstack/react-router';
import { TerminatedOperatorsPage } from '../../../pages/registers/TerminatedOperatorsPage';

export const Route = createFileRoute('/_public/registers/terminated')({
  component: TerminatedOperatorsPage
});
