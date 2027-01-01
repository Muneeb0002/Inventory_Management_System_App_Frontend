import { router } from 'expo-router';

import { ScreenPlaceholder } from '@/components/ui';

export default function ScannerScreen() {
  return (
    <ScreenPlaceholder
      title="Barcode Scanner"
      routePath="/scanner"
      phase="Phase 4"
      access="ADMIN & CASHIER"
      description="Reusable expo-camera barcode scanner modal used by POS checkout, Inventory search, and Add/Edit Product forms."
      actions={[
        {
          label: 'Close Scanner',
          variant: 'secondary',
          onPress: () => router.back(),
        },
      ]}
    />
  );
}
