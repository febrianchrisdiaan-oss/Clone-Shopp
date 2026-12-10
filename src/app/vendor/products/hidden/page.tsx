// src/app/vendor/products/hidden/page.tsx
import ProductTable from '@/components/vendor/ProductTable';

export default function HiddenProductsPage() {
  return (
    <div className="space-y-6">
      <ProductTable title="Hidden Products" statusFilter="hidden" />
    </div>
  );
}