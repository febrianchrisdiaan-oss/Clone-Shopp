// src/app/vendor/refunds/page.tsx
import { createClient } from '@/lib/supabase/server';
import RefundsTable from '@/components/vendor/RefundsTable';

export default async function VendorRefundsPage() {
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

  let refundsData: any[] = [];

  if (productIds.length > 0) {
    // 3. Ambil data dari tabel refund_requests yang terkait dengan produk vendor
    const { data: refunds, error } = await supabase
      .from('refund_requests')
      .select('*, products(title), profiles(full_name)')
      .in('product_id', productIds)
      .order('created_at', { ascending: false });

    if (!error && refunds) {
      refundsData = refunds;
    }
  }

  return (
    <div className="space-y-6">
      <RefundsTable initialRefunds={refundsData} />
    </div>
  );
}