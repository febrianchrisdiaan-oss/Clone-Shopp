// src/app/vendor/payments/promotion/page.tsx
import { createClient } from '@/lib/supabase/server';
import PromotionPaymentsTable from '@/components/vendor/PromotionPaymentsTable';

export default async function PromotionPaymentsPage() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  const vendorId = user?.id;

  if (!vendorId) {
    return <div className="p-8 text-xs text-gray-500">Silakan login sebagai vendor terlebih dahulu.</div>;
  }

  // Ambil data pembayaran promosi khusus milik vendor yang login
  const { data: payments, error } = await supabase
    .from('promotion_payments')
    .select('*')
    .eq('vendor_id', vendorId)
    .order('created_at', { ascending: false });

  return (
    <div className="space-y-6">
      <PromotionPaymentsTable initialPayments={payments || []} />
    </div>
  );
}