import { useLocalSearchParams } from 'expo-router';

import { ScreenPlaceholder } from '@/components/ui';

export default function InvoiceDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const invoiceId = id ?? '21';

  return (
    <ScreenPlaceholder
      title={`Invoice #${invoiceId}`}
      routePath={`/invoices/${invoiceId}`}
      phase="Phase 6"
      access="ADMIN & CASHIER"
      description="Printable/shareable invoice receipt with invoiceNumber, itemized unitPrice × quantity, paymentMode, cashier, and customer details."
    />
  );
}
