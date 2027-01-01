import { router, useLocalSearchParams } from 'expo-router';

import { AdminGuard } from '@/components/auth';
import { ProductForm } from '@/components/inventory';
import { EmptyState, Screen } from '@/components/ui';
import { useInventoryStore } from '@/store';

export default function EditProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const products = useInventoryStore((state) => state.products);
  const product = products.find((p) => p.id === Number(id));

  return (
    <AdminGuard>
      {product ? (
        <ProductForm mode="edit" initialProduct={product} />
      ) : (
        <Screen edges={['left', 'right', 'bottom']}>
          <EmptyState
            icon="cube-outline"
            title="Product Not Found"
            description="Could not find the product you are trying to edit."
            actionLabel="Go Back"
            onAction={() => router.back()}
          />
        </Screen>
      )}
    </AdminGuard>
  );
}
