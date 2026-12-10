// src/app/vendor/payments/membership/page.tsx
import { createClient } from '@/lib/supabase/server';
import MembershipPaymentsTable from '@/components/vendor/MembershipPaymentsTable';

export default async function MembershipPaymentsPage() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  const vendorId = user?.id;

  if (!vendorId) {
    return <div className="p-8 text-xs text-gray-500">Silakan login sebagai vendor terlebih dahulu.</div>;
  }

  // Ambil data pembayaran membership khusus milik vendor yang login
  const { data: payments, error } = await supabase
    .from('membership_payments')
    .select('*')
    .eq('vendor_id', vendorId)
    .order('created_at', { ascending: false });

  return (
    <div className="space-y-6">
      <MembershipPaymentsTable initialPayments={payments || []} />
    </div>
  );
}