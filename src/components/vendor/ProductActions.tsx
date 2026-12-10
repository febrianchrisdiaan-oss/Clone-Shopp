// src/components/vendor/ProductActions.tsx
'use client';

import Link from 'next/link';
import { Edit, Copy, Trash2 } from 'lucide-react';
import { deleteProduct, duplicateProduct } from '@/actions/product-actions';
import { useRouter } from 'next/navigation';

interface ProductActionsProps {
  productId: string;
}

export default function ProductActions({ productId }: ProductActionsProps) {
  const router = useRouter();

  const handleDuplicate = async () => {
    try {
      await duplicateProduct(productId);
      router.refresh();
    } catch (err: any) {
      alert(`Gagal menduplikasi produk: ${err.message}`);
    }
  };

  const handleDelete = async () => {
    if (confirm("Are you sure you want to delete this product?")) {
      try {
        await deleteProduct(productId);
        router.refresh();
      } catch (err: any) {
        alert(`Gagal menghapus produk: ${err.message}`);
      }
    }
  };

  return (
    <div className="flex items-center justify-end space-x-1">
      {/* Tombol Duplicate */}
      <button 
        type="button" 
        onClick={handleDuplicate} 
        title="Duplicate" 
        className="p-1.5 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded cursor-pointer"
      >
        <Copy className="w-3.5 h-3.5" />
      </button>

      {/* Tombol Edit */}
      <Link 
        href={`/vendor/products/edit/${productId}`} 
        title="Edit"
        className="inline-block p-1.5 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded"
      >
        <Edit className="w-3.5 h-3.5" />
      </Link>

      {/* Tombol Delete */}
      <button 
        type="button" 
        onClick={handleDelete} 
        title="Delete" 
        className="p-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded cursor-pointer"
      >
        <Trash2 className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}