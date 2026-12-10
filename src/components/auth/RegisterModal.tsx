// src/components/auth/RegisterModal.tsx
'use client';

import { createClient } from '@/lib/supabase/client';
import { useState } from 'react';
import { X } from 'lucide-react';
import Link from 'next/link';

interface RegisterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSwitchToLogin?: () => void;
}

export default function RegisterModal({ isOpen, onClose, onSwitchToLogin }: RegisterModalProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('member'); // Tanpa opsi vendor
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  
  const supabase = createClient();

  if (!isOpen) return null;

  async function handleEmailRegister(e: React.FormEvent) {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setMessage(null);

    try {
      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { role: role },
        },
      });

      if (signUpError) throw signUpError;

      if (data.user) {
        const { error: profileError } = await supabase.from('profiles').upsert({
          id: data.user.id,
          username: email.split('@')[0],
          full_name: email.split('@')[0],
          role: role,
          avatar_url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30'
        });

        if (profileError) {
          console.error("Gagal membuat profil:", profileError.message);
        }
      }

      if (data.session) {
        onClose();
        window.location.reload();
      } else {
        setMessage('Pendaftaran berhasil! Silakan periksa email Anda untuk verifikasi.');
      }
    } catch (err: any) {
      setError(err.message || 'Terjadi kesalahan saat mendaftar.');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-gray-100 p-6 space-y-5 relative animate-in fade-in zoom-in-95 duration-200">
        
        <button 
          onClick={onClose}
          type="button"
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-700 p-1.5 rounded-full hover:bg-gray-100 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center space-y-1">
          <h2 className="text-xl font-black text-gray-900">Daftar Akun Modesy</h2>
          <p className="text-xs text-gray-500">
            Pilih peran Anda dan buat akun baru
          </p>
        </div>

        <form onSubmit={handleEmailRegister} className="space-y-3 text-xs">
          <div>
            <label className="block font-bold text-gray-700 mb-1">
              Daftar Sebagai (Role)
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-1 focus:ring-teal-500 outline-none text-gray-800 bg-white font-medium cursor-pointer"
            >
              <option value="member">🛒 Member (Pembeli)</option>
              <option value="courier">🚚 Kurir / Ekspedisi</option>
            </select>
          </div>

          <div>
            <label className="block font-bold text-gray-700 mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="nama@email.com"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-1 focus:ring-teal-500 outline-none text-gray-800"
            />
          </div>

          <div>
            <label className="block font-bold text-gray-700 mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="Min. 6 karakter"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-1 focus:ring-teal-500 outline-none text-gray-800"
            />
          </div>

          {error && (
            <div className="p-2.5 bg-red-50 text-red-600 font-medium rounded-lg border border-red-100">
              {error}
            </div>
          )}

          {message && (
            <div className="p-2.5 bg-emerald-50 text-emerald-700 font-medium rounded-lg border border-emerald-100">
              {message}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-teal-500 hover:bg-teal-600 text-white font-bold py-2.5 px-4 rounded-lg transition-colors disabled:opacity-50 cursor-pointer shadow-xs"
          >
            {isLoading ? 'Memproses Daftar...' : 'Daftar Sekarang'}
          </button>
        </form>

        <div className="text-center text-xs text-gray-600 pt-1">
          Sudah punya akun?{' '}
          {onSwitchToLogin ? (
            <button 
              type="button" 
              onClick={onSwitchToLogin} 
              className="text-teal-600 hover:underline font-bold bg-transparent border-none cursor-pointer p-0"
            >
              Login di sini
            </button>
          ) : (
            <Link href="/login" className="text-teal-600 hover:underline font-bold">
              Login di sini
            </Link>
          )}
        </div>

      </div>
    </div>
  );
}