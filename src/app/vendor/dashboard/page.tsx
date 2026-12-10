// src/app/vendor/page.tsx
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

export default async function AdminDashboard() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    redirect('/vendor/login');
  }

  // Cek role super_admin
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  // UBAH DISINI: Cek 'super_admin'
  if (!profile || profile.role !== 'vendor') {
    redirect('/');
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="bg-white border border-gray-200 rounded-xl p-8 shadow-xs space-y-4">
        <h1 className="text-2xl font-black text-gray-900">Selamat Datang di Panel Super Admin Modesy</h1>
        <p className="text-xs text-gray-500">Anda masuk sebagai Super Administrator yang terverifikasi.</p>
      </div>
    </div>
  );
}