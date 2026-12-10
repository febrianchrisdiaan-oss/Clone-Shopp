// src/app/my-coupons/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Tag, Truck, Store, Award, Globe, Copy, Check, Ticket } from 'lucide-react';
import Link from 'next/link';

export default function MyCouponsPage() {
  const [activeTab, setActiveTab] = useState<'shipping' | 'store' | 'badge' | 'website'>('store');
  const [claimedCoupons, setClaimedCoupons] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const supabase = createClient();

  useEffect(() => {
    async function fetchMyClaimedCoupons() {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        setLoading(false);
        return;
      }

      // 1. Ambil data relasi dari tabel member_coupons milik user yang login
      const { data: memberCoupons, error: mcError } = await supabase
        .from('member_coupons')
        .select('*')
        .eq('user_id', user.id);

      if (mcError || !memberCoupons || memberCoupons.length === 0) {
        setClaimedCoupons([]);
        setLoading(false);
        return;
      }

      // Ambil daftar ID kupon yang telah diklaim
      const couponIds = memberCoupons.map((item: any) => item.coupon_id).filter(Boolean);

      if (couponIds.length === 0) {
        setClaimedCoupons([]);
        setLoading(false);
        return;
      }

      // 2. Ambil detail kupon dari tabel coupons berdasarkan ID tersebut
      const { data: couponsData, error: cError } = await supabase
        .from('coupons')
        .select('*')
        .in('id', couponIds);

      if (cError || !couponsData) {
        setClaimedCoupons([]);
        setLoading(false);
        return;
      }

      // 3. Gabungkan data klaim dengan detail kuponnya
      const formatted = memberCoupons.map((mc: any) => {
        const couponDetail = couponsData.find((c: any) => c.id === mc.coupon_id);
        if (!couponDetail) return null;

        return {
          claimId: mc.id,
          isUsed: mc.is_used,
          claimedAt: mc.claimed_at,
          ...couponDetail
        };
      }).filter(Boolean);

      setClaimedCoupons(formatted);
      setLoading(false);
    }

    fetchMyClaimedCoupons();
  }, [supabase]);

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  // Filter kupon berdasarkan kategori tab
  const filteredCoupons = claimedCoupons.filter(c => {
    const type = (c.coupon_type || c.category || 'store').toLowerCase();
    if (activeTab === 'shipping') return type === 'shipping' || type === 'gratis_ongkir' || type === 'free_shipping';
    if (activeTab === 'store') return type === 'store' || type === 'toko' || !type;
    if (activeTab === 'badge') return type === 'badge' || type === 'loyalty';
    if (activeTab === 'website') return type === 'website' || type === 'global' || type === 'platform';
    return true;
  });

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4 sm:px-6 lg:px-8 text-xs text-gray-800">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* Header Title */}
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="space-y-1">
            <h1 className="text-lg sm:text-xl font-black text-gray-900 flex items-center gap-2">
              <Tag className="w-5 h-5 text-teal-600" /> Dompet Kupon Saya (My Coupons)
            </h1>
            <p className="text-gray-500 text-xs">
              Daftar kupon diskon pilihan yang telah Anda klaim dari toko dan siap digunakan saat checkout.
            </p>
          </div>
          <Link 
            href="/" 
            className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl transition-colors"
          >
            Kembali Belanja
          </Link>
        </div>

        {/* Tab Kategori Kupon */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <button 
            onClick={() => setActiveTab('shipping')}
            className={`p-4 rounded-xl border flex flex-col items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === 'shipping' 
                ? 'bg-teal-600 text-white border-teal-600 shadow-md font-bold' 
                : 'bg-white text-gray-600 border-gray-200 hover:border-teal-400'
            }`}
          >
            <Truck className="w-5 h-5" />
            <span className="text-center">Gratis Ongkir (Domestik)</span>
          </button>

          <button 
            onClick={() => setActiveTab('store')}
            className={`p-4 rounded-xl border flex flex-col items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === 'store' 
                ? 'bg-teal-600 text-white border-teal-600 shadow-md font-bold' 
                : 'bg-white text-gray-600 border-gray-200 hover:border-teal-400'
            }`}
          >
            <Store className="w-5 h-5" />
            <span className="text-center">Kupon Toko</span>
          </button>

          <button 
            onClick={() => setActiveTab('badge')}
            className={`p-4 rounded-xl border flex flex-col items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === 'badge' 
                ? 'bg-teal-600 text-white border-teal-600 shadow-md font-bold' 
                : 'bg-white text-gray-600 border-gray-200 hover:border-teal-400'
            }`}
          >
            <Award className="w-5 h-5" />
            <span className="text-center">Kupon Badge</span>
          </button>

          <button 
            onClick={() => setActiveTab('website')}
            className={`p-4 rounded-xl border flex flex-col items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === 'website' 
                ? 'bg-teal-600 text-white border-teal-600 shadow-md font-bold' 
                : 'bg-white text-gray-600 border-gray-200 hover:border-teal-400'
            }`}
          >
            <Globe className="w-5 h-5" />
            <span className="text-center">Kupon Website</span>
          </button>
        </div>

        {/* Konten Daftar Kupon */}
        {loading ? (
          <div className="py-20 text-center text-gray-400 italic">Memuat kupon Anda...</div>
        ) : filteredCoupons.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredCoupons.map((coupon) => {
              const couponCode = coupon.coupon_code || coupon.code || '';
              const discountVal = coupon.discount_rate ?? coupon.discount_value ?? 0;
              const minSpendVal = coupon.minimum_order ?? coupon.min_spend ?? 0;

              return (
                <div 
                  key={coupon.claimId || coupon.id} 
                  className="bg-gradient-to-br from-teal-500 to-[#00B4D8] text-white rounded-2xl p-5 shadow-md relative overflow-hidden flex flex-col justify-between space-y-4"
                >
                  <div className="absolute -right-6 -bottom-6 opacity-10">
                    <Ticket className="w-32 h-32" />
                  </div>
                  
                  <div className="space-y-1.5 relative z-10">
                    <div className="flex items-center justify-between">
                      <span className="bg-white/20 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider">
                        {discountVal}% OFF
                      </span>
                      <span className="text-[10px] opacity-90 font-medium">Min. Belanja: ${Number(minSpendVal).toFixed(2)}</span>
                    </div>
                    
                    <h3 className="text-sm sm:text-base font-black tracking-wide pt-1">{coupon.title || `Diskon Spesial ${discountVal}%`}</h3>
                    <p className="text-[11px] opacity-90 leading-relaxed">
                      {coupon.description || 'Gunakan kupon ini saat checkout untuk mendapatkan potongan harga menarik.'}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-white/20 flex items-center justify-between relative z-10">
                    <div className="bg-white/15 px-3 py-1.5 rounded-xl font-mono font-bold tracking-widest text-xs">
                      {couponCode}
                    </div>
                    
                    <button 
                      onClick={() => handleCopyCode(couponCode)}
                      className="bg-white text-teal-700 font-bold px-3.5 py-1.5 rounded-xl hover:bg-teal-50 transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs text-[11px]"
                    >
                      {copiedCode === couponCode ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedCode === couponCode ? 'Disalin!' : 'Salin Kode'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="py-20 bg-white rounded-2xl border border-gray-200 text-center text-gray-400 italic space-y-3">
            <Ticket className="w-12 h-12 mx-auto text-gray-300" />
            <div className="space-y-1">
              <p className="text-sm font-bold text-gray-700">Belum ada kupon pada kategori ini</p>
              <p className="text-xs text-gray-400">Kunjungi halaman Storefront toko pilihan Anda dan klaim kupon diskonnya terlebih dahulu!</p>
            </div>
            <div className="pt-2">
              <Link 
                href="/" 
                className="inline-block bg-teal-500 hover:bg-teal-600 text-white font-bold text-xs px-5 py-2.5 rounded-xl transition-colors shadow-sm"
              >
                Jelajahi Toko & Produk
              </Link>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}