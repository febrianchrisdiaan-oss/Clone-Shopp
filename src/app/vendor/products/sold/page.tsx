// src/app/vendor/products/sold/page.tsx
import ProductTable from '@/components/vendor/ProductTable';

export default function SoldProductsPage() {
  return <ProductTable title="Sold Products" statusFilter="sold" />;
}