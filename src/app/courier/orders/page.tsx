// src/app/courier/orders/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { updateCourierOrderStatus } from '@/actions/vendor-orders';
import { Truck, MapPin, CheckCircle, RefreshCw } from 'lucide-react';
import Link from 'next/link';

export default function CourierOrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  async function loadCourierOrders() {
    setLoading(true);
    // Ambil pesanan yang siap dikirim kurir (handed_to_courier, in_transit, delivered)
    const { data } = await supabase
      .from('orders')
      .select('*')
      .in('status', ['handed_to_courier', 'in_transit', 'delivered'])
      .order('created_at', { ascending: false });

    setOrders(data || []);
    setLoading(false);
  }

  useEffect(() => {
    loadCourierOrders();
  }, []);

  const handleUpdate = async (orderId: string, status: 'in_transit' | 'delivered') => {
    const res = await updateCourierOrderStatus(orderId, status);
    if (res?.error) {
      alert(res.error);
    } else {
      loadCourierOrders();
    }
  };

  if (loading) return <div className="min-h-screen p-10 text-center text-xs text-gray-400">Memuat tugas kurir...</div>;

  return (
    <div className="bg-gray-50 min-h-screen py-10">
      <div className="max-w-5xl mx-auto px-4 space-y-6">
        <div className="bg-white rounded-2xl border border-gray-200 p-6 flex justify-between items-center shadow-xs">
          <div>
            <h1 className="text-xl font-black text-gray-900 flex items-center gap-2"><Truck className="text-teal-600" /> Dashboard Kurir & Pengantaran</h1>
            <p className="text-xs text-gray-500 mt-0.5">Kelola status perjalanan paket dan tagihan COD.</p>
          </div>
          <button onClick={loadCourierOrders} className="bg-gray-100 hover:bg-gray-200 p-2 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer">
            <RefreshCw className="w-4 h-4" /> Refresh
          </button>
        </div>

        <div className="space-y-4">
          {orders.length > 0 ? (
            orders.map((order) => {
              const isCOD = order.payment_method?.includes('COD');

              return (
                <div key={order.id} className="bg-white rounded-2xl border border-gray-200 p-6 space-y-4 shadow-xs text-xs">
                  <div className="flex justify-between items-center border-b border-gray-100 pb-3">
                    <span className="font-bold text-gray-900">Order ID: #{order.id.slice(0, 8)}</span>
                    <span className={`px-2.5 py-1 rounded-full font-bold uppercase text-[10px] ${
                      order.status === 'delivered' ? 'bg-emerald-100 text-emerald-800' :
                      order.status === 'in_transit' ? 'bg-blue-100 text-blue-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {order.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-50 p-4 rounded-xl">
                    <div>
                      <span className="font-bold text-gray-700 block mb-1 flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-teal-600" /> Alamat Penerima:</span>
                      <p className="text-gray-600">{order.shipping_address}</p>
                    </div>
                    <div>
                      <span className="font-bold text-gray-700 block mb-1">Metode Pembayaran:</span>
                      <p className={`font-bold ${isCOD ? 'text-amber-600 text-sm' : 'text-blue-600'}`}>{order.payment_method}</p>
                      {isCOD && <p className="text-[11px] text-gray-500 mt-1">Tagih Tunai ke Pembeli: <b>${Number(order.total_amount).toFixed(2)}</b></p>}
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    {order.status === 'handed_to_courier' && (
                      <button onClick={() => handleUpdate(order.id, 'in_transit')} className="bg-blue-500 hover:bg-blue-600 text-white font-bold px-4 py-2 rounded-lg cursor-pointer">
                        Mulai Antar (Sedang Diantar)
                      </button>
                    )}
                    {order.status === 'in_transit' && (
                      <button onClick={() => handleUpdate(order.id, 'delivered')} className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold px-4 py-2 rounded-lg cursor-pointer">
                        Konfirmasi Paket Diterima (Delivered)
                      </button>
                    )}
                    {order.status === 'delivered' && (
                      <span className="text-gray-400 font-medium italic">Menunggu konfirmasi penerimaan oleh pembeli / auto-complete dalam 3 hari.</span>
                    )}
                  </div>
                </div>
              );
            })
          ) : (
            <div className="bg-white rounded-2xl border border-gray-200 p-16 text-center text-gray-400 text-xs italic">
              Tidak ada tugas pengantaran saat ini.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}