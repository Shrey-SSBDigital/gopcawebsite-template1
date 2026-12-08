import { createFileRoute } from '@tanstack/react-router';
import { NpopStandardPage } from '../../../pages/standards/NpopStandardPage';

export const Route = createFileRoute('/_public/standards/npop')({
  component: NpopStandardPage
});
