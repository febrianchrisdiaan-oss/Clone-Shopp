// src/app/vendor/login/page.tsx
'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      console.log('1. Memulai proses sign in...');
      // 1. Proses Sign In Auth Supabase
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError || !authData.user) {
        throw new Error(authError?.message || 'Gagal masuk. Periksa kembali email dan password.');
      }

      console.log('2. Sign in sukses, memeriksa tabel profiles...');
      // 2. Cek apakah user ini memiliki role 'super_admin' di tabel profiles
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', authData.user.id)
        .single();

      if (profileError) {
        console.error('Error profile:', profileError);
        throw new Error('Data profil tidak ditemukan atau gagal dimuat.');
      }

      if (profileData?.role !== 'super_admin') {
        await supabase.auth.signOut();
        throw new Error('Akses ditolak. Akun Anda bukan seorang Super Admin.');
      }

      console.log('3. Berhasil! Mengarahkan ke /vendor...');
      // 3. Jika lolos, arahkan ke dasbor admin
      router.push('/vendor');
      router.refresh();
      
    } catch (err: any) {
      console.error('Login Error:', err.message);
      setError(err.message || 'Terjadi kesalahan sistem.');
      setLoading(false); // Wajib reset loading agar tombol tidak stuck
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      <div className="max-w-md w-full bg-white rounded-xl shadow-md p-8 space-y-6">
        <div className="text-center space-y-1">
          <h2 className="text-2xl font-black text-gray-900 tracking-tight">Super Admin Login</h2>
          <p className="text-xs text-gray-500">Masuk untuk mengelola platform Modesy</p>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 text-xs p-3 rounded border border-red-200">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Email Admin</label>
            <input 
              type="email" 
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@modesy.com"
              className="w-full px-3 py-2 text-xs border border-gray-300 rounded focus:outline-none focus:border-teal-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Password</label>
            <input 
              type="password" 
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3 py-2 text-xs border border-gray-300 rounded focus:outline-none focus:border-teal-500"
            />
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-gray-900 hover:bg-gray-800 text-white text-xs font-bold py-3 rounded transition-colors shadow-sm disabled:opacity-50"
          >
            {loading ? 'Memeriksa Akses...' : 'Masuk ke Dasbor'}
          </button>
        </form>
      </div>
    </div>
  );
}