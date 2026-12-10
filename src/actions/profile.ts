// src/app/actions/profile.ts
'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export async function updateProfile(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return { error: "Unauthorized" };

  const full_name = formData.get('full_name') as string;
  const store_name = formData.get('store_name') as string;
  const location = formData.get('location') as string;
  const avatar_url = formData.get('avatar_url') as string;
  const banner_url = formData.get('banner_url') as string;

  // Siapkan data payload secara dinamis
  const updateData: any = {
    id: user.id,
    email: user.email,
    updated_at: new Date().toISOString(),
  };

  if (full_name !== null) updateData.full_name = full_name;
  if (store_name !== null) updateData.store_name = store_name;
  if (location !== null) updateData.location = location;
  
  // Sertakan avatar_url & banner_url jika ada yang baru diunggah
  if (avatar_url) {
    updateData.avatar_url = avatar_url;
  }
  if (banner_url) {
    updateData.banner_url = banner_url;
  }

  const { error } = await supabase
    .from('profiles')
    .upsert(updateData, { onConflict: 'id' });

  if (error) {
    console.error("Supabase upsert error:", error.message);
    return { error: error.message };
  }

  revalidatePath('/profile');
  revalidatePath(`/profile/${user.id}`);

  return { success: true };
}