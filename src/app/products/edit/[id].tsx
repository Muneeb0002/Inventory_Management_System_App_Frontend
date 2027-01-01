import { useLocalSearchParams } from 'expo-router';

import { ScreenPlaceholder } from '@/components/ui';

export default function EditProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const productId = id ?? '10';

  return (
    <ScreenPlaceholder
      title={`Edit Product #${productId}`}
      routePath={`/products/edit/${productId}`}
      phase="Phase 4"
      access="ADMIN"
      description="Update product details and prices. currentStock cannot be modified here — use Stock In or Adjust Stock."
    />
  );
}
