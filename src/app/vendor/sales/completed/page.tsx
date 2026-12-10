// src/app/vendor/sales/completed/page.tsx
import { createClient } from '@/lib/supabase/server';
import SalesTable from '@/components/vendor/SalesTable';

export default async function CompletedSalesPage() {
  const supabase = await createClient();

  // 1. Ambil data user yang sedang login (Vendor)
  const { data: { user } } = await supabase.auth.getUser();
  const vendorId = user?.id;

  if (!vendorId) {
    return <div className="p-8 text-xs text-gray-500">Silakan login sebagai vendor terlebih dahulu.</div>;
  }

  // 2. Ambil semua produk milik vendor ini
  const { data: vendorProducts } = await supabase
    .from('products')
    .select('id')
    .eq('vendor_id', vendorId);

  const productIds = vendorProducts?.map(p => p.id) || [];

  let completedSalesData: any[] = [];

  if (productIds.length > 0) {
    // 3. Ambil data order_items yang mencakup produk milik vendor ini
    const { data: orderItems } = await supabase
      .from('order_items')
      .select('order_id, price, quantity')
      .in('product_id', productIds);

    const orderIds = Array.from(new Set(orderItems?.map(item => item.order_id) || []));

    if (orderIds.length > 0) {
      // 4. Ambil data pesanan (orders) yang khusus berstatus completed atau delivered
      const { data: orders } = await supabase
        .from('orders')
        .select('*')
        .in('id', orderIds)
        .in('status', ['completed', 'delivered'])
        .order('created_at', { ascending: false });

      if (orders) {
        completedSalesData = orders.map(ord => {
          const itemsInOrder = orderItems?.filter(i => i.order_id === ord.id) || [];
          const orderSubtotal = itemsInOrder.reduce((sum, item) => sum + (Number(item.price) * item.quantity), 0);
          
          return {
            ...ord,
            total: orderSubtotal,
          };
        });
      }
    }
  }

  return (
    <div className="space-y-6">
      <SalesTable initialSales={completedSalesData} />
    </div>
  );
}