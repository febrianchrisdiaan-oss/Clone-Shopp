// src/actions/cart.ts
'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export async function addToCart(productId: string, quantity: number = 1) {
  const supabase = await createClient();

  // 1. Ambil user yang sedang login
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    return { error: 'Anda harus login terlebih dahulu sebagai member.' };
  }

  // 2. Cek apakah produk sudah ada di keranjang (tabel cart_items)
  const { data: existingItem, error: fetchError } = await supabase
    .from('cart_items')
    .select('id, quantity')
    .eq('user_id', user.id)
    .eq('product_id', productId)
    .maybeSingle();

  if (fetchError) {
    return { error: fetchError.message };
  }

  if (existingItem) {
    // Update kuantitas jika sudah ada
    const { error: updateError } = await supabase
      .from('cart_items')
      .update({ quantity: existingItem.quantity + quantity })
      .eq('id', existingItem.id);

    if (updateError) {
      return { error: updateError.message };
    }
  } else {
    // Insert baru jika belum ada
    const { error: insertError } = await supabase
      .from('cart_items')
      .insert({
        user_id: user.id,
        product_id: productId,
        quantity: quantity,
      });

    if (insertError) {
      return { error: insertError.message };
    }
  }

  revalidatePath('/cart');
  return { success: true };
}