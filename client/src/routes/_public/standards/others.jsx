import { createFileRoute } from '@tanstack/react-router';
import { OtherStandardsPage } from '../../../pages/standards/OtherStandardsPage';

export const Route = createFileRoute('/_public/standards/others')({
  component: OtherStandardsPage
});
