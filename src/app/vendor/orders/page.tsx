// src/app/vendor/orders/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { getVendorOrders, vendorHandOverToCourier, rejectOrder } from '@/actions/vendor-orders';
import { Package, MapPin, ShieldAlert, XCircle, Search, RefreshCw, Truck, MessageSquare } from 'lucide-react';
import Link from 'next/link';

export default function VendorOrdersPage() {
  const [profile, setProfile] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentStatusTab, setCurrentStatusTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const supabase = createClient();

  async function loadOrdersData() {
    setLoading(true);
    const { data: { user: authUser } } = await supabase.auth.getUser();
    if (!authUser) {
      setLoading(false);
      return;
    }

    const { data: prof } = await supabase
      .from('profiles')
      .select('role, store_name')
      .eq('id', authUser.id)
      .single();
    setProfile(prof);

    if (prof?.role === 'vendor' || prof?.role === 'super_admin') {
      const res = await getVendorOrders();
      if (res.orders) {
        setOrders(res.orders);
      }
    }
    setLoading(false);
  }

  useEffect(() => {
    loadOrdersData();
  }, []);

  const handleHandOver = async (orderId: string) => {
    setActionLoading(orderId);
    const res = await vendorHandOverToCourier(orderId);
    setActionLoading(null);
    
    if (res?.error) {
      alert(`Gagal menyerahkan paket: ${res.error}`);
    } else {
      setOrders(orders.map(o => o.id === orderId ? { ...o, status: 'handed_to_courier' } : o));
    }
  };

  const handleReject = async (orderId: string) => {
    if (!confirm('Apakah Anda yakin ingin menolak pesanan ini? Stok produk akan otomatis dikembalikan.')) return;
    setActionLoading(orderId);
    const res = await rejectOrder(orderId);
    setActionLoading(null);

    if (res?.error) {
      alert(`Gagal menolak pesanan: ${res.error}`);
    } else {
      setOrders(orders.map(o => o.id === orderId ? { ...o, status: 'rejected' } : o));
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-gray-400 text-xs">Memuat pesanan toko...</div>;
  }

  if (!profile || (profile.role !== 'vendor' && profile.role !== 'super_admin')) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center space-y-3 text-center p-4">
        <ShieldAlert className="w-12 h-12 text-amber-500 mx-auto" />
        <h2 className="text-xl font-bold text-gray-800">Akses Terbatas</h2>
        <p className="text-xs text-gray-500">Halaman ini khusus untuk Penjual (Vendor).</p>
        <Link href="/" className="bg-teal-500 text-white text-xs font-bold px-6 py-3 rounded-lg">Kembali ke Beranda</Link>
      </div>
    );
  }

  const filteredOrders = orders.filter((ord: any) => {
    const matchesTab = currentStatusTab === 'all' || ord.status?.toLowerCase() === currentStatusTab.toLowerCase();
    const matchesSearch = searchQuery === '' || 
      ord.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ord.profiles?.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ord.profiles?.email?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  });

  return (
    <div className="bg-gray-50 min-h-screen py-10 text-xs text-gray-800">
      <div className="max-w-6xl mx-auto px-4 space-y-6">
        
        {/* Header */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shadow-2xs">
          <div>
            <h1 className="text-xl font-black text-gray-900">Manajemen Pesanan Toko (Fulfillment)</h1>
            <p className="text-xs text-gray-500 mt-0.5">Kelola pengemasan, serah terima kurir, dan tinjau pengembalian barang.</p>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={loadOrdersData}
              className="bg-gray-100 hover:bg-gray-200 text-gray-700 p-2 rounded-xl font-bold transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" /> Refresh
            </button>
            <div className="bg-teal-50 text-teal-700 px-4 py-2 rounded-xl font-bold border border-teal-100">
              Toko: {profile.store_name || 'Vendor Store'}
            </div>
          </div>
        </div>

        {/* Search & Filter Tabs */}
        <div className="bg-white rounded-xl border border-gray-200 p-4 space-y-4 shadow-2xs">
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
              <Search className="w-4 h-4" />
            </span>
            <input 
              type="text" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari berdasarkan Order ID atau Nama Pembeli..." 
              className="w-full pl-9 pr-4 py-2.5 border border-gray-300 rounded-lg outline-none focus:border-teal-500 text-gray-900"
            />
          </div>

          <div className="flex gap-2 overflow-x-auto font-bold pt-1">
            {[
              { key: 'all', label: `Semua (${orders.length})` },
              { key: 'pending', label: 'Perlu Dikemas' },
              { key: 'cancellation_requested', label: 'Pengajuan Batal' },
              { key: 'handed_to_courier', label: 'Diserahkan ke Kurir' },
              { key: 'in_transit', label: 'Sedang Diantar' },
              { key: 'delivered', label: 'Tiba' },
              { key: 'completed', label: 'Selesai' },
              { key: 'return_requested', label: 'Retur' },
              { key: 'rejected', label: 'Ditolak' }
            ].map(tab => (
              <button 
                key={tab.key}
                onClick={() => setCurrentStatusTab(tab.key)}
                className={`px-4 py-2 rounded-lg transition-colors cursor-pointer shrink-0 ${currentStatusTab === tab.key ? 'bg-teal-500 text-white' : 'text-gray-600 bg-gray-50 hover:bg-gray-100'}`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Daftar Pesanan Masuk */}
        <div className="space-y-4">
          {filteredOrders.length > 0 ? (
            filteredOrders.map((order: any) => {
              const isCOD = order.payment_method?.includes('COD');
              const isCancellationRequested = order.status === 'cancellation_requested';
              const isReturnRequested = order.status === 'return_requested';
              const isBusy = actionLoading === order.id;

              return (
                <div key={order.id} className={`bg-white rounded-2xl border p-6 space-y-5 shadow-2xs transition-all ${isCancellationRequested || isReturnRequested ? 'border-amber-400 bg-amber-50/20' : 'border-gray-200'}`}>
                  
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-4 border-b border-gray-100 gap-2">
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-gray-900 text-sm">Order ID: #{order.id.slice(0, 8)}</span>
                        <span className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] uppercase ${
                          order.status === 'completed' ? 'bg-emerald-100 text-emerald-800' :
                          order.status === 'delivered' ? 'bg-teal-100 text-teal-800' :
                          order.status === 'in_transit' || order.status === 'handed_to_courier' ? 'bg-blue-100 text-blue-800' :
                          order.status === 'rejected' ? 'bg-red-100 text-red-800' :
                          order.status === 'return_requested' ? 'bg-purple-100 text-purple-800' :
                          'bg-amber-100 text-amber-800'
                        }`}>
                          {order.status}
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-400 mt-0.5">Dipesan pada: {new Date(order.created_at).toLocaleString()}</p>
                    </div>

                    <div className="flex items-center gap-2">
                      {order.user_id && (
                        <Link 
                          href={`/messages?to=${order.user_id}`}
                          className="bg-teal-50 hover:bg-teal-100 text-teal-700 font-bold px-3 py-1.5 rounded-xl transition-colors inline-flex items-center gap-1.5 shadow-2xs"
                        >
                          <MessageSquare className="w-3.5 h-3.5" /> Chat Pembeli
                        </Link>
                      )}
                      <span className={`text-[10px] font-bold px-2.5 py-1 rounded-lg ${isCOD ? 'bg-amber-50 text-amber-700 border border-amber-200' : 'bg-blue-50 text-blue-700 border border-blue-200'}`}>
                        {order.payment_method}
                      </span>
                    </div>
                  </div>

                  {/* Customer & Address Details */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-50 p-4 rounded-xl">
                    <div className="space-y-1">
                      <span className="font-bold text-gray-700 block">Pembeli:</span>
                      <p className="text-gray-600 font-medium">{order.profiles?.full_name || 'Pelanggan'}</p>
                      <p className="text-gray-500">✉️ {order.profiles?.email || '-'}</p>
                    </div>
                    <div className="space-y-1">
                      <span className="font-bold text-gray-700 block flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-teal-600" /> Alamat Tujuan:</span>
                      <p className="text-gray-600">{order.shipping_address}</p>
                      <p className="text-gray-500">Metode Kirim: {order.shipping_method}</p>
                    </div>
                  </div>

                  {/* Items */}
                  <div className="space-y-3">
                    <span className="font-bold text-gray-700 block">Produk Pesanan Toko Ini:</span>
                    {order.items?.map((item: any, idx: number) => (
                      <div key={idx} className="flex items-center justify-between border border-gray-100 p-3 rounded-xl bg-white">
                        <div className="flex items-center space-x-3">
                          <img src={item.image_url} alt={item.title} className="w-12 h-12 object-cover rounded-lg border border-gray-200 shrink-0" />
                          <div>
                            <h4 className="font-bold text-gray-900 line-clamp-1">{item.title}</h4>
                            <p className="text-[11px] text-gray-500">Qty: {item.quantity} x ${Number(item.price).toFixed(2)}</p>
                          </div>
                        </div>
                        <span className="font-bold text-gray-900">${(Number(item.price) * item.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>

                  {/* Footer & Actions */}
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pt-4 border-t border-gray-100 gap-4">
                    <div>
                      <span className="text-gray-500 block">Total Tagihan Pesanan:</span>
                      <span className="text-sm font-black text-teal-600">${Number(order.total_amount).toFixed(2)}</span>
                    </div>

                    <div className="flex items-center gap-2 w-full sm:w-auto">
                      {(order.status === 'pending' || order.status === 'cancellation_requested') && (
                        <>
                          <button 
                            onClick={() => handleHandOver(order.id)}
                            disabled={isBusy}
                            className="bg-teal-500 hover:bg-teal-600 text-white font-bold px-4 py-2.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
                          >
                            <Truck className="w-4 h-4" /> {isBusy ? 'Memproses...' : 'Serahkan ke Ekspedisi'}
                          </button>
                          <button 
                            onClick={() => handleReject(order.id)}
                            disabled={isBusy}
                            className="bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 font-bold px-4 py-2.5 rounded-lg transition-colors cursor-pointer shrink-0 disabled:opacity-50"
                          >
                            Tolak Pesanan
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                </div>
              );
            })
          ) : (
            <div className="bg-white rounded-2xl border border-gray-200 p-16 text-center space-y-3">
              <Package className="w-12 h-12 text-gray-300 mx-auto" />
              <h3 className="font-bold text-gray-700 text-sm">Tidak Ada Pesanan</h3>
              <p className="text-gray-400">Belum ada pesanan masuk untuk toko Anda.</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}