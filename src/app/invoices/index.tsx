import { ScreenPlaceholder } from '@/components/ui';
import { ROUTES } from '@/constants/routes';

export default function InvoicesScreen() {
  return (
    <ScreenPlaceholder
      title="Invoices"
      routePath="/invoices"
      phase="Phase 6"
      access="ADMIN & CASHIER"
      description="History of CASH, ONLINE, and CREDIT POS invoices with invoice number, cashier, customer, and total amount."
      actions={[
        {
          label: 'Sample Invoice Receipt (#21)',
          href: ROUTES.invoiceDetail(21),
        },
      ]}
    />
  );
}
