// src/components/profile/LoyaltyWalletCard.tsx
'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Award, Coins, Sparkles, History, ArrowUpRight } from 'lucide-react';

export default function LoyaltyWalletCard({ userId }: { userId: string }) {
  const [profile, setProfile] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    async function fetchWalletData() {
      if (!userId) return;
      setLoading(true);

      // 1. Ambil data profil (Poin, Koin, Badge)
      const { data: profileData } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (profileData) {
        setProfile(profileData);
      }

      // 2. Ambil riwayat poin/koin terbaru
      const { data: historyData } = await supabase
        .from('point_history')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(5);

      if (historyData) {
        setHistory(historyData);
      }

      setLoading(false);
    }

    fetchWalletData();
  }, [userId, supabase]);

  // Helper warna badge
  const getBadgeStyle = (badge: string) => {
    switch (badge) {
      case 'VIP+ Patron':
      case 'Master Merchant / Grand Seller':
        return 'bg-amber-100 text-amber-800 border-amber-300';
      case 'Elite Shopper':
      case 'Elite Partner':
        return 'bg-purple-100 text-purple-700 border-purple-200';
      case 'Regular Shopper':
      case 'Trusted Seller':
        return 'bg-indigo-100 text-indigo-700';
      case 'Active Buyer':
      case 'Rising Merchant':
        return 'bg-emerald-100 text-emerald-700';
      case 'Diamond Sovereign / Legendary Patron':
        return 'bg-gradient-to-r from-teal-500 to-cyan-600 text-white font-bold shadow-sm';
      case 'Certified Vendor / Official Vendor':
        return 'bg-rose-100 text-rose-700 font-bold border-rose-300';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm text-center text-xs text-gray-400 italic">
        Memuat informasi loyalty & dompet...
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-6 text-xs text-gray-800">
      
      {/* Bagian Header: Loyalty Badge */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-gradient-to-r from-teal-50 to-cyan-50 p-4 rounded-xl border border-teal-100">
        <div className="space-y-1">
          <span className="text-[11px] text-teal-800 font-bold uppercase tracking-wider">Status Keanggotaan Anda</span>
          <h2 className="text-sm font-black text-gray-900">Modesy Loyalty Program</h2>
        </div>
        <div className={`px-4 py-1.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 border ${getBadgeStyle(profile?.loyalty_badge || 'Just Member')}`}>
          <Award className="w-4 h-4" /> {profile?.loyalty_badge || 'Just Member'}
        </div>
      </div>

      {/* Bagian Saldo: Poin & Koin */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Poin Card */}
        <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-gray-500 font-medium">Total Poin Reward</span>
            <div className="text-lg font-black text-teal-700 flex items-center gap-1">
              <Sparkles className="w-4 h-4 text-teal-600" />
              {Number(profile?.points || 0).toLocaleString('id-ID')} Poin
            </div>
          </div>
          <span className="text-[10px] bg-teal-100 text-teal-800 font-bold px-2.5 py-1 rounded-lg">
            Aktif
          </span>
        </div>

        {/* Koin Card */}
        <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-gray-500 font-medium">Saldo Modesy Koin</span>
            <div className="text-lg font-black text-yellow-600 flex items-center gap-1">
              <Coins className="w-4 h-4 text-yellow-500" />
              {Number(profile?.coins || 0).toLocaleString('id-ID')} Koin
            </div>
          </div>
          <span className="text-[10px] bg-yellow-100 text-yellow-800 font-bold px-2.5 py-1 rounded-lg">
            Bisa Ditukar
          </span>
        </div>
      </div>

      {/* Bagian Riwayat Poin Terbaru */}
      <div className="space-y-3 pt-2 border-t border-gray-100">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-gray-900 flex items-center gap-1.5">
            <History className="w-4 h-4 text-gray-500" /> Riwayat Poin & Koin Terakhir
          </h3>
          <span className="text-[11px] text-gray-400">5 Aktivitas Terakhir</span>
        </div>

        <div className="space-y-2">
          {history.length > 0 ? (
            history.map((item) => (
              <div key={item.id} className="flex justify-between items-center p-3 bg-gray-50/70 hover:bg-gray-50 rounded-xl border border-gray-100 transition-colors">
                <div className="space-y-0.5">
                  <p className="font-bold text-gray-800">{item.description || 'Aktivitas Poin'}</p>
                  <p className="text-[10px] text-gray-400">{new Date(item.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                </div>
                <span className={`font-black text-xs px-2.5 py-1 rounded-lg ${item.amount > 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                  {item.amount > 0 ? `+${item.amount}` : item.amount} Poin
                </span>
              </div>
            ))
          ) : (
            <div className="p-6 text-center text-gray-400 italic bg-gray-50 rounded-xl">
              Belum ada riwayat aktivitas poin atau koin.
            </div>
          )}
        </div>
      </div>

    </div>
  );
}