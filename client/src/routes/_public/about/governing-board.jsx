import { createFileRoute } from '@tanstack/react-router';
import { GoverningBoardPage } from '../../../pages/about/GoverningBoardPage';

export const Route = createFileRoute('/_public/about/governing-board')({
  component: GoverningBoardPage
});
