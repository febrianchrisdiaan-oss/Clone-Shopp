// src/actions/coupon-actions.ts
'use server';

import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';

export async function createCoupon(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Unauthorized: Silakan login terlebih dahulu.");
  }

  const rawCode = (formData.get('coupon_code') as string || '').trim();
  const coupon_code = rawCode.toUpperCase();
  const discount_rate = parseFloat(formData.get('discount_rate') as string) || 0;
  const number_of_coupons = parseInt(formData.get('number_of_coupons') as string) || 100;
  const minimum_order = parseFloat(formData.get('minimum_order') as string) || 0;
  const usage_type = formData.get('usage_type') as string || 'single';
  const is_public = formData.get('is_public') === 'yes';
  const expiry_date = formData.get('expiry_date') as string;

  const { error } = await supabase.from('coupons').insert({
    vendor_id: user.id,
    coupon_code: coupon_code,
    code: coupon_code,
    discount_rate: discount_rate,
    discount_value: discount_rate,
    number_of_coupons: number_of_coupons,
    minimum_order: minimum_order,
    min_spend: minimum_order,
    usage_type: usage_type,
    is_public: is_public,
    expiry_date: expiry_date ? new Date(expiry_date).toISOString() : new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
    status: 'Active',
    used_count: 0
  });

  if (error) {
    throw new Error(`Gagal membuat kupon: ${error.message}`);
  }

  revalidatePath('/vendor/coupons');
  revalidatePath(`/profile/${user.id}`);
  redirect('/vendor/coupons');
}

export async function deleteCoupon(id: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  
  const { error } = await supabase.from('coupons').delete().eq('id', id);
  if (error) throw new Error(error.message);

  revalidatePath('/vendor/coupons');
  if (user) {
    revalidatePath(`/profile/${user.id}`);
  }
}

// Fungsi untuk member mengklaim kupon (Sistem Shopee)
export async function claimCoupon(couponId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, message: 'Silakan login terlebih dahulu untuk mengklaim kupon.' };
  }

  // Cek apakah sudah pernah diklaim
  const { data: existing } = await supabase
    .from('member_coupons')
    .select('id')
    .eq('user_id', user.id)
    .eq('coupon_id', couponId)
    .single();

  if (existing) {
    return { success: false, message: 'Anda sudah mengklaim kupon ini sebelumnya!' };
  }

  const { error } = await supabase.from('member_coupons').insert({
    user_id: user.id,
    coupon_id: couponId,
    is_used: false
  });

  if (error) {
    return { success: false, message: `Gagal mengklaim kupon: ${error.message}` };
  }

  revalidatePath('/profile');
  revalidatePath('/cart');
  revalidatePath('/checkout');
  return { success: true, message: 'Kupon berhasil diklaim! Kupon tersimpan di dompet Anda.' };
}

// Mengambil daftar kupon yang sudah diklaim oleh user aktif
export async function getMyClaimedCoupons() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return [];

  const { data, error } = await supabase
    .from('member_coupons')
    .select(`
      id,
      is_used,
      claimed_at,
      coupons (
        id,
        coupon_code,
        code,
        discount_rate,
        discount_value,
        minimum_order,
        min_spend,
        expiry_date,
        title,
        description,
        vendor_id
      )
    `)
    .eq('user_id', user.id)
    .eq('is_used', false);

  if (error || !data) return [];
  
  return data.map((item: any) => ({
    claimId: item.id,
    isUsed: item.is_used,
    ...item.coupons
  }));
}

// Validasi kupon saat checkout
export async function validateAndApplyCoupon(codeOrId: string, cartTotal: number = 0) {
  const supabase = await createClient();
  const cleanInput = (codeOrId || '').trim();

  if (!cleanInput) {
    return { success: false, message: 'Kode kupon tidak boleh kosong.' };
  }

  let { data: coupons, error } = await supabase
    .from('coupons')
    .select('*')
    .ilike('coupon_code', cleanInput);

  if (!coupons || coupons.length === 0) {
    const resCode = await supabase
      .from('coupons')
      .select('*')
      .ilike('code', cleanInput);
    coupons = resCode.data;
  }

  if ((!coupons || coupons.length === 0) && cleanInput.length > 20) {
    const resId = await supabase
      .from('coupons')
      .select('*')
      .eq('id', cleanInput);
    coupons = resId.data;
  }

  if (!coupons || coupons.length === 0) {
    return { success: false, message: 'Kode kupon tidak valid atau tidak ditemukan.' };
  }

  const coupon = coupons[0];
  const minSpend = coupon.minimum_order ?? coupon.min_spend ?? 0;
  
  if (cartTotal > 0 && cartTotal < minSpend) {
    return { success: false, message: `Minimum belanja untuk kupon ini adalah $${Number(minSpend).toFixed(2)}.` };
  }

  const discountRate = coupon.discount_rate ?? coupon.discount_value ?? 0;
  const discountAmount = cartTotal > 0 ? (cartTotal * discountRate) / 100 : 0;

  return {
    success: true,
    message: `Kupon berhasil digunakan! Diskon ${discountRate}% diterapkan.`,
    coupon: coupon,
    discountRate: discountRate,
    discountAmount: discountAmount
  };
}