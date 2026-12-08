import { createFileRoute } from '@tanstack/react-router';
import { FaqPage } from '../../../pages/resources/FaqPage';

export const Route = createFileRoute('/_public/resources/faq')({
  component: FaqPage
});
