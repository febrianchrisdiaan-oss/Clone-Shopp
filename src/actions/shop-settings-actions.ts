// src/actions/shop-settings-actions.ts
'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export async function updateShopSettings(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    throw new Error('Unauthorized');
  }

  const shop_name = formData.get('shop_name') as string;
  const shop_description = formData.get('shop_description') as string;
  const show_whatsapp = formData.get('show_whatsapp') === 'yes';
  const whatsapp_number = formData.get('whatsapp_number') as string;
  const rss_enabled = formData.get('rss_enabled') === 'enable';
  const vacation_enabled = formData.get('vacation_enabled') === 'true';
  const vacation_message = formData.get('vacation_message') as string;

  // Update secara serentak ke tabel profiles
  const { error } = await supabase
    .from('profiles')
    .update({
      shop_name,
      shop_description,
      show_whatsapp,
      whatsapp_number,
      rss_enabled,
      vacation_enabled,
      vacation_message,
      updated_at: new Date().toISOString(),
    })
    .eq('id', user.id);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath('/vendor/settings/shop');
  revalidatePath('/profile'); // Menyelaraskan halaman profil publik
  return { success: true };
}