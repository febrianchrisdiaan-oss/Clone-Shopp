// src/components/cart/CartClientContainer.tsx
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Trash2, Store, ShoppingBag, Plus, Minus, X, Tag, CheckCircle } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

interface CartClientProps {
  initialItems: any[];
  removeItemAction: (id: string) => Promise<void>;
  updateQtyAction: (id: string, qty: number) => Promise<void>;
}

export default function CartClientContainer({ initialItems, removeItemAction, updateQtyAction }: CartClientProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>(initialItems.map(i => i.id));
  
  // State untuk kupon terklaim & kupon yang dipilih
  const [claimedCoupons, setClaimedCoupons] = useState<any[]>([]);
  const [selectedCouponId, setSelectedCouponId] = useState<string>('');
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null);

  const supabase = createClient();

  // Ambil kupon yang sudah diklaim oleh member saat halaman dimuat
  useEffect(() => {
    async function fetchMyCoupons() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: memberCoupons } = await supabase
        .from('member_coupons')
        .select('*')
        .eq('user_id', user.id)
        .eq('is_used', false);

      if (!memberCoupons || memberCoupons.length === 0) return;

      const couponIds = memberCoupons.map((item: any) => item.coupon_id).filter(Boolean);
      if (couponIds.length === 0) return;

      const { data: couponsData } = await supabase
        .from('coupons')
        .select('*')
        .in('id', couponIds);

      if (couponsData) {
        setClaimedCoupons(couponsData);
      }
    }

    fetchMyCoupons();
  }, [supabase]);

  // Kelompokkan item berdasarkan vendor_id
  const groupedByVendor = initialItems.reduce((acc: any, item: any) => {
    const vId = item.vendor_id;
    if (!acc[vId]) {
      acc[vId] = {
        vendorName: item.vendor_name,
        items: []
      };
    }
    acc[vId].items.push(item);
    return acc;
  }, {});

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(initialItems.map(i => i.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectVendor = (vendorItems: any[], e: React.ChangeEvent<HTMLInputElement>) => {
    const vendorItemIds = vendorItems.map(i => i.id);
    if (e.target.checked) {
      setSelectedIds(prev => Array.from(new Set([...prev, ...vendorItemIds])));
    } else {
      setSelectedIds(prev => prev.filter(id => !vendorItemIds.includes(id)));
    }
  };

  const handleSelectItem = (id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  // Kalkulasi Subtotal untuk item yang dicentang
  const subtotal = initialItems
    .filter(item => selectedIds.includes(item.id))
    .reduce((acc, item: any) => acc + (Number(item.products.price) * item.quantity), 0);

  // Handler Pilih Kupon secara instan
  const handleSelectCoupon = (couponId: string) => {
    setSelectedCouponId(couponId);
    if (!couponId) {
      setAppliedCoupon(null);
      return;
    }

    const found = claimedCoupons.find(c => c.id === couponId);
    if (!found) return;

    // Cek minimum belanja
    const minSpend = found.minimum_order ?? found.min_spend ?? 0;
    if (subtotal < minSpend) {
      alert(`Minimum belanja untuk kupon ini adalah $${Number(minSpend).toFixed(2)}.`);
      setSelectedCouponId('');
      setAppliedCoupon(null);
      return;
    }

    setAppliedCoupon(found);
  };

  // Kalkulasi Diskon & Total
  const discountRate = appliedCoupon ? (appliedCoupon.discount_rate ?? appliedCoupon.discount_value ?? 0) : 0;
  const discountAmount = subtotal > 0 ? (subtotal * discountRate) / 100 : 0;
  const total = Math.max(0, subtotal - discountAmount);

  const allSelected = initialItems.length > 0 && selectedIds.length === initialItems.length;

  return (
    <div className="bg-gray-50 min-h-screen pb-28 pt-6 px-4 sm:px-6 text-xs text-gray-800">
      <div className="max-w-7xl mx-auto space-y-6">
        
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-white p-4 rounded-xl border border-gray-200 shadow-2xs gap-3">
          <h1 className="text-base sm:text-lg font-bold text-gray-900">
            My Cart ({initialItems.length})
          </h1>
          
          <label className="flex items-center space-x-2 font-bold text-gray-700 cursor-pointer select-none">
            <input 
              type="checkbox" 
              checked={allSelected}
              onChange={handleSelectAll}
              className="w-4 h-4 accent-teal-600 rounded cursor-pointer"
            />
            <span>Pilih Semua Produk</span>
          </label>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Kolom Kiri: Daftar Produk */}
          <div className="lg:col-span-8 space-y-6">
            {Object.keys(groupedByVendor).map((vendorId) => {
              const vendorGroup = groupedByVendor[vendorId];
              const vendorItems = vendorGroup.items;
              const vendorItemIds = vendorItems.map((i: any) => i.id);
              const isVendorAllSelected = vendorItemIds.every((id: string) => selectedIds.includes(id));

              return (
                <div key={vendorId} className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-2xs">
                  <div className="bg-gray-50 px-5 py-3 border-b border-gray-200 flex items-center justify-between">
                    <label className="flex items-center space-x-2.5 font-bold text-gray-900 cursor-pointer">
                      <input 
                        type="checkbox"
                        checked={isVendorAllSelected}
                        onChange={(e) => handleSelectVendor(vendorItems, e)}
                        className="w-4 h-4 accent-teal-600 rounded cursor-pointer"
                      />
                      <Store className="w-4 h-4 text-teal-600" />
                      <span>{vendorGroup.vendorName}</span>
                    </label>
                  </div>

                  <div className="divide-y divide-gray-100">
                    {vendorItems.map((item: any) => {
                      const prod = item.products;
                      const isChecked = selectedIds.includes(item.id);
                      const itemTotal = Number(prod.price) * item.quantity;

                      return (
                        <div key={item.id} className="p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                          <div className="flex items-center space-x-4">
                            <input 
                              type="checkbox" 
                              checked={isChecked}
                              onChange={() => handleSelectItem(item.id)}
                              className="w-4 h-4 accent-teal-600 rounded cursor-pointer shrink-0"
                            />
                            <div className="w-20 h-20 bg-gray-100 rounded-lg overflow-hidden border border-gray-200 shrink-0">
                              <img src={prod.image_url} alt={prod.title} className="w-full h-full object-cover" />
                            </div>
                            <div className="space-y-1">
                              <h3 className="font-bold text-sm text-gray-900 line-clamp-2">{prod.title}</h3>
                              <div className="inline-block bg-gray-100 text-gray-600 text-[11px] font-medium px-2 py-0.5 rounded">
                                Seller: {vendorGroup.vendorName}
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-wrap sm:flex-nowrap items-center justify-between sm:justify-end gap-6 w-full sm:w-auto pt-2 sm:pt-0">
                            <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden bg-white">
                              <button 
                                onClick={() => updateQtyAction(item.id, item.quantity - 1)}
                                className="px-3 py-2 text-gray-500 hover:bg-gray-100 transition-colors cursor-pointer"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="w-8 text-center font-bold text-gray-800">{item.quantity}</span>
                              <button 
                                onClick={() => updateQtyAction(item.id, item.quantity + 1)}
                                className="px-3 py-2 text-gray-500 hover:bg-gray-100 transition-colors cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            <div className="text-right min-w-[90px]">
                              <span className="text-gray-400 block text-[11px]">Unit Price: ${Number(prod.price).toFixed(2)}</span>
                              <span className="font-black text-gray-900 text-sm">${itemTotal.toFixed(2)}</span>
                            </div>

                            <form action={removeItemAction.bind(null, item.id)}>
                              <button type="submit" className="border border-gray-200 hover:bg-red-50 hover:text-red-500 hover:border-red-200 text-gray-500 p-2 rounded-lg transition-colors cursor-pointer flex items-center gap-1 text-[11px]">
                                <X className="w-3.5 h-3.5" /> Remove
                              </button>
                            </form>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}

            <div>
              <Link href="/" className="inline-flex items-center justify-center bg-teal-500 hover:bg-teal-600 text-white font-bold px-5 py-2.5 rounded-xl transition-colors shadow-2xs">
                &lt; Keep Shopping
              </Link>
            </div>
          </div>

          {/* Kolom Kanan: Ringkasan & Pemilihan Kupon */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-5 shadow-2xs sticky top-6">
              
              {/* Bagian Pilih Kupon dari Dompet (Shopee Style) */}
              <div className="space-y-2 border-b border-gray-200 pb-4">
                <label className="flex items-center gap-1.5 font-bold text-gray-800">
                  <Tag className="w-4 h-4 text-teal-600" />
                  <span>Gunakan Kupon Saya</span>
                </label>
                <select 
                  value={selectedCouponId}
                  onChange={(e) => handleSelectCoupon(e.target.value)}
                  className="w-full p-2.5 border border-gray-300 rounded-lg text-xs font-medium text-gray-900 bg-white outline-none focus:border-teal-500"
                >
                  <option value="">-- Pilih Kupon Diskon --</option>
                  {claimedCoupons.map((coupon: any) => {
                    const code = coupon.coupon_code || coupon.code;
                    const rate = coupon.discount_rate ?? coupon.discount_value ?? 0;
                    const minSpend = coupon.minimum_order ?? coupon.min_spend ?? 0;
                    return (
                      <option key={coupon.id} value={coupon.id}>
                        {code} - Diskon {rate}% (Min. ${Number(minSpend).toFixed(2)})
                      </option>
                    );
                  })}
                </select>
                {claimedCoupons.length === 0 && (
                  <p className="text-[11px] text-gray-400 italic">Belum ada kupon diklaim. Kunjungi Storefront toko untuk klaim kupon.</p>
                )}
              </div>

              <div className="space-y-3 text-xs">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span className="font-bold text-gray-900">${subtotal.toFixed(2)}</span>
                </div>

                {appliedCoupon && (
                  <div className="flex justify-between text-emerald-600 font-medium bg-emerald-50 p-2 rounded-lg">
                    <span className="flex items-center gap-1">
                      <CheckCircle className="w-3.5 h-3.5" /> Kupon ({appliedCoupon.coupon_code || appliedCoupon.code}): {discountRate}%
                    </span>
                    <span>-${discountAmount.toFixed(2)}</span>
                  </div>
                )}

                <div className="border-t border-gray-200 pt-3 flex justify-between items-center text-sm font-black text-gray-900">
                  <span>Total</span>
                  <span>${total.toFixed(2)}</span>
                </div>
              </div>

              {/* Tombol Checkout membawa parameter selected items & coupon_id */}
              <Link 
                href={selectedIds.length > 0 ? `/checkout?selected=${selectedIds.join(',')}&coupon_id=${selectedCouponId}` : '#'}
                onClick={(e) => {
                  if (selectedIds.length === 0) {
                    e.preventDefault();
                    alert('Silakan pilih minimal 1 produk untuk melanjutkan checkout.');
                  }
                }}
                className={`block w-full bg-teal-500 hover:bg-teal-600 text-white font-black text-center py-3 rounded-xl transition-colors shadow-sm ${selectedIds.length === 0 ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
              >
                Continue to Checkout
              </Link>

            </div>
          </div>

        </div>

      </div>
    </div>
  );
}