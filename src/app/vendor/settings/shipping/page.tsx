// src/app/vendor/settings/shipping/page.tsx
import { createClient } from '@/lib/supabase/server';
import ShippingSettingsClient from '@/components/vendor/ShippingSettingsClient';

export default async function ShippingSettingsPage() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  const vendorId = user?.id;

  if (!vendorId) {
    return <div className="p-8 text-xs text-gray-500">Silakan login sebagai vendor terlebih dahulu.</div>;
  }

  // Ambil data shipping zones
  const { data: zones } = await supabase
    .from('shipping_zones')
    .select('*')
    .eq('vendor_id', vendorId)
    .order('created_at', { ascending: false });

  // Ambil data delivery times
  const { data: deliveryTimes } = await supabase
    .from('shipping_delivery_times')
    .select('*')
    .eq('vendor_id', vendorId)
    .order('created_at', { ascending: false });

  return (
    <div className="space-y-6">
      <ShippingSettingsClient 
        initialZones={zones || []} 
        initialDeliveryTimes={deliveryTimes || []} 
      />
    </div>
  );
}