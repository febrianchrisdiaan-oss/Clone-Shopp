// src/app/vendor/products/drafts/page.tsx
import ProductTable from '@/components/vendor/ProductTable';

export default function DraftsPage() {
  return <ProductTable title="Drafts" statusFilter="draft" />;
}