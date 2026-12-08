import { createFileRoute } from '@tanstack/react-router';
import { SetPasswordPage } from '../../pages/SetPasswordPage';

export const Route = createFileRoute('/(auth)/reset-password')({
  component: SetPasswordPage
});
