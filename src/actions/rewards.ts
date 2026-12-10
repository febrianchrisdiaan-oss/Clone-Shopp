// src/actions/rewards.ts
'use server';

import { createClient } from '@/lib/supabase/server';

export async function completeOrderAndProcessReward(orderId: string) {
  const supabase = await createClient();

  // 1. Ambil detail pesanan
  const { data: order, error: orderError } = await supabase
    .from('orders')
    .select('*')
    .eq('id', orderId)
    .single();

  if (orderError || !order) {
    return { success: false, error: 'Pesanan tidak ditemukan.' };
  }

  if (order.status === 'completed') {
    return { success: false, error: 'Pesanan ini sudah diselesaikan sebelumnya.' };
  }

  // 2. Perbarui status pesanan menjadi completed
  const { error: updateOrderError } = await supabase
    .from('orders')
    .update({ status: 'completed' })
    .eq('id', orderId);

  if (updateOrderError) {
    return { success: false, error: 'Gagal memperbarui status pesanan.' };
  }

  const userId = order.user_id || order.buyer_id;
  const totalAmount = Number(order.total_amount || 0);

  // 3. Ambil data profil pengguna
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();

  if (profileError || !profile) {
    return { success: false, error: 'Profil pengguna tidak ditemukan.' };
  }

  // 4. Tentukan Multiplier Poin berdasarkan Loyalty Badge saat ini
  let multiplier = 1.0;
  const currentBadge = profile.loyalty_badge || 'Just Member';

  if (currentBadge === 'Regular Shopper') {
    multiplier = 1.2;
  } else if (currentBadge === 'Elite Shopper') {
    multiplier = 1.5;
  } else if (currentBadge === 'VIP+ Patron' || currentBadge === 'Diamond Sovereign / Legendary Patron') {
    multiplier = 2.0;
  }

  // Perhitungan: Rp 1.000 = 1 Poin (dikalikan multiplier badge) & 1 Koin per Rp 10.000
  const earnedPoints = Math.floor((totalAmount / 1000) * multiplier);
  const earnedCoins = Math.floor(totalAmount / 10000);

  const currentPoints = profile.points || 0;
  const currentCoins = profile.coins || 0;

  const newPoints = currentPoints + earnedPoints;
  const newCoins = currentCoins + earnedCoins;

  // 5. Simpan penambahan poin dan koin ke database profil
  await supabase
    .from('profiles')
    .update({ points: newPoints, coins: newCoins })
    .eq('id', userId);

  // 6. Catat mutasi ke tabel riwayat point_history
  await supabase.from('point_history').insert({
    user_id: userId,
    amount: earnedPoints,
    type: 'earn_purchase',
    description: `Reward belanja dari pesanan #${orderId.slice(0, 8)} (Multiplier: ${multiplier}x)`
  });

  // 7. EVALUASI OTOMATIS: Cek Kenaikan Badge (Badge Upgrade Automation)
  // Ambil seluruh riwayat pesanan sukses user ini untuk menghitung total transaksi & total belanja
  const { data: userOrders } = await supabase
    .from('orders')
    .select('total_amount')
    .eq('user_id', userId)
    .eq('status', 'completed');

  const totalSuccessfulTransactions = userOrders?.length || 1;
  const totalLifetimeSpent = userOrders?.reduce((acc, curr) => acc + Number(curr.total_amount || 0), 0) || totalAmount;

  let nextBadge = currentBadge;

  // Aturan Milestone Kenaikan Rank Member
  if (totalLifetimeSpent >= 30000000 && totalSuccessfulTransactions >= 75) {
    nextBadge = 'Diamond Sovereign / Legendary Patron';
  } else if (totalLifetimeSpent >= 15000000 && totalSuccessfulTransactions >= 40) {
    nextBadge = 'VIP+ Patron';
  } else if (totalLifetimeSpent >= 5000000 && totalSuccessfulTransactions >= 20) {
    nextBadge = 'Elite Shopper';
  } else if (totalLifetimeSpent >= 1500000 || totalSuccessfulTransactions >= 8) {
    nextBadge = 'Regular Shopper';
  } else if (totalSuccessfulTransactions >= 3) {
    nextBadge = 'Active Buyer';
  }

  let isUpgraded = false;

  // Jika level badge naik, update di database dan berikan bonus poin pencapaian
  if (nextBadge !== currentBadge) {
    isUpgraded = true;
    const upgradeBonusPoints = 500; // Bonus 500 poin karena naik level badge!

    await supabase
      .from('profiles')
      .update({ 
        loyalty_badge: nextBadge,
        points: newPoints + upgradeBonusPoints 
      })
      .eq('id', userId);

    await supabase.from('point_history').insert({
      user_id: userId,
      amount: upgradeBonusPoints,
      type: 'bonus_badge_upgrade',
      description: `Selamat! Badge Anda naik level menjadi ${nextBadge} (+500 Poin Bonus)`
    });
  }

  return {
    success: true,
    earnedPoints,
    earnedCoins,
    currentBadge,
    newBadge: nextBadge,
    isUpgraded,
  };
}