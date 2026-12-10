// src/actions/shipping-actions.ts
'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export async function addShippingZone(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) throw new Error('Unauthorized');

  const zone_name = formData.get('zone_name') as string;
  const estimated_delivery = formData.get('estimated_delivery') as string;
  const regionsStr = formData.get('regions') as string;

  const regions = regionsStr ? regionsStr.split(',').map(r => r.trim()).filter(Boolean) : [];

  const { error } = await supabase.from('shipping_zones').insert({
    vendor_id: user.id,
    zone_name,
    shipping_methods: [estimated_delivery || 'Standard Delivery'],
    regions
  });

  if (error) throw new Error(error.message);
  revalidatePath('/vendor/settings/shipping');
  return { success: true };
}

export async function updateShippingZone(id: number, formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) throw new Error('Unauthorized');

  const zone_name = formData.get('zone_name') as string;
  const estimated_delivery = formData.get('estimated_delivery') as string;
  const regionsStr = formData.get('regions') as string;

  const regions = regionsStr ? regionsStr.split(',').map(r => r.trim()).filter(Boolean) : [];

  const { error } = await supabase.from('shipping_zones').update({
    zone_name,
    shipping_methods: [estimated_delivery || 'Standard Delivery'],
    regions
  }).eq('id', id);

  if (error) throw new Error(error.message);
  revalidatePath('/vendor/settings/shipping');
  return { success: true };
}

export async function deleteShippingZone(id: number) {
  const supabase = await createClient();
  const { error } = await supabase.from('shipping_zones').delete().eq('id', id);
  if (error) throw new Error(error.message);
  revalidatePath('/vendor/settings/shipping');
  return { success: true };
}

export async function addDeliveryTime(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) throw new Error('Unauthorized');

  const option_text = formData.get('option_text') as string;

  const { error } = await supabase.from('shipping_delivery_times').insert({
    vendor_id: user.id,
    option_text
  });

  if (error) throw new Error(error.message);
  revalidatePath('/vendor/settings/shipping');
  return { success: true };
}

export async function updateDeliveryTime(id: number, formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) throw new Error('Unauthorized');

  const option_text = formData.get('option_text') as string;

  const { error } = await supabase.from('shipping_delivery_times').update({
    option_text
  }).eq('id', id);

  if (error) throw new Error(error.message);
  revalidatePath('/vendor/settings/shipping');
  return { success: true };
}

export async function deleteDeliveryTime(id: number) {
  const supabase = await createClient();
  const { error } = await supabase.from('shipping_delivery_times').delete().eq('id', id);
  if (error) throw new Error(error.message);
  revalidatePath('/vendor/settings/shipping');
  return { success: true };
}