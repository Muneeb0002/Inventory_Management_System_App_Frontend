import { ScreenPlaceholder } from '@/components/ui';
import { ROUTES } from '@/constants/routes';

export default function CustomersScreen() {
  return (
    <ScreenPlaceholder
      title="Customers & Credit"
      routePath="/(tabs)/customers"
      phase="Phase 6"
      access="ADMIN & CASHIER"
      description="Searchable customer list, add customer, and pending credit highlights. Credit repayment is Admin-only on Customer Details."
      actions={[
        {
          label: 'Sample Customer Detail (#5)',
          href: ROUTES.customerDetail(5),
        },
      ]}
    />
  );
}
