import { ScreenPlaceholder } from '@/components/ui';
import { ROUTES } from '@/constants/routes';

export default function PosScreen() {
  return (
    <ScreenPlaceholder
      title="POS Checkout"
      routePath="/(tabs)/pos"
      phase="Phase 6"
      access="ADMIN & CASHIER"
      description="Barcode scanning, product search, cart management, CASH / ONLINE / CREDIT checkout, and receipt generation."
      actions={[
        { label: 'Open Barcode Scanner', href: ROUTES.SCANNER },
        { label: 'Open Invoices', href: ROUTES.INVOICES },
      ]}
    />
  );
}
