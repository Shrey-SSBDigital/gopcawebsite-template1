import { createFileRoute, redirect } from '@tanstack/react-router';

export const Route = createFileRoute('/_authenticated/cms/')({
  beforeLoad: () => {
    throw redirect({ to: '/cms/$tab', params: { tab: 'overview' } });
  }
});
