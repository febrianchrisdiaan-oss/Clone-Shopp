// src/app/vendor/cod/page.tsx
import { createClient } from '@/lib/supabase/server';
import CodSettingsClient from '@/components/vendor/CodSettingsClient';

export default async function VendorCodPage() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  const vendorId = user?.id;

  if (!vendorId) {
    return <div className="p-8 text-xs text-gray-500">Silakan login sebagai vendor terlebih dahulu.</div>;
  }

  // 1. Ambil data profil vendor (status COD dan hutang)
  const { data: profile } = await supabase
    .from('profiles')
    .select('cod_enabled, cod_debt, cod_debt_limit')
    .eq('id', vendorId)
    .single();

  // 2. Ambil produk milik vendor untuk melacak transaksi COD
  const { data: vendorProducts } = await supabase
    .from('products')
    .select('id')
    .eq('vendor_id', vendorId);

  const productIds = vendorProducts?.map(p => p.id) || [];
  let codTransactions: any[] = [];

  if (productIds.length > 0) {
    const { data: orderItems } = await supabase
      .from('order_items')
      .select('order_id, price, quantity')
      .in('product_id', productIds);

    const orderIds = Array.from(new Set(orderItems?.map(i => i.order_id) || []));

    if (orderIds.length > 0) {
      const { data: orders } = await supabase
        .from('orders')
        .select('*')
        .in('id', orderIds)
        .eq('payment_method', 'cod')
        .order('created_at', { ascending: false });

      if (orders) {
        codTransactions = orders.map(ord => {
          const items = orderItems?.filter(i => i.order_id === ord.id) || [];
          const subtotal = items.reduce((sum, item) => sum + (Number(item.price) * item.quantity), 0);
          const commission = subtotal * 0.1; // Contoh komisi 10%
          return {
            id: ord.id,
            order_number: ord.id.toString().slice(0, 8),
            commission: commission,
            created_at: ord.created_at
          };
        });
      }
    }
  }

  const initialEnabled = profile?.cod_enabled ?? false;
  const initialDebt = Number(profile?.cod_debt || 0);
  const initialDebtLimit = Number(profile?.cod_debt_limit || 30);

  return (
    <CodSettingsClient 
      initialEnabled={initialEnabled}
      initialDebt={initialDebt}
      initialDebtLimit={initialDebtLimit}
      transactions={codTransactions}
    />
  );
}