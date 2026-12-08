import { createFileRoute } from '@tanstack/react-router';
import { PublicLayout } from '../layouts/PublicLayout';
import { useAppModals } from './__root';

function PublicLayoutRoute() {
  const { handleOpenAdminCMS } = useAppModals();
  return <PublicLayout onOpenAdminCMS={handleOpenAdminCMS} />;
}

export const Route = createFileRoute('/_public')({
  component: PublicLayoutRoute
});
