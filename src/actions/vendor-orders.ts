// src/actions/vendor-orders.ts
'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

// 1. Ambil pesanan khusus Vendor (Tanpa auto-complete instan agar alur jelas)
export async function getVendorOrders() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return { error: 'Unauthorized', orders: [] };

  const { data: products, error: prodError } = await supabase
    .from('products')
    .select('id, title, image_url, vendor_id')
    .eq('vendor_id', user.id);

  if (prodError || !products || products.length === 0) {
    return { orders: [] };
  }

  const productIds = products.map(p => p.id);

  const { data: orderItems, error: itemsError } = await supabase
    .from('order_items')
    .select('order_id, product_id, quantity, price')
    .in('product_id', productIds);

  if (itemsError || !orderItems || orderItems.length === 0) {
    return { orders: [] };
  }

  const orderIds = Array.from(new Set(orderItems.map(item => item.order_id)));

  const { data: ordersData, error: ordersError } = await supabase
    .from('orders')
    .select('id, user_id, total_amount, shipping_address, shipping_method, payment_method, status, created_at, updated_at')
    .in('id', orderIds);

  if (ordersError || !ordersData || ordersData.length === 0) {
    return { orders: [] };
  }

  const userIds = Array.from(new Set(ordersData.map(o => o.user_id).filter(Boolean)));
  const profileMap = new Map();
  if (userIds.length > 0) {
    const { data: profilesData } = await supabase.from('profiles').select('id, full_name, email').in('id', userIds);
    profilesData?.forEach(prof => profileMap.set(prof.id, prof));
  }

  const productMap = new Map();
  products.forEach(p => productMap.set(p.id, p));

  const orderMap = new Map();
  ordersData.forEach((ord: any) => {
    const prof = profileMap.get(ord.user_id) || {};
    orderMap.set(ord.id, { ...ord, profiles: prof, items: [] });
  });

  orderItems.forEach((item: any) => {
    const order = orderMap.get(item.order_id);
    const prod = productMap.get(item.product_id);
    if (order) {
      order.items.push({ title: prod?.title, image_url: prod?.image_url, quantity: item.quantity, price: item.price });
    }
  });

  const finalOrders = Array.from(orderMap.values());
  return { orders: finalOrders };
}

// 2. Vendor menyerahkan paket ke ekspedisi (Status berubah jadi 'handed_to_courier')
export async function vendorHandOverToCourier(orderId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'Unauthorized' };

  const { error } = await supabase
    .from('orders')
    .update({ status: 'handed_to_courier' })
    .eq('id', orderId);

  if (error) return { error: error.message };
  revalidatePath('/vendor/orders');
  return { success: true };
}

// 3. Kurir Update Status ('in_transit' atau 'delivered')
export async function updateCourierOrderStatus(orderId: string, newStatus: 'in_transit' | 'delivered') {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'Unauthorized' };

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
  if (!profile || (profile.role !== 'courier' && profile.role !== 'super_admin')) {
    return { error: 'Akses khusus Kurir.' };
  }

  const { error } = await supabase
    .from('orders')
    .update({ status: newStatus })
    .eq('id', orderId);

  if (error) return { error: error.message };
  revalidatePath('/courier/orders');
  return { success: true };
}

// 4. Pembeli Konfirmasi Terima Pesanan (Status berubah jadi 'completed')
export async function confirmOrderReceived(orderId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'Unauthorized' };

  const { error } = await supabase
    .from('orders')
    .update({ status: 'completed' })
    .eq('id', orderId)
    .eq('user_id', user.id);

  if (error) return { error: error.message };
  revalidatePath('/profile');
  revalidatePath('/orders');
  return { success: true };
}

// 5. Fitur Klaim Koin Hadiah (15% dari total pesanan saat status 'completed')
export async function claimOrderCoinReward(orderId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return { error: 'Anda harus login terlebih dahulu.' };

  const { data: order, error: orderError } = await supabase
    .from('orders')
    .select('id, user_id, status, total_amount, coins_claimed')
    .eq('id', orderId)
    .eq('user_id', user.id)
    .single();

  if (orderError || !order) {
    return { error: 'Pesanan tidak ditemukan.' };
  }

  if (order.status !== 'completed') {
    return { error: 'Koin hanya dapat diklaim jika pesanan sudah berstatus Selesai (Completed).' };
  }

  if (order.coins_claimed) {
    return { error: 'Hadiah koin untuk pesanan ini sudah pernah diklaim sebelumnya.' };
  }

  const totalAmount = Number(order.total_amount || 0);
  const earnedCoins = Math.round(totalAmount * 0.15 * 100) / 100;

  const { data: profile } = await supabase
    .from('profiles')
    .select('coins')
    .eq('id', user.id)
    .single();

  const currentCoins = Number(profile?.coins || 0);
  const newCoinsTotal = currentCoins + earnedCoins;

  const { error: profileUpdateError } = await supabase
    .from('profiles')
    .update({ coins: newCoinsTotal })
    .eq('id', user.id);

  if (profileUpdateError) {
    return { error: `Gagal memperbarui koin: ${profileUpdateError.message}` };
  }

  const { error: orderUpdateError } = await supabase
    .from('orders')
    .update({ coins_claimed: true })
    .eq('id', orderId);

  if (orderUpdateError) {
    return { error: `Gagal memperbarui status klaim koin: ${orderUpdateError.message}` };
  }

  revalidatePath('/orders');
  revalidatePath('/profile');
  return { success: true, earnedCoins };
}

// 6. Pembeli Ajukan Pengembalian (Return)
export async function requestOrderReturn(orderId: string, reason: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'Unauthorized' };

  const { error } = await supabase
    .from('orders')
    .update({ status: 'return_requested' }) 
    .eq('id', orderId)
    .eq('user_id', user.id);

  if (error) return { error: error.message };
  revalidatePath('/profile');
  return { success: true };
}

// 7. Fitur Review Produk (Mendukung Foto/Image URL & Batasi 1 kali per order)
export async function submitProductReview(
  productId: string, 
  rating: number, 
  comment: string, 
  imageUrl?: string, 
  orderId?: string
) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'Anda harus login untuk memberi ulasan.' };

  if (orderId) {
    const { data: orderData } = await supabase
      .from('orders')
      .select('id, status, user_id')
      .eq('id', orderId)
      .eq('user_id', user.id)
      .single();

    if (!orderData || !['delivered', 'completed'].includes(orderData.status)) {
      return { error: 'Ulasan ditolak: Pesanan belum selesai atau belum tiba.' };
    }

    const { data: purchasedItem } = await supabase
      .from('order_items')
      .select('id')
      .eq('order_id', orderId)
      .eq('product_id', productId)
      .single();

    if (!purchasedItem) {
      return { error: 'Ulasan ditolak: Produk tidak ditemukan dalam pesanan ini.' };
    }

    const { data: existingReview } = await supabase
      .from('reviews')
      .select('id')
      .eq('user_id', user.id)
      .eq('product_id', productId)
      .eq('order_id', orderId)
      .maybeSingle();

    if (existingReview) {
      return { error: 'Anda sudah memberikan ulasan untuk produk ini pada pesanan tersebut.' };
    }
  } else {
    const { data: userOrders } = await supabase
      .from('orders')
      .select('id')
      .eq('user_id', user.id)
      .in('status', ['delivered', 'completed']);

    if (!userOrders || userOrders.length === 0) {
      return { error: 'Anda hanya dapat mengulas produk yang sudah Anda beli dan terima.' };
    }

    const orderIds = userOrders.map(o => o.id);
    const { data: purchasedItem } = await supabase
      .from('order_items')
      .select('id, order_id')
      .in('order_id', orderIds)
      .eq('product_id', productId)
      .limit(1)
      .single();

    if (!purchasedItem) {
      return { error: 'Ulasan ditolak: Anda belum pernah membeli produk ini.' };
    }
    orderId = purchasedItem.order_id;
  }

  const { error } = await supabase
    .from('reviews')
    .insert({
      product_id: productId,
      user_id: user.id,
      rating,
      comment,
      image_url: imageUrl || null,
      order_id: orderId || null
    });

  if (error) return { error: error.message };
  revalidatePath(`/product/${productId}`);
  revalidatePath('/orders');
  return { success: true };
}

// 8. Vendor Menolak Pesanan & Restock
export async function rejectOrder(orderId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return { error: 'Unauthorized' };

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  if (!profile || (profile.role !== 'vendor' && profile.role !== 'super_admin')) {
    return { error: 'Akses ditolak.' };
  }

  const { data: order } = await supabase
    .from('orders')
    .select('status')
    .eq('id', orderId)
    .single();

  if (!order || (order.status !== 'pending' && order.status !== 'cancellation_requested')) {
    return { error: 'Pesanan ini tidak dapat ditolak.' };
  }

  const { error: updateError } = await supabase
    .from('orders')
    .update({ status: 'rejected' })
    .eq('id', orderId);

  if (updateError) return { error: updateError.message };

  const { data: products } = await supabase
    .from('products')
    .select('id')
    .eq('vendor_id', user.id);

  const productIds = products?.map(p => p.id) || [];

  const { data: orderItems } = await supabase
    .from('order_items')
    .select('product_id, quantity')
    .eq('order_id', orderId)
    .in('product_id', productIds);

  if (orderItems) {
    for (const item of orderItems) {
      const { data: prod } = await supabase
        .from('products')
        .select('stock')
        .eq('id', item.product_id)
        .single();

      if (prod) {
        await supabase
          .from('products')
          .update({ stock: prod.stock + item.quantity })
          .eq('id', item.product_id);
      }
    }
  }

  revalidatePath('/vendor/orders');
  return { success: true };
}

// 9. Member Ajukan Pembatalan
export async function requestOrderCancellation(orderId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return { error: 'Unauthorized.' };

  const { data: order } = await supabase
    .from('orders')
    .select('user_id, status')
    .eq('id', orderId)
    .single();

  if (!order || order.user_id !== user.id) {
    return { error: 'Pesanan tidak ditemukan.' };
  }

  if (order.status !== 'pending') {
    return { error: 'Pembatalan hanya dapat diajukan jika pesanan berstatus Pending.' };
  }

  const { error } = await supabase
    .from('orders')
    .update({ status: 'cancellation_requested' })
    .eq('id', orderId);

  if (error) return { error: error.message };

  revalidatePath('/profile');
  revalidatePath('/vendor/orders');
  return { success: true };
}