// src/app/vendor/products/pending/page.tsx
import ProductTable from '@/components/vendor/ProductTable';

export default async function PendingProductsPage() {
  return (
    <div className="space-y-6">
      <ProductTable title="Pending Products" statusFilter="pending" />
    </div>
  );
}