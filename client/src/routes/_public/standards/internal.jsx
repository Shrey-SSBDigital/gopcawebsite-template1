import { createFileRoute } from '@tanstack/react-router';
import { InternalStandardPage } from '../../../pages/standards/InternalStandardPage';

export const Route = createFileRoute('/_public/standards/internal')({
  component: InternalStandardPage
});
