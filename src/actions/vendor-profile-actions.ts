// src/actions/vendor-profile-actions.ts
'use server';

import { createClient } from '@/lib/supabase/server';

export async function updateVendorProfile(formData: FormData) {
  const supabase = await createClient();

  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) {
    throw new Error('Unauthorized');
  }

  const storeName = formData.get('store_name') as string;
  const fullName = formData.get('full_name') as string;
  const location = formData.get('location') as string;
  
  const avatarFile = formData.get('avatar') as File;
  const bannerFile = formData.get('banner') as File;

  let avatarUrl = formData.get('existing_avatar') as string;
  let bannerUrl = formData.get('existing_banner') as string;

  // 1. Upload Avatar Baru jika ada
  if (avatarFile && avatarFile.size > 0) {
    const avatarFileName = `avatar-${user.id}-${Date.now()}-${avatarFile.name.replace(/\s+/g, '-')}`;
    const { error: avatarUploadError } = await supabase.storage.from('avatars').upload(avatarFileName, avatarFile);

    if (!avatarUploadError) {
      const { data: pubUrl } = supabase.storage.from('avatars').getPublicUrl(avatarFileName);
      avatarUrl = pubUrl.publicUrl;
    }
  }

  // 2. Upload Banner Toko Baru jika ada
  if (bannerFile && bannerFile.size > 0) {
    const bannerFileName = `banner-${user.id}-${Date.now()}-${bannerFile.name.replace(/\s+/g, '-')}`;
    const { error: bannerUploadError } = await supabase.storage.from('products').upload(bannerFileName, bannerFile);

    if (!bannerUploadError) {
      const { data: pubUrl } = supabase.storage.from('products').getPublicUrl(bannerFileName);
      bannerUrl = pubUrl.publicUrl;
    }
  }

  // 3. Simpan Perubahan ke Tabel Profiles
  const updatePayload: any = {
    store_name: storeName,
    full_name: fullName,
    location: location,
    avatar_url: avatarUrl,
    banner_url: bannerUrl,
    updated_at: new Date().toISOString()
  };

  const { error } = await supabase
    .from('profiles')
    .update(updatePayload)
    .eq('id', user.id);

  if (error) {
    throw new Error(error.message);
  }
}