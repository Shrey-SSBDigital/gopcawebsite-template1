import { createFileRoute } from '@tanstack/react-router';
import { InspectionPlanPage } from '../../../pages/registers/InspectionPlanPage';

export const Route = createFileRoute('/_public/registers/inspection-plan')({
  component: InspectionPlanPage
});
