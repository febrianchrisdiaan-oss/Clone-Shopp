// src/actions/auth.ts
'use server';

import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

export async function login(formData: FormData) {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  if (!email || !password) {
    return { error: 'Email dan password wajib diisi.' };
  }

  const supabase = await createClient();

  // 1. WAJIB: Hapus sesi lama terlebih dahulu agar cookie dan token tidak bentrok/tertinggal
  await supabase.auth.signOut();

  // 2. Lakukan sign in untuk akun baru yang diinput
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return { error: error.message };
  }

  // Ambil data profil untuk mengecek role user yang benar-benar baru login
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', data.user.id)
    .single();

  const role = profile?.role || 'member';

  // 3. Arahkan berdasarkan role masing-masing
  if (role === 'member') {
    redirect('/');
  }

  if (role === 'vendor' || role === 'super_admin') {
    redirect('/vendor');
  }

  if (role === 'courier') {
    redirect('/courier/orders');
  }

  // Jika role tidak dikenali sama sekali
  await supabase.auth.signOut();
  return { error: 'Akses ditolak. Role akun tidak valid.' };
}