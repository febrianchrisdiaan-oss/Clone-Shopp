// src/app/(auth)/register/page.tsx
'use client'

import { createClient } from '@/lib/supabase/client'
import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export default function RegisterPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('member') // Pilihan role default (hanya member atau courier)
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  
  const router = useRouter()
  const supabase = createClient()

  async function handleEmailRegister(e: React.FormEvent) {
    e.preventDefault()
    setIsLoading(true)
    setError(null)
    setMessage(null)

    try {
      // 1. Daftarkan user ke Supabase Auth
      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            role: role,
          },
        },
      })

      if (signUpError) throw signUpError

      // 2. Buat profil secara manual di tabel public.profiles agar langsung terhubung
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
        router.push('/')
        router.refresh()
      } else {
        setMessage('Pendaftaran berhasil! Silakan periksa email Anda untuk verifikasi.')
      }
    } catch (err: any) {
      setError(err.message || 'Terjadi kesalahan saat mendaftar.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md p-8 bg-white rounded-2xl shadow-md border border-gray-100 space-y-6">
        <div className="text-center space-y-1">
          <h1 className="text-2xl font-bold text-gray-900">Daftar Akun Modesy</h1>
          <p className="text-sm text-gray-500">
            Pilih peran Anda dan buat akun baru
          </p>
        </div>

        <form onSubmit={handleEmailRegister} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Daftar Sebagai (Role)
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-teal-500 focus:border-teal-500 outline-none text-sm text-gray-800 bg-white font-medium cursor-pointer"
            >
              <option value="member">🛒 Member (Pembeli)</option>
              <option value="courier">🚚 Kurir / Ekspedisi</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="nama@email.com"
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-teal-500 focus:border-teal-500 outline-none text-sm text-gray-800"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="Min. 6 karakter"
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-teal-500 focus:border-teal-500 outline-none text-sm text-gray-800"
            />
          </div>

          {error && (
            <div className="p-3 bg-red-50 text-red-600 text-xs rounded-md border border-red-100">
              {error}
            </div>
          )}

          {message && (
            <div className="p-3 bg-emerald-50 text-emerald-700 text-xs rounded-md border border-emerald-100">
              {message}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-teal-500 hover:bg-teal-600 text-white font-medium py-2.5 px-4 rounded-md transition-colors disabled:opacity-50 cursor-pointer text-sm shadow-xs"
          >
            {isLoading ? 'Memproses Daftar...' : 'Daftar Sekarang'}
          </button>
        </form>

        <div className="text-center text-sm text-gray-600 pt-2">
          Sudah punya akun?{' '}
          <Link href="/login" className="text-teal-600 hover:underline font-medium">
            Login di sini
          </Link>
        </div>
      </div>
    </div>
  )
}