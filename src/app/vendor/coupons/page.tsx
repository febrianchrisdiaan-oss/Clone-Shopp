// src/app/vendor/coupons/page.tsx
import { createClient } from '@/lib/supabase/server';
import CouponsTable from '@/components/vendor/CouponsTable';
import { redirect } from 'next/navigation';

export default async function CouponsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // Hanya ambil kupon yang dibuat oleh vendor ini sendiri
  const { data: coupons } = await supabase
    .from('coupons')
    .select('*')
    .eq('vendor_id', user.id)
    .order('created_at', { ascending: false });

  return <CouponsTable initialCoupons={coupons || []} />;
}