import { createFileRoute } from '@tanstack/react-router';
import { CertificationPage } from '../../pages/CertificationPage';

export const Route = createFileRoute('/_public/certification')({
  component: CertificationPage
});
