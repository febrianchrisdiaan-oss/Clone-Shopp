// src/app/vendor/settings/policies/page.tsx
import { createClient } from '@/lib/supabase/server';
import ShopPoliciesClient from '@/components/vendor/ShopPoliciesClient';

export default async function ShopPoliciesPage() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  const vendorId = user?.id;

  if (!vendorId) {
    return <div className="p-8 text-xs text-gray-500">Silakan login sebagai vendor terlebih dahulu.</div>;
  }

  // Ambil data kebijakan toko dari tabel profiles
  const { data: profile } = await supabase
    .from('profiles')
    .select('policies_enabled, policies_content')
    .eq('id', vendorId)
    .single();

  return (
    <div className="space-y-6">
      <ShopPoliciesClient initialData={profile || {}} />
    </div>
  );
}