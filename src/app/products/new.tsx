import { AdminGuard } from '@/components/auth';
import { ProductForm } from '@/components/inventory';

export default function NewProductScreen() {
  return (
    <AdminGuard>
      <ProductForm mode="create" />
    </AdminGuard>
  );
}
