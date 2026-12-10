// src/actions/checkout.ts
'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

export async function processCheckout(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return { error: "Anda harus login terlebih dahulu." };

  const address = formData.get('address') as string;
  const shippingMethod = formData.get('shipping_method') as string;
  const shippingCost = Number(formData.get('shipping_cost') || 0);
  const paymentMethod = formData.get('payment_method') as string;
  const couponId = formData.get('coupon_id') as string;
  const selectedCartIdsStr = formData.get('selected_cart_ids') as string;
  const selectedCartIds = selectedCartIdsStr ? selectedCartIdsStr.split(',') : [];

  if (!address || !paymentMethod) {
    return { error: "Alamat pengiriman dan metode pembayaran wajib dipilih." };
  }

  // 1. Cek blacklist COD
  const { data: profile } = await supabase
    .from('profiles')
    .select('is_cod_blacklisted')
    .eq('id', user.id)
    .single();

  if (profile?.is_cod_blacklisted && paymentMethod.includes('COD')) {
    return { error: "Maaf, akun Anda ditangguhkan dari metode pembayaran COD karena riwayat pengembalian/penolakan paket." };
  }

  // 2. Ambil data keranjang murni milik user
  let query = supabase
    .from('cart_items')
    .select('id, quantity, product_id, products(id, title, price, stock, vendor_id)')
    .eq('user_id', user.id);

  if (selectedCartIds.length > 0) {
    query = query.in('id', selectedCartIds);
  }

  const { data: cartItems, error: cartError } = await query;

  if (cartError || !cartItems || cartItems.length === 0) {
    return { error: "Tidak ada produk yang dipilih untuk checkout." };
  }

  // 3. Validasi Stok Real-Time
  for (const item of cartItems) {
    const prod = item.products as any;
    if (prod && prod.stock < item.quantity) {
      return { error: `Stok produk "${prod.title || 'Barang'}" tidak mencukupi (Sisa stok: ${prod.stock}).` };
    }
  }

  // 4. Hitung Subtotal
  let subtotal = 0;
  cartItems.forEach(item => {
    const productPrice = (item.products as any)?.price || 0;
    subtotal += productPrice * item.quantity;
  });

  // 5. Cek & Kalkulasi Diskon Kupon jika dipilih
  let discountAmount = 0;
  if (couponId) {
    const { data: coupon } = await supabase
      .from('coupons')
      .select('*')
      .eq('id', couponId)
      .single();

    if (coupon) {
      const minSpend = coupon.minimum_order ?? coupon.min_spend ?? 0;
      if (subtotal >= minSpend) {
        const rate = coupon.discount_rate ?? coupon.discount_value ?? 0;
        discountAmount = (subtotal * rate) / 100;

        // A. Tandai kupon di tabel member_coupons sebagai terpakai
        await supabase
          .from('member_coupons')
          .update({ is_used: true })
          .eq('user_id', user.id)
          .eq('coupon_id', couponId);

        // B. Tambah used_count pada tabel coupons
        const currentUsed = coupon.used_count || 0;
        await supabase
          .from('coupons')
          .update({ used_count: currentUsed + 1 })
          .eq('id', couponId);
      }
    }
  }

  const taxableAmount = Math.max(0, subtotal - discountAmount);
  const tax = taxableAmount * 0.05; 
  const codHandlingFee = paymentMethod.includes('COD') ? 2.50 : 0; 
  const totalAmount = taxableAmount + tax + shippingCost + codHandlingFee;

  // 6. Buat transaksi di tabel 'orders' (Status DIJAMIN 'pending')
  const { data: order, error: orderError } = await supabase
    .from('orders')
    .insert({
      user_id: user.id,
      total_amount: totalAmount,
      shipping_address: address,
      shipping_method: shippingMethod,
      payment_method: paymentMethod,
      status: 'pending', // Status awal wajib pending agar masuk ke antrean vendor
    })
    .select()
    .single();

  if (orderError) return { error: orderError.message };

  // 7. Masukkan rincian item ke 'order_items' & kurangi stok produk
  for (const item of cartItems) {
    const prod = item.products as any;
    
    const { error: itemInsertError } = await supabase.from('order_items').insert({
      order_id: order.id,
      product_id: prod.id,
      quantity: item.quantity,
      price: prod.price,
      vendor_id: prod.vendor_id
    });

    if (itemInsertError) {
      return { error: `Gagal menyimpan rincian pesanan: ${itemInsertError.message}` };
    }

    const { error: stockUpdateError } = await supabase
      .from('products')
      .update({ stock: prod.stock - item.quantity })
      .eq('id', prod.id);

    if (stockUpdateError) {
      return { error: `Gagal memperbarui stok produk: ${stockUpdateError.message}` };
    }
  }

  // 8. Hapus item yang di-checkout dari keranjang
  const cartIdsToRemove = cartItems.map(i => i.id);
  await supabase.from('cart_items').delete().in('id', cartIdsToRemove);

  revalidatePath('/cart');
  revalidatePath('/checkout');
  revalidatePath('/profile');
  revalidatePath('/vendor/orders');
  revalidatePath('/my-coupons');

  redirect(`/checkout/success?order_id=${order.id}`);
}