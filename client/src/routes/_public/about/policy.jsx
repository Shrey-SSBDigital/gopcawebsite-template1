import { createFileRoute } from '@tanstack/react-router';
import { PolicyPage } from '../../../pages/about/PolicyPage';

export const Route = createFileRoute('/_public/about/policy')({
  component: PolicyPage
});
