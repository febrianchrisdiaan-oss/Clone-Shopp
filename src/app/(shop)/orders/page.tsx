// src/app/(shop)/orders/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { requestOrderCancellation, submitProductReview, confirmOrderReceived, claimOrderCoinReward } from '@/actions/vendor-orders';
import { ShoppingBag, Star, CheckCircle, Truck, PackageCheck, Coins } from 'lucide-react';
import Link from 'next/link';

export default function OrdersPage() {
  const [user, setUser] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [orderTab, setOrderTab] = useState('all');
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // State Modal Review
  const [reviewingItem, setReviewingItem] = useState<{ productId: string; orderId: string } | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewImage, setReviewImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [reviewLoading, setReviewLoading] = useState(false);

  const supabase = createClient();

  useEffect(() => {
    async function loadOrders() {
      const { data: { user: authUser } } = await supabase.auth.getUser();
      if (!authUser) {
        setLoading(false);
        return;
      }
      setUser(authUser);

      const { data: userOrders } = await supabase
        .from('orders')
        .select('*')
        .eq('user_id', authUser.id)
        .order('created_at', { ascending: false });

      if (userOrders && userOrders.length > 0) {
        const enrichedOrders = [];
        for (const ord of userOrders) {
          const { data: items } = await supabase
            .from('order_items')
            .select('*')
            .eq('order_id', ord.id);

          const detailedItems = [];
          if (items) {
            for (const itm of items) {
              const { data: prod } = await supabase
                .from('products')
                .select('title, image_url, price')
                .eq('id', itm.product_id)
                .single();

              const { data: existingReview } = await supabase
                .from('reviews')
                .select('id')
                .eq('user_id', authUser.id)
                .eq('product_id', itm.product_id)
                .eq('order_id', ord.id)
                .maybeSingle();

              detailedItems.push({ 
                ...itm, 
                products: prod || { title: 'Produk', image_url: '', price: itm.price },
                isReviewed: !!existingReview 
              });
            }
          }
          enrichedOrders.push({ ...ord, order_items: detailedItems });
        }
        setOrders(enrichedOrders);
      } else {
        setOrders([]);
      }
      setLoading(false);
    }
    loadOrders();
  }, [supabase]);

  const handleCancelRequest = async (orderId: string) => {
    if (!confirm('Apakah Anda yakin ingin mengajukan pembatalan pesanan ini?')) return;
    setActionLoading(orderId);
    const res = await requestOrderCancellation(orderId);
    setActionLoading(null);

    if (res?.error) {
      alert(res.error);
    } else {
      alert('Pengajuan pembatalan berhasil dikirim ke penjual.');
      window.location.reload();
    }
  };

  const handleConfirmReceived = async (orderId: string) => {
    if (!confirm('Konfirmasi bahwa pesanan sudah Anda terima dengan baik?')) return;
    setActionLoading(orderId);
    const res = await confirmOrderReceived(orderId);
    setActionLoading(null);

    if (res?.error) {
      alert(res.error);
    } else {
      alert('Pesanan dikonfirmasi selesai!');
      window.location.reload();
    }
  };

  const handleClaimCoins = async (orderId: string) => {
    setActionLoading(orderId);
    const res = await claimOrderCoinReward(orderId);
    setActionLoading(null);

    if (res?.error) {
      alert(res.error);
    } else {
      alert(`🎉 Berhasil! Anda mendapatkan +${res.earnedCoins} Koin (15% dari pesanan). Koin telah ditambahkan ke dompet Anda.`);
      window.location.reload();
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setReviewImage(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewingItem || !user) return;
    setReviewLoading(true);

    let uploadedImageUrl = '';
    if (reviewImage) {
      const fileExt = reviewImage.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
      const { error: uploadError } = await supabase.storage.from('reviews').upload(fileName, reviewImage);

      if (uploadError) {
        alert(`Gagal mengunggah foto: ${uploadError.message}`);
        setReviewLoading(false);
        return;
      }

      const { data: publicURLData } = supabase.storage.from('reviews').getPublicUrl(fileName);
      uploadedImageUrl = publicURLData.publicUrl;
    }

    const res = await submitProductReview(
      reviewingItem.productId, 
      rating, 
      comment, 
      uploadedImageUrl, 
      reviewingItem.orderId
    );
    
    setReviewLoading(false);

    if (res?.error) {
      alert(res.error);
    } else {
      alert('Ulasan berhasil dikirim!');
      setReviewingItem(null);
      setComment('');
      setRating(5);
      setReviewImage(null);
      setImagePreview(null);
      window.location.reload();
    }
  };

  if (loading) return <div className="min-h-screen p-10 text-center text-gray-400 text-xs">Memuat pesanan...</div>;

  const filteredOrders = orders.filter(o => {
    if (orderTab === 'all') return true;
    if (orderTab === 'shipping') {
      return ['handed_to_courier', 'in_transit'].includes(o.status);
    }
    if (orderTab === 'finished') {
      return ['delivered', 'completed'].includes(o.status);
    }
    return o.status?.toLowerCase() === orderTab.toLowerCase();
  });

  return (
    <div className="bg-gray-50 min-h-screen py-10 text-xs text-gray-800">
      <div className="max-w-4xl mx-auto px-4 space-y-6">
        
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-2xs flex justify-between items-center">
          <div>
            <h1 className="font-black text-gray-900 text-base">Riwayat Pesanan Saya</h1>
            <p className="text-gray-400 text-[11px]">Lacak pengiriman dan klaim hadiah koin 15% saat pesanan selesai.</p>
          </div>
          <Link href="/profile" className="bg-teal-50 hover:bg-teal-100 text-teal-700 font-bold px-4 py-2 rounded-lg transition-colors">
            &larr; Pengaturan Profil
          </Link>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-2xs space-y-6">
          <div className="flex border-b border-gray-200 font-bold text-gray-500 space-x-6 overflow-x-auto">
            <button onClick={() => setOrderTab('all')} className={`pb-3 cursor-pointer whitespace-nowrap ${orderTab === 'all' ? 'text-teal-600 border-b-2 border-teal-600' : ''}`}>Semua ({orders.length})</button>
            <button onClick={() => setOrderTab('pending')} className={`pb-3 cursor-pointer whitespace-nowrap ${orderTab === 'pending' ? 'text-teal-600 border-b-2 border-teal-600' : ''}`}>Pending / Dikemas</button>
            <button onClick={() => setOrderTab('shipping')} className={`pb-3 cursor-pointer whitespace-nowrap ${orderTab === 'shipping' ? 'text-teal-600 border-b-2 border-teal-600' : ''}`}>Proses Kurir</button>
            <button onClick={() => setOrderTab('finished')} className={`pb-3 cursor-pointer whitespace-nowrap ${orderTab === 'finished' ? 'text-teal-600 border-b-2 border-teal-600' : ''}`}>Tiba / Selesai</button>
            <button onClick={() => setOrderTab('cancellation_requested')} className={`pb-3 cursor-pointer whitespace-nowrap ${orderTab === 'cancellation_requested' ? 'text-teal-600 border-b-2 border-teal-600' : ''}`}>Pengajuan Batal</button>
          </div>

          <div className="space-y-4">
            {filteredOrders.length > 0 ? (
              filteredOrders.map((order) => {
                const calculatedCoins = (Number(order.total_amount || 0) * 0.15).toFixed(2);

                return (
                  <div key={order.id} className="border border-gray-200 rounded-xl p-4 space-y-3 bg-gray-50/50">
                    <div className="flex justify-between items-center border-b border-gray-200 pb-2">
                      <span className="font-mono text-gray-500">ID: {order.id.slice(0, 8)}...</span>
                      <span className={`px-2.5 py-1 rounded-full font-bold text-[10px] uppercase ${
                        order.status === 'completed' ? 'bg-emerald-100 text-emerald-800' :
                        order.status === 'delivered' ? 'bg-teal-100 text-teal-800' :
                        order.status === 'in_transit' || order.status === 'handed_to_courier' ? 'bg-blue-100 text-blue-800' :
                        order.status === 'rejected' ? 'bg-red-100 text-red-800' :
                        order.status === 'cancellation_requested' ? 'bg-amber-100 text-amber-800' : 'bg-amber-100 text-amber-700'
                      }`}>
                        Status: {order.status === 'pending' ? 'Pending (Dikemas Vendor)' :
                                 order.status === 'handed_to_courier' ? 'Diserahkan ke Kurir' :
                                 order.status === 'in_transit' ? 'Kurir Dalam Perjalanan' :
                                 order.status === 'delivered' ? 'Paket Tiba di Tujuan' :
                                 order.status === 'completed' ? 'Selesai' : order.status}
                      </span>
                    </div>

                    <div className="space-y-2">
                      {order.order_items?.map((item: any, idx: number) => (
                        <div key={idx} className="flex items-center space-x-3">
                          <div className="w-12 h-12 bg-white rounded-lg border border-gray-200 overflow-hidden shrink-0">
                            <img src={item.products?.image_url} alt="Product" className="w-full h-full object-cover" />
                          </div>
                          <div className="flex-1">
                            <p className="font-bold text-gray-900 line-clamp-1">{item.products?.title}</p>
                            <p className="text-gray-500">Qty: {item.quantity} • ${Number(item.price || 0).toFixed(2)}</p>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Tombol Konfirmasi Terima Pesanan jika status 'delivered' */}
                    {order.status === 'delivered' && (
                      <div className="pt-2 border-t border-gray-200 flex justify-between items-center bg-teal-50/50 p-3 rounded-lg">
                        <span className="text-teal-700 font-bold">Paket telah tiba. Konfirmasi untuk menyelesaikan pesanan & klaim koin!</span>
                        <button
                          onClick={() => handleConfirmReceived(order.id)}
                          disabled={actionLoading === order.id}
                          className="bg-teal-600 hover:bg-teal-700 text-white font-bold px-4 py-2 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 shadow-xs"
                        >
                          <PackageCheck className="w-4 h-4" /> Konfirmasi Terima
                        </button>
                      </div>
                    )}

                    {/* Fitur Klaim Koin 15% Saat Status Completed */}
                    {order.status === 'completed' && (
                      <div className="pt-2 border-t border-gray-200 flex items-center justify-between bg-amber-50/60 p-3 rounded-lg border border-amber-200">
                        <div className="flex items-center gap-2">
                          <Coins className="w-5 h-5 text-amber-500" />
                          <div>
                            <p className="font-bold text-amber-900">Hadiah Koin Selesai Belanja (15%)</p>
                            <p className="text-[11px] text-amber-700">Dapatkan +{calculatedCoins} koin dari total pesanan ini.</p>
                          </div>
                        </div>
                        {order.coins_claimed ? (
                          <span className="bg-emerald-100 text-emerald-800 font-bold px-3 py-1.5 rounded-lg text-[11px]">
                            ✓ Koin Telah Diklaim
                          </span>
                        ) : (
                          <button
                            onClick={() => handleClaimCoins(order.id)}
                            disabled={actionLoading === order.id}
                            className="bg-amber-500 hover:bg-amber-600 text-white font-bold px-4 py-2 rounded-lg shadow-sm transition-colors cursor-pointer disabled:opacity-50"
                          >
                            {actionLoading === order.id ? 'Memproses...' : `Klaim +${calculatedCoins} Koin`}
                          </button>
                        )}
                      </div>
                    )}

                    {/* Tombol Beri Ulasan jika sudah 'completed' atau 'delivered' */}
                    {(order.status === 'delivered' || order.status === 'completed') && (
                      <div className="pt-2 border-t border-gray-200 flex flex-wrap gap-2">
                        {order.order_items?.map((item: any, i: number) => (
                          item.isReviewed ? (
                            <div key={i} className="bg-gray-100 text-gray-500 border border-gray-200 font-bold px-3 py-1.5 rounded-lg flex items-center gap-1.5 text-[11px]">
                              <CheckCircle className="w-3.5 h-3.5 text-emerald-600" /> Sudah Diulas ({item.products?.title?.slice(0, 10)}...)
                            </div>
                          ) : (
                            <button
                              key={i}
                              onClick={() => setReviewingItem({ productId: item.product_id, orderId: order.id })}
                              className="bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 font-bold px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1"
                            >
                              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" /> Beri Ulasan ({item.products?.title?.slice(0, 10)}...)
                            </button>
                          )
                        ))}
                      </div>
                    )}

                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pt-2 border-t border-gray-200 gap-2">
                      <div>
                        <span className="text-gray-500 block truncate max-w-xs">Alamat: {order.shipping_address || 'Alamat Utama'}</span>
                        <span className="font-black text-gray-900 text-sm">Total: ${Number(order.total_amount || 0).toFixed(2)}</span>
                      </div>

                      {order.status === 'pending' && (
                        <button 
                          onClick={() => handleCancelRequest(order.id)}
                          disabled={actionLoading === order.id}
                          className="bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 font-bold px-3 py-1.5 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                        >
                          {actionLoading === order.id ? 'Memproses...' : 'Ajukan Pembatalan'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-center py-16 text-gray-400 italic space-y-2">
                <ShoppingBag className="w-10 h-10 mx-auto text-gray-300" />
                <p>Belum ada riwayat pesanan pada kategori ini.</p>
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Modal Review */}
      {reviewingItem && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-6 shadow-2xl text-xs">
            <div className="flex justify-between items-center border-b border-gray-100 pb-4">
              <h3 className="font-black text-gray-900 text-base">Ulas Produk</h3>
              <button onClick={() => setReviewingItem(null)} className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-200 font-bold cursor-pointer">✕</button>
            </div>

            <form onSubmit={handleReviewSubmit} className="space-y-5">
              <div>
                <label className="block font-bold text-gray-700 mb-2">Rating Bintang</label>
                <div className="flex gap-2 text-2xl">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className={`cursor-pointer transition-transform hover:scale-110 ${star <= rating ? 'text-amber-400' : 'text-gray-200'}`}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-2">Komentar Ulasan</label>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  rows={3}
                  placeholder="Bagaimana kualitas barang ini?"
                  required
                  className="w-full p-3.5 border border-gray-200 rounded-2xl outline-none focus:border-teal-500 text-gray-900 bg-gray-50/50 resize-none"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-2">Unggah Foto Produk (Opsional)</label>
                <div className="flex items-center gap-4">
                  <label className="cursor-pointer bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold px-4 py-2.5 rounded-xl border border-gray-200 inline-flex items-center gap-2">
                    <span>📷 Pilih Foto</span>
                    <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
                  </label>
                  {imagePreview && (
                    <div className="relative w-14 h-14 rounded-xl overflow-hidden border border-gray-200">
                      <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                      <button type="button" onClick={() => { setReviewImage(null); setImagePreview(null); }} className="absolute top-0.5 right-0.5 bg-black/65 text-white w-4 h-4 rounded-full text-[9px] flex items-center justify-center font-bold">✕</button>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <button type="button" onClick={() => setReviewingItem(null)} className="px-5 py-2.5 rounded-xl border border-gray-200 font-bold text-gray-600 hover:bg-gray-50 cursor-pointer">Batal</button>
                <button type="submit" disabled={reviewLoading} className="bg-teal-500 hover:bg-teal-600 text-white font-bold px-6 py-2.5 rounded-xl cursor-pointer disabled:opacity-50">
                  {reviewLoading ? 'Mengunggah...' : 'Kirim Ulasan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}