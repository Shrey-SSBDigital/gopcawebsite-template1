import { createFileRoute } from '@tanstack/react-router';
import { HomePage } from '../../pages/HomePage';
import { useAppModals } from '../__root';

function HomeRoute() {
  const { setSelectedOperator } = useAppModals();
  return <HomePage onSelectOperator={setSelectedOperator} />;
}

export const Route = createFileRoute('/_public/')({
  component: HomeRoute
});
