// src/app/(auth)/login/page.tsx
'use client';

import { createClient } from '@/lib/supabase/client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { X } from 'lucide-react';

interface LoginPageProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export default function LoginPage({ isOpen = true, onClose }: LoginPageProps) {
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  // Jika modal ditutup, jangan tampilkan apa pun
  if (!isOpen) return null;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    try {
      const { error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) throw authError;

      // Jika dipanggil dari header (memiliki fungsi onClose), tutup modal dan muat ulang halaman mulus
      if (onClose) {
        onClose();
        window.location.reload();
      } else {
        // Jika diakses langsung via URL /login
        router.refresh();
        window.location.href = '/';
      }
    } catch (err: any) {
      setError(err.message || 'Email atau password salah.');
      setIsLoading(false);
    }
  }

  async function handleGoogleLogin() {
    setIsGoogleLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (error) throw error;
    } catch (err: any) {
      alert(`Gagal login dengan Google: ${err.message}`);
      setIsGoogleLoading(false);
    }
  }

  const handleCloseModal = () => {
    if (onClose) {
      onClose();
    } else {
      router.push('/');
    }
  };

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
      {/* Kotak Modal Card yang Melayang */}
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-gray-100 p-8 space-y-6 relative animate-in fade-in zoom-in-95 duration-200">
        
        {/* Tombol Silang (X) untuk Tutup */}
        <button 
          onClick={handleCloseModal}
          type="button"
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-700 p-1.5 rounded-full hover:bg-gray-100 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center space-y-1">
          <h1 className="text-2xl font-bold text-gray-900">Login</h1>
          <p className="text-xs text-gray-500">
            Masuk ke akun Anda untuk melanjutkan
          </p>
        </div>

        {/* Tombol Google Login */}
        <button
          onClick={handleGoogleLogin}
          disabled={isGoogleLoading}
          type="button"
          className="w-full flex items-center justify-center space-x-3 py-3 px-4 border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors text-xs font-bold text-gray-700 cursor-pointer shadow-2xs disabled:opacity-50"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"/>
            <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.95H1.19v3.15C3.17 21.32 7.23 24 12 24z"/>
            <path fill="#FBBC05" d="M5.28 14.25c-.25-.72-.38-1.49-.38-2.25s.13-1.53.38-2.25V6.6H1.19C.43 8.15 0 9.89 0 12s.43 3.85 1.19 5.4l4.09-3.15z"/>
            <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.23 0 3.17 2.68 1.19 6.6l4.09 3.15c.95-2.84 3.6-4.95 6.72-4.95z"/>
          </svg>
          <span>{isGoogleLoading ? 'Menghubungkan...' : 'Continue with Google'}</span>
        </button>

        {/* Pemisah (Divider) */}
        <div className="relative flex py-1 items-center">
          <div className="flex-grow border-t border-gray-200"></div>
          <span className="flex-shrink mx-4 text-gray-400 text-[10px] uppercase font-bold">Atau dengan email</span>
          <div className="flex-grow border-t border-gray-200"></div>
        </div>

        {/* Form Login Email & Password */}
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-gray-700 mb-1">
              Email
            </label>
            <input
              type="email"
              name="email"
              required
              placeholder="superadmin@modesy.com"
              className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-1 focus:ring-teal-500 focus:border-teal-500 outline-none text-gray-800"
            />
          </div>

          <div>
            <label className="block font-bold text-gray-700 mb-1">
              Password
            </label>
            <input
              type="password"
              name="password"
              required
              placeholder="••••••••"
              className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-1 focus:ring-teal-500 focus:border-teal-500 outline-none text-gray-800"
            />
          </div>

          {error && (
            <div className="p-3 bg-red-50 text-red-600 text-xs font-medium rounded-xl border border-red-100">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-teal-500 hover:bg-teal-600 text-white font-bold py-3 px-4 rounded-xl transition-colors disabled:opacity-50 cursor-pointer shadow-xs text-xs"
          >
            {isLoading ? 'Memproses...' : 'Login'}
          </button>
        </form>

        <div className="mt-2 text-center text-xs text-gray-600">
          Belum punya akun?{' '}
          <Link href="/register" className="text-teal-600 hover:underline font-bold">
            Register di sini
          </Link>
        </div>
      </div>
    </div>
  );
}