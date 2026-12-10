// src/app/cart/page.tsx
import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';
import { ShoppingBag } from 'lucide-react';
import { revalidatePath } from 'next/cache';
import CartClientContainer from '@/components/cart/CartClientContainer';

export default async function CartPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center space-y-3 px-4 text-center">
        <h2 className="text-xl font-bold text-gray-800">Silakan Login Terlebih Dahulu</h2>
        <Link href="/login" className="bg-teal-500 text-white text-xs font-bold px-6 py-3 rounded-lg shadow-sm">Login</Link>
      </div>
    );
  }

  const { data: cartItems, error: cartError } = await supabase
    .from('cart_items')
    .select('*')
    .eq('user_id', user.id);

  if (cartError) {
    return <div className="p-8 text-red-500 text-xs">Error fetch cart: {cartError.message}</div>;
  }

  if (!cartItems || cartItems.length === 0) {
    return (
      <div className="bg-gray-50 min-h-screen pb-28 p-6 text-xs">
        <div className="max-w-4xl mx-auto space-y-6">
          <h1 className="text-xl font-black text-gray-900">Keranjang Belanja (0)</h1>
          <div className="bg-white rounded-2xl border border-gray-200 p-16 text-center space-y-4 shadow-2xs">
            <ShoppingBag className="w-12 h-12 mx-auto text-gray-300" />
            <p className="text-gray-500">Keranjang belanja Anda masih kosong.</p>
            <Link href="/" className="inline-block bg-teal-500 hover:bg-teal-600 text-white font-bold px-6 py-3 rounded-xl transition-colors">Mulai Belanja</Link>
          </div>
        </div>
      </div>
    );
  }

  const detailedItems = [];
  const vendorIdsSet = new Set<string>();

  for (const item of cartItems) {
    const { data: prod } = await supabase
      .from('products')
      .select('*')
      .eq('id', item.product_id)
      .single();
    
    if (prod) {
      detailedItems.push({ ...item, products: prod });
      if (prod.vendor_id) vendorIdsSet.add(prod.vendor_id);
    }
  }

  const vendorMap = new Map();
  if (vendorIdsSet.size > 0) {
    const { data: profiles } = await supabase
      .from('profiles')
      .select('id, store_name, username, email')
      .in('id', Array.from(vendorIdsSet));

    profiles?.forEach(p => {
      vendorMap.set(p.id, p.store_name || p.username || p.email || 'Official Store');
    });
  }

  const formattedItems = detailedItems.map(item => ({
    ...item,
    vendor_id: item.products.vendor_id || 'unknown_vendor',
    vendor_name: vendorMap.get(item.products.vendor_id) || 'Official Store'
  }));

  async function removeItem(cartId: string) {
    'use server';
    const subClient = await createClient();
    await subClient.from('cart_items').delete().eq('id', cartId);
    revalidatePath('/cart');
  }

  async function updateQuantity(cartId: string, newQty: number) {
    'use server';
    const subClient = await createClient();
    if (newQty <= 0) {
      await subClient.from('cart_items').delete().eq('id', cartId);
    } else {
      await subClient.from('cart_items').update({ quantity: newQty }).eq('id', cartId);
    }
    revalidatePath('/cart');
  }

  return (
    <CartClientContainer 
      initialItems={formattedItems} 
      removeItemAction={removeItem} 
      updateQtyAction={updateQuantity} 
    />
  );
}