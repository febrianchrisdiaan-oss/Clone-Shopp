// src/app/vendor/settings/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Store, Save, Award, Coins, Gift, MapPin } from 'lucide-react';
import Link from 'next/link';

export default function VendorSettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  
  // State profil dari database
  const [profile, setProfile] = useState<any>(null);
  const [storeName, setStoreName] = useState('');
  const [fullName, setFullName] = useState('');
  const [location, setLocation] = useState('');
  
  // State file & pratinjau gambar
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [bannerFile, setBannerFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState('');
  const [bannerPreview, setBannerPreview] = useState('');

  const supabase = createClient();

  useEffect(() => {
    async function loadVendorProfile() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (data && !error) {
        setProfile(data);
        setStoreName(data.store_name || data.username || '');
        setFullName(data.full_name || '');
        setLocation(data.location || '');
        setAvatarPreview(data.avatar_url || '');
        setBannerPreview(data.banner_url || '');
      }
      setLoading(false);
    }
    loadVendorProfile();
  }, [supabase]);

  const handleSaveStore = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Unauthorized');

      let avatarUrl = profile?.avatar_url || '';
      let bannerUrl = profile?.banner_url || '';

      // 1. Unggah Avatar Baru jika ada perubahan
      if (avatarFile && avatarFile.size > 0) {
        const avatarName = `avatar-${user.id}-${Date.now()}-${avatarFile.name.replace(/\s+/g, '-')}`;
        const { error: avErr } = await supabase.storage.from('avatars').upload(avatarName, avatarFile);
        if (!avErr) {
          const { data: pub } = supabase.storage.from('avatars').getPublicUrl(avatarName);
          avatarUrl = pub.publicUrl;
        }
      }

      // 2. Unggah Banner Toko Baru jika ada perubahan
      if (bannerFile && bannerFile.size > 0) {
        const bannerName = `banner-${user.id}-${Date.now()}-${bannerFile.name.replace(/\s+/g, '-')}`;
        const { error: banErr } = await supabase.storage.from('products').upload(bannerName, bannerFile);
        if (!banErr) {
          const { data: pub } = supabase.storage.from('products').getPublicUrl(bannerName);
          bannerUrl = pub.publicUrl;
        }
      }

      // 3. Perbarui Database Supabase
      const { error: updateErr } = await supabase
        .from('profiles')
        .update({
          store_name: storeName,
          full_name: fullName,
          location: location,
          avatar_url: avatarUrl,
          banner_url: bannerUrl,
          updated_at: new Date().toISOString()
        })
        .eq('id', user.id);

      if (updateErr) throw new Error(updateErr.message);

      setMessage('✓ Pengaturan toko dan profil berhasil diperbarui!');
      window.location.reload();
    } catch (err: any) {
      setMessage(`Gagal: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="p-10 text-center text-gray-400 text-xs">Memuat pengaturan toko...</div>;

  const roleDisplay = profile?.role ? profile.role.toUpperCase() : 'VENDOR ACCOUNT';
  const badgeDisplay = profile?.loyalty_badge || 'Certified Vendor';
  const points = profile?.points ?? 0;
  const coins = profile?.coins ?? 0;

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6 text-xs">
      {/* Header Halaman */}
      <div className="flex items-center justify-between border-b border-gray-200 pb-4">
        <div className="flex items-center space-x-3">
          <Store className="w-8 h-8 text-teal-600" />
          <div>
            <h1 className="text-xl font-black text-gray-900">Pengaturan Toko Vendor</h1>
            <p className="text-xs text-gray-500">Kelola identitas, badge loyalitas, poin, dan banner publik toko Anda.</p>
          </div>
        </div>
        {profile?.id && (
          <Link 
            href={`/profile/${profile.id}`} 
            target="_blank"
            className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold px-4 py-2.5 rounded-xl transition-colors"
          >
            Lihat Public Storefront ↗
          </Link>
        )}
      </div>

      {message && (
        <div className={`p-3 rounded-lg text-xs font-bold ${message.startsWith('Gagal') ? 'bg-red-50 text-red-700' : 'bg-teal-50 text-teal-700'}`}>
          {message}
        </div>
      )}

      {/* 1. Card Informasi Dinamis (Role, Badge, Poin & Koin dari Database) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs flex items-center space-x-4">
          <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-teal-500 bg-gray-100 shrink-0 flex items-center justify-center">
            {avatarPreview ? (
              <img src={avatarPreview} alt="Avatar" className="w-full h-full object-cover" />
            ) : (
              <Store className="w-6 h-6 text-teal-600" />
            )}
          </div>
          <div className="space-y-1">
            <h3 className="font-bold text-gray-900 text-sm truncate max-w-[150px]">{storeName || 'Nama Toko'}</h3>
            <div className="flex flex-wrap gap-1">
              <span className="bg-teal-50 text-teal-700 font-bold px-2 py-0.5 rounded-full text-[9px] uppercase border border-teal-200">
                {roleDisplay}
              </span>
              <span className="bg-amber-50 text-amber-800 font-bold px-2 py-0.5 rounded-full text-[9px] border border-amber-200 inline-flex items-center gap-0.5">
                <Award className="w-2.5 h-2.5 text-amber-600" /> {badgeDisplay}
              </span>
            </div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs flex flex-col justify-between">
          <span className="text-[10px] text-gray-400 font-bold uppercase flex items-center gap-1">
            <Coins className="w-3.5 h-3.5 text-teal-600" /> Dompet Poin & Koin
          </span>
          <div className="flex justify-between items-end pt-2">
            <div>
              <p className="text-lg font-black text-teal-600">{points} Poin</p>
            </div>
            <div>
              <p className="text-lg font-black text-amber-600">🪙 {coins}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs flex flex-col justify-between">
          <span className="text-[10px] text-gray-400 font-bold uppercase flex items-center gap-1">
            <Gift className="w-3.5 h-3.5 text-amber-500" /> Progress Badge & Hadiah
          </span>
          <div className="space-y-1 pt-1">
            <p className="font-bold text-gray-900 text-[11px]">Level: <span className="text-teal-600">{badgeDisplay}</span></p>
            <p className="text-[10px] text-emerald-600 font-medium">✓ Toko Terverifikasi & Aktif</p>
          </div>
        </div>
      </div>

      {/* 2. Form Edit Profil & Upload Banner Toko */}
      <form onSubmit={handleSaveStore} className="bg-white rounded-xl border border-gray-200 p-6 space-y-6 shadow-xs">
        <h3 className="font-bold text-gray-900 text-sm border-b border-gray-100 pb-2">Ubah Identitas & Banner Toko</h3>

        {/* Upload Banner Toko */}
        <div className="space-y-2">
          <label className="block font-bold text-gray-700">Banner Toko (Store Cover)</label>
          <div className="relative h-36 rounded-xl bg-gray-100 border-2 border-dashed border-gray-300 overflow-hidden flex items-center justify-center">
            {bannerPreview ? (
              <img src={bannerPreview} alt="Banner Preview" className="w-full h-full object-cover" />
            ) : (
              <div className="text-center text-gray-400 space-y-1">
                <Store className="w-6 h-6 mx-auto text-gray-300" />
                <span>Klik untuk unggah banner toko</span>
              </div>
            )}
            <input 
              type="file" 
              accept="image/*"
              onChange={(e) => {
                if (e.target.files?.[0]) {
                  setBannerFile(e.target.files[0]);
                  setBannerPreview(URL.createObjectURL(e.target.files[0]));
                }
              }}
              className="absolute inset-0 opacity-0 cursor-pointer"
            />
          </div>
        </div>

        {/* Upload Avatar */}
        <div className="space-y-2">
          <label className="block font-bold text-gray-700">Foto Profil / Avatar</label>
          <div className="flex items-center space-x-4">
            <div className="w-14 h-14 rounded-full overflow-hidden border border-gray-200 bg-gray-50 shrink-0">
              <img src={avatarPreview || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30'} alt="Avatar" className="w-full h-full object-cover" />
            </div>
            <input 
              type="file" 
              accept="image/*"
              onChange={(e) => {
                if (e.target.files?.[0]) {
                  setAvatarFile(e.target.files[0]);
                  setAvatarPreview(URL.createObjectURL(e.target.files[0]));
                }
              }}
              className="text-xs text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-teal-50 file:text-teal-700 hover:file:bg-teal-100 cursor-pointer"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block font-bold text-gray-700 mb-1">Nama Toko (Store Name)</label>
            <input 
              type="text" 
              value={storeName} 
              onChange={(e) => setStoreName(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg outline-none focus:border-teal-500 text-gray-900 font-medium"
              placeholder="Contoh: Trendshop"
              required
            />
          </div>
          <div>
            <label className="block font-bold text-gray-700 mb-1">Nama Lengkap Pemilik</label>
            <input 
              type="text" 
              value={fullName} 
              onChange={(e) => setFullName(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg outline-none focus:border-teal-500 text-gray-900 font-medium"
              placeholder="Nama Lengkap"
            />
          </div>
        </div>

        <div>
          <label className="block font-bold text-gray-700 mb-1">Lokasi Toko</label>
          <div className="relative">
            <MapPin className="absolute left-3 top-3.5 w-4 h-4 text-teal-600" />
            <input 
              type="text" 
              value={location} 
              onChange={(e) => setLocation(e.target.value)}
              className="w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg outline-none focus:border-teal-500 text-gray-900 font-medium"
              placeholder="Contoh: Florida, United States"
            />
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button 
            type="submit" 
            disabled={saving}
            className="bg-teal-500 hover:bg-teal-600 text-white font-bold py-2.5 px-6 rounded-lg transition-colors flex items-center space-x-2 cursor-pointer disabled:opacity-50 shadow-sm"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Menyimpan...' : 'Simpan Perubahan Toko'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}