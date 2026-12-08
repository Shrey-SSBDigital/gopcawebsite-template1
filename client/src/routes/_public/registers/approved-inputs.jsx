import { createFileRoute } from '@tanstack/react-router';
import { ApprovedInputsPage } from '../../../pages/registers/ApprovedInputsPage';

export const Route = createFileRoute('/_public/registers/approved-inputs')({
  component: ApprovedInputsPage
});
