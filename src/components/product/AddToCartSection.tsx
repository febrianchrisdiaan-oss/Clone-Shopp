// src/components/product/AddToCartSection.tsx
'use client';

import { useState } from 'react';
import { ShoppingCart, Heart, Minus, Plus, X, Check } from 'lucide-react';
import Link from 'next/link';
import { addToCart } from '@/actions/cart';

export default function AddToCartSection({ product, isMember, userRole, vendorProducts }: any) {
  const [quantity, setQuantity] = useState(1);
  const [showCartModal, setShowCartModal] = useState(false);
  const [isAdding, setIsAdding] = useState(false);

  const handleAddToCart = async () => {
    // 1. CEK AWAL: Pastikan tombol benar-benar bereaksi saat diklik
    alert("1. Tombol Add to Cart diklik! Mengecek status login...");
    console.log("Status Member:", isMember, "Role:", userRole);

    if (!isMember) {
      alert('Anda harus login sebagai member untuk menambahkan produk ke keranjang.');
      return;
    }

    try {
      setIsAdding(true);
      
      // 2. CEK SEBELUM SERVER: Pastikan fungsi siap mengirim data ke backend
      alert(`2. Mengirim data ke server...\nID Produk: ${product.id}\nQty: ${quantity}`);
      console.log("Memanggil Server Action addToCart...");

      // Mengeksekusi Server Action
      const result = await addToCart(product.id, quantity);
      
      setIsAdding(false);
      console.log("Respons Server:", result);

      // 3. CEK HASIL SERVER: Tangkap jika ada pesan error dari backend Supabase
      if (result?.error) {
        alert(`3. SERVER ERROR: Gagal memproses.\nPesan: ${result.error}`);
        return;
      }

      // 4. CEK SUKSES: Jika sampai sini, backend 100% berhasil
      alert("4. SERVER SUKSES! Membuka modal hijau...");
      setShowCartModal(true);

    } catch (err: any) {
      setIsAdding(false);
      console.error("Client Error AddToCart:", err);
      alert(`3. FATAL ERROR: Koneksi ke server terputus.\nDetail: ${err.message}`);
    }
  };

  return (
    <>
      {/* MODAL SUCCESS ADD TO CART */}
      {showCartModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs px-4">
          <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl border border-gray-100 overflow-hidden relative animate-in fade-in zoom-in-95 duration-150">
            
            <button 
              onClick={() => setShowCartModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-700 p-1.5 rounded-full hover:bg-gray-100 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="p-6 space-y-6">
              <div className="flex items-center space-x-2 text-emerald-600 font-bold text-sm">
                <Check className="w-5 h-5 bg-emerald-100 rounded-full p-0.5" />
                <span>Product successfully added to your cart!</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center border-b border-gray-100 pb-6">
                <div className="flex items-center space-x-4">
                  <div className="w-20 h-20 bg-gray-100 rounded-xl overflow-hidden border border-gray-200 shrink-0">
                    <img src={product.image_url} alt={product.title} className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-gray-900 line-clamp-2">{product.title}</h4>
                    <span className="text-sm font-black text-gray-900 mt-1 block">${(Number(product.price) * quantity).toFixed(2)}</span>
                  </div>
                </div>

                <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 text-xs space-y-2">
                  <div className="flex justify-between text-gray-500 font-medium">
                    <span>Product cart summary:</span>
                  </div>
                  <div className="flex justify-between text-gray-700">
                    <span>Quantity:</span>
                    <span className="font-bold">{quantity}</span>
                  </div>
                  <div className="flex justify-between text-gray-700">
                    <span>Subtotal:</span>
                    <span className="font-bold text-gray-900">${(Number(product.price) * quantity).toFixed(2)}</span>
                  </div>

                  <div className="pt-2 space-y-2">
                    <Link 
                      href="/cart" 
                      className="block w-full bg-teal-500 hover:bg-teal-600 text-white font-bold text-center py-2.5 rounded-lg transition-colors shadow-xs"
                    >
                      View Cart
                    </Link>
                    <Link 
                      href="/checkout" 
                      className="block w-full border border-gray-300 hover:bg-gray-100 text-gray-800 font-bold text-center py-2.5 rounded-lg transition-colors"
                    >
                      Checkout
                    </Link>
                  </div>
                </div>
              </div>

              {vendorProducts.length > 0 && (
                <div className="space-y-3">
                  <h5 className="text-xs font-bold text-gray-800 uppercase tracking-wider">You may also like</h5>
                  <div className="grid grid-cols-3 gap-3">
                    {vendorProducts.slice(0, 3).map((p: any) => (
                      <Link href={`/product/${p.id}`} key={p.id} className="p-2 border border-gray-200 rounded-lg hover:shadow-sm transition-shadow bg-white block">
                        <div className="w-full h-24 bg-gray-100 rounded-md overflow-hidden mb-2">
                          <img src={p.image_url} alt={p.title} className="w-full h-full object-cover" />
                        </div>
                        <p className="text-[11px] font-bold text-gray-800 truncate">{p.title}</p>
                        <p className="text-[11px] font-black text-teal-600">${Number(p.price).toFixed(2)}</p>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

            </div>
          </div>
        </div>
      )}

      {/* Tombol Aksi Kuantitas & Add to Cart */}
      {isMember ? (
        <div className="flex items-center space-x-3 pt-4 border-t border-gray-100">
          <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden bg-white">
            <button 
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              className="px-3 py-3 text-gray-500 hover:bg-gray-100 transition-colors cursor-pointer"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="w-8 text-center text-xs font-bold text-gray-800">{quantity}</span>
            <button 
              onClick={() => setQuantity(quantity + 1)}
              className="px-3 py-3 text-gray-500 hover:bg-gray-100 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          <button 
            onClick={handleAddToCart}
            disabled={isAdding}
            className="flex-1 bg-teal-500 hover:bg-teal-600 text-white font-bold text-xs sm:text-sm py-3 px-4 rounded-lg transition-colors flex items-center justify-center space-x-2 shadow-sm cursor-pointer disabled:opacity-50"
          >
            <ShoppingCart className="w-4 h-4" />
            <span>{isAdding ? 'Adding...' : 'Add to Cart'}</span>
          </button>

          <button className="p-3 border border-gray-300 hover:bg-red-50 hover:text-red-500 rounded-lg text-gray-600 transition-colors cursor-pointer">
            <Heart className="w-5 h-5" />
          </button>
        </div>
      ) : (
        <div className="pt-4 border-t border-gray-100">
          <div className="w-full bg-amber-50 border border-amber-200 p-3 rounded-lg text-center text-xs text-amber-800">
            {userRole === 'vendor' || userRole === 'moderator' ? (
              <span>Akun {userRole} tidak diizinkan melakukan pembelian atau review produk.</span>
            ) : (
              <span>Silakan <Link href="/login" className="font-bold underline text-teal-600">Login sebagai Member</Link> untuk Add to Cart dan Wishlist.</span>
            )}
          </div>
        </div>
      )}
    </>
  );
}