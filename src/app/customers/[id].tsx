import { useLocalSearchParams } from 'expo-router';

import { ScreenPlaceholder } from '@/components/ui';
import { ROUTES } from '@/constants/routes';

export default function CustomerDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const customerId = id ?? '5';

  return (
    <ScreenPlaceholder
      title={`Customer #${customerId}`}
      routePath={`/customers/${customerId}`}
      phase="Phase 6"
      access="ADMIN & CASHIER"
      description="Customer contact info, pending creditBalance, and Admin-only credit repayment action (positive amount <= balance, max 2 decimals)."
      actions={[{ label: 'View Invoices', href: ROUTES.INVOICES }]}
    />
  );
}
