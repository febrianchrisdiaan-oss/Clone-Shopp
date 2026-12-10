// src/app/vendor/settings/shop/page.tsx
import { createClient } from '@/lib/supabase/server';
import ShopSettingsClient from '@/components/vendor/ShopSettingsClient';

export default async function ShopSettingsPage() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  const vendorId = user?.id;

  if (!vendorId) {
    return <div className="p-8 text-xs text-gray-500">Silakan login sebagai vendor terlebih dahulu.</div>;
  }

  // Ambil data pengaturan toko dari tabel profiles
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', vendorId)
    .single();

  return (
    <div className="space-y-6">
      <ShopSettingsClient initialData={profile || {}} />
    </div>
  );
}