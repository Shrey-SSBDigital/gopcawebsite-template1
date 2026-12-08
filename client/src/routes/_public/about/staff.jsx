import { createFileRoute } from '@tanstack/react-router';
import { StaffPage } from '../../../pages/about/StaffPage';

export const Route = createFileRoute('/_public/about/staff')({
  component: StaffPage
});
