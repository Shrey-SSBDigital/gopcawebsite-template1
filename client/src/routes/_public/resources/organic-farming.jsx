import { createFileRoute } from '@tanstack/react-router';
import { OrganicFarmingPage } from '../../../pages/resources/OrganicFarmingPage';

export const Route = createFileRoute('/_public/resources/organic-farming')({
  component: OrganicFarmingPage
});
