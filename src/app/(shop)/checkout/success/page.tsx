// src/app/checkout/success/page.tsx
'use client';

import Link from 'next/link';
import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { CheckCircle, ShoppingBag, ArrowRight } from 'lucide-react';

export default function CheckoutSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4 text-xs text-gray-800">
          Memuat status pesanan...
        </div>
      }
    >
      <CheckoutSuccessContent />
    </Suspense>
  );
}

function CheckoutSuccessContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get('order_id');

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4 text-xs text-gray-800">
      <div className="bg-white max-w-md w-full rounded-2xl shadow-xl p-8 text-center space-y-6">
        
        {/* Ikon Sukses */}
        <div className="w-20 h-20 bg-emerald-100 text-emerald-500 rounded-full flex items-center justify-center mx-auto shadow-inner">
          <CheckCircle className="w-10 h-10 animate-bounce" />
        </div>

        {/* Header Teks */}
        <div className="space-y-2">
          <h1 className="text-xl font-black text-gray-950">Pesanan Berhasil Dibuat!</h1>
          <p className="text-gray-500 text-xs leading-relaxed">
            Terima kasih telah berbelanja. Pesanan Anda saat ini sedang diproses dan menunggu konfirmasi pengemasan dari pihak vendor.
          </p>
          {orderId && (
            <div className="pt-2">
              <span className="bg-gray-100 text-gray-600 font-mono px-3 py-1 rounded-lg text-[11px] font-bold">
                Order ID: {orderId}
              </span>
            </div>
          )}
        </div>

        {/* Tombol Navigasi */}
        <div className="space-y-2.5 pt-2">
          <Link 
            href="/orders" 
            className="flex items-center justify-center gap-2 w-full bg-teal-500 hover:bg-teal-600 text-white font-bold py-3 rounded-xl transition-colors shadow-sm text-xs cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Lacak Status Pesanan Saya</span>
          </Link>

          <Link 
            href="/" 
            className="flex items-center justify-center gap-1.5 w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-3 rounded-xl transition-colors text-xs cursor-pointer"
          >
            <span>Kembali Berbelanja</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        
      </div>
    </div>
  );
}