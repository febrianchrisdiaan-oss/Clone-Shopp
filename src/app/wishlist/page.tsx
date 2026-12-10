// src/app/wishlist/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import Link from 'next/link';
import { Heart, Star, ShoppingCart, Trash2 } from 'lucide-react';

export default function WishlistPage() {
  const [wishlistItems, setWishlistItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    async function fetchWishlist() {
      try {
        const { data: { user }, error: authError } = await supabase.auth.getUser();
        if (authError || !user) {
          setLoading(false);
          return;
        }

        // Ambil data wishlist user yang sedang login beserta data produknya
        // Pastikan tabel wishlist Anda bernama 'wishlists' dengan relasi ke 'products'
        const { data, error } = await supabase
          .from('wishlists')
          .select(`
            id,
            product_id,
            products (
              id,
              title,
              price,
              image_url,
              category
            )
          `)
          .eq('user_id', user.id);

        if (!error && data) {
          setWishlistItems(data);
        }
      } catch (err) {
        console.error('Error fetching wishlist:', err);
      } finally {
        setLoading(false);
      }
    }

    fetchWishlist();
  }, [supabase]);

  // Fungsi untuk menghapus item dari wishlist
  const removeFromWishlist = async (wishlistId: string) => {
    const { error } = await supabase
      .from('wishlists')
      .delete()
      .eq('id', wishlistId);

    if (!error) {
      setWishlistItems(prev => prev.filter(item => item.id !== wishlistId));
    } else {
      alert('Gagal menghapus item dari wishlist.');
    }
  };

  if (loading) {
    return <div className="p-12 text-center text-gray-400">Memuat wishlist Anda...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      {/* Breadcrumb */}
      <div className="text-xs text-gray-400 space-x-2">
        <Link href="/" className="hover:underline">Home</Link>
        <span>/</span>
        <span className="text-gray-700 font-medium">Wishlist</span>
      </div>

      {/* Judul Halaman */}
      <h1 className="text-2xl font-black text-gray-900">Wishlist</h1>

      {/* Grid Produk Wishlist */}
      {wishlistItems.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {wishlistItems.map((item) => {
            const product = item.products;
            if (!product) return null;

            return (
              <div 
                key={item.id} 
                className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-2xs hover:shadow-md transition-shadow flex flex-col group relative"
              >
                {/* Gambar Produk */}
                <div className="w-full h-44 bg-gray-100 relative overflow-hidden">
                  <img 
                    src={product.image_url || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30'} 
                    alt={product.title} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  {/* Tombol Hapus / Hati Aktif */}
                  <button 
                    onClick={() => removeFromWishlist(item.id)}
                    className="absolute top-2 right-2 w-8 h-8 bg-white/90 hover:bg-white rounded-full flex items-center justify-center text-rose-500 shadow-sm cursor-pointer transition-transform active:scale-95"
                    title="Hapus dari Wishlist"
                  >
                    <Heart className="w-4 h-4 fill-rose-500" />
                  </button>
                </div>

                {/* Informasi Produk */}
                <div className="p-3 flex flex-col flex-grow justify-between space-y-2">
                  <div className="space-y-1">
                    <Link href={`/products/${product.id}`} className="block">
                      <p className="text-xs font-bold text-gray-900 line-clamp-2 hover:text-teal-600 transition-colors">
                        {product.title}
                      </p>
                    </Link>
                    <p className="text-[11px] text-gray-400">Admin / Store</p>

                    {/* Rating Bintang tiruan */}
                    <div className="flex items-center space-x-0.5 text-amber-400 pt-0.5">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="w-3 h-3 fill-amber-400" />
                      ))}
                    </div>
                  </div>

                  {/* Harga & Aksi */}
                  <div className="pt-2 border-t border-gray-100 flex items-center justify-between">
                    <span className="text-sm font-black text-gray-900">
                      ${product.price ? product.price.toFixed(2) : '0.00'}
                    </span>
                    <span className="text-[10px] text-gray-400 flex items-center gap-1">
                      <Heart className="w-3 h-3 text-rose-500 fill-rose-500" /> 1
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-200 p-16 text-center space-y-4">
          <div className="w-16 h-16 bg-rose-50 text-rose-500 rounded-full flex items-center justify-center mx-auto">
            <Heart className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-gray-900">Wishlist Anda Masih Kosong</h2>
            <p className="text-xs text-gray-500">Simpan produk favorit Anda dengan menekan ikon hati pada halaman produk.</p>
          </div>
          <Link 
            href="/" 
            className="inline-block bg-teal-500 hover:bg-teal-600 text-white font-bold text-xs px-6 py-2.5 rounded-lg transition-colors shadow-xs"
          >
            Mulai Belanja
          </Link>
        </div>
      )}
    </div>
  );
}