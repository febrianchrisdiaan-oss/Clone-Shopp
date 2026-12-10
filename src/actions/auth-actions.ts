// src/actions/auth-actions.ts
'use server';

import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';

export async function logout() {
  const supabase = await createClient();
  
  // Hapus sesi di Supabase
  await supabase.auth.signOut();
  
  // Refresh cache halaman utama lalu arahkan kembali ke Beranda
  revalidatePath('/');
  redirect('/');
}