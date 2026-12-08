import { createFileRoute, redirect } from '@tanstack/react-router';

export const Route = createFileRoute('/_public/downloads')({
  beforeLoad: () => {
    throw redirect({ to: '/documents' });
  }
});
