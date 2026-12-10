// src/actions/shop-policies-actions.ts
'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export async function updateShopPolicies(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    throw new Error('Unauthorized');
  }

  const policies_enabled = formData.get('policies_enabled') === 'true';
  const policies_content = formData.get('policies_content') as string;

  const { error } = await supabase
    .from('profiles')
    .update({
      policies_enabled,
      policies_content,
      updated_at: new Date().toISOString(),
    })
    .eq('id', user.id);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath('/vendor/settings/policies');
  return { success: true };
}