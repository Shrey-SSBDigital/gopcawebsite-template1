import { createFileRoute } from '@tanstack/react-router';
import { IcsCircularPage } from '../../../pages/resources/IcsCircularPage';

export const Route = createFileRoute('/_public/resources/ics-circular')({
  component: IcsCircularPage
});
