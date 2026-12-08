import { createFileRoute } from '@tanstack/react-router';
import { PaymentQrPage } from '../../../pages/resources/PaymentQrPage';

export const Route = createFileRoute('/_public/resources/payment-qr')({
  component: PaymentQrPage
});
