// src/app/(shop)/products/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import ProductCard from '@/components/product/ProductCard';
import { Filter, SlidersHorizontal } from 'lucide-react';
import Link from 'next/link';

// 1. Buat instance supabase di luar komponen agar stabil
const supabase = createClient();

export default function AllProductsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        setError(null);

        // Ambil data produk
        const { data: prodData, error: prodErr } = await supabase
          .from('products')
          .select('*')
          .order('created_at', { ascending: false });

        if (prodErr) throw prodErr;

        // Ambil data kategori
        const { data: catData, error: catErr } = await supabase
          .from('categories')
          .select('*');

        if (catErr) throw catErr;

        // Ambil profil vendor secara terpisah
        let formatted = prodData || [];
        if (prodData && prodData.length > 0) {
          const vendorIds = Array.from(new Set(prodData.map(p => p.vendor_id).filter(Boolean)));
          
          if (vendorIds.length > 0) {
            const { data: profilesData } = await supabase
              .from('profiles')
              .select('id, store_name, username')
              .in('id', vendorIds);

            if (profilesData) {
              const profilesMap = profilesData.reduce((acc, profile) => {
                acc[profile.id] = profile;
                return acc;
              }, {} as Record<string, any>);

              formatted = prodData.map(product => {
                const profile = product.vendor_id ? profilesMap[product.vendor_id] : null;
                return {
                  ...product,
                  brandName: profile?.store_name || profile?.username || 'Vendor'
                };
              });
            }
          }
        }

        setProducts(formatted);
        setCategories(catData || []);
      } catch (err: any) {
        console.error("Gagal memuat produk:", err.message);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []); // <--- Dependency array kosong agar hanya berjalan sekali saat mount

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 pb-28">
      {/* Header Halaman */}
      <div className="mb-6 border-b border-gray-200 pb-3 flex items-center justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-gray-900 uppercase tracking-wide">
            Semua Produk
          </h1>
          <p className="text-xs text-gray-500 mt-1">Jelajahi ribuan produk pilihan dari berbagai vendor terpercaya.</p>
        </div>
        <div className="text-xs font-medium text-gray-600 bg-white border border-gray-200 px-3 py-1.5 rounded-lg shadow-2xs">
          Total: <span className="font-bold text-blue-600">{products.length}</span> Produk
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 text-red-600 text-xs font-bold rounded-xl border border-red-100">
          Gagal memuat data: {error}
        </div>
      )}

      {/* Layout Utama */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Sidebar Filter Kategori */}
        <aside className="hidden lg:block space-y-6">
          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs space-y-4">
            <h3 className="text-sm font-bold text-gray-900 flex items-center space-x-2 border-b border-gray-100 pb-2">
              <Filter className="w-4 h-4 text-blue-600" />
              <span>Kategori Produk</span>
            </h3>
            <div className="space-y-1.5">
              <Link href="/products" className="block text-xs font-semibold text-blue-600 py-1 px-2 bg-blue-50 rounded-md">
                Semua Kategori
              </Link>
              {categories.map((cat) => (
                <Link 
                  key={cat.id} 
                  href={`/category/${cat.slug}`} 
                  className="block text-xs text-gray-600 hover:text-blue-600 hover:bg-gray-50 py-1.5 px-2 rounded-md transition-colors"
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs space-y-3">
            <h3 className="text-sm font-bold text-gray-900 flex items-center space-x-2 border-b border-gray-100 pb-2">
              <SlidersHorizontal className="w-4 h-4 text-blue-600" />
              <span>Rentang Harga</span>
            </h3>
            <div className="flex items-center space-x-2">
              <input type="number" placeholder="Min" className="w-full text-xs p-2 border border-gray-200 rounded-md outline-none" />
              <span className="text-gray-400">-</span>
              <input type="number" placeholder="Max" className="w-full text-xs p-2 border border-gray-200 rounded-md outline-none" />
            </div>
            <button className="w-full bg-gray-900 hover:bg-blue-600 text-white text-xs font-bold py-2 rounded-md transition-colors cursor-pointer">
              Terapkan Filter
            </button>
          </div>
        </aside>

        {/* Bagian Grid Produk */}
        <div className="lg:col-span-3">
          {loading ? (
            <div className="text-center py-24 bg-white rounded-2xl border border-gray-200 text-gray-400 text-xs font-medium">
              Memuat daftar produk...
            </div>
          ) : products.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
              {products.map((product: any) => (
                <ProductCard 
                  key={product.id}
                  id={product.id}
                  title={product.title}
                  price={product.price}
                  imageUrl={product.image_url}
                  brandName={product.brandName}
                  vendorId={product.vendor_id}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-16 bg-white rounded-xl border border-dashed border-gray-300">
              <p className="text-sm text-gray-500">Belum ada produk yang tersedia saat ini.</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}