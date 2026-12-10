// src/app/(shop)/profile/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { updateProfile } from '@/actions/profile';
import { User, MapPin, Navigation, ExternalLink, Award, Coins, Sparkles, Upload, Store } from 'lucide-react';
import Link from 'next/link';
import TierBadgeBanner from '@/components/ui/Badge';

export default function ModesyProfilePage() {
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const [locationValue, setLocationValue] = useState('');
  const [isDetectingLoc, setIsDetectingLoc] = useState(false);
  
  // State untuk Avatar, Banner, Toko, & Pengaturan Toko
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [bannerFile, setBannerFile] = useState<File | null>(null);
  const [bannerPreview, setBannerPreview] = useState<string | null>(null);
  
  const [storeNameValue, setStoreNameValue] = useState('');
  const [shopDescValue, setShopDescValue] = useState('');
  const [whatsappNumberValue, setWhatsappNumberValue] = useState('');
  const [showWhatsappValue, setShowWhatsappValue] = useState<boolean>(true);
  const [vacationEnabledValue, setVacationEnabledValue] = useState<boolean>(false);
  const [vacationMessageValue, setVacationMessageValue] = useState('');

  // State untuk riwayat transaksi user guna menghitung progress naik badge
  const [userOrders, setUserOrders] = useState<any[]>([]);

  const supabase = createClient();

  useEffect(() => {
    async function loadData() {
      const { data: { user: authUser } } = await supabase.auth.getUser();
      if (!authUser) {
        setLoading(false);
        return;
      }
      setUser(authUser);

      // Ambil profil
      const { data: prof } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', authUser.id)
        .single();
      
      setProfile(prof);
      if (prof?.location) setLocationValue(prof.location);
      if (prof?.avatar_url) setAvatarPreview(prof.avatar_url);
      if (prof?.banner_url) setBannerPreview(prof.banner_url);
      if (prof?.store_name) setStoreNameValue(prof.store_name);
      if (prof?.shop_description) setShopDescValue(prof.shop_description);
      if (prof?.whatsapp_number) setWhatsappNumberValue(prof.whatsapp_number);
      if (prof?.show_whatsapp !== undefined) setShowWhatsappValue(prof.show_whatsapp);
      if (prof?.vacation_enabled !== undefined) setVacationEnabledValue(prof.vacation_enabled);
      if (prof?.vacation_message) setVacationMessageValue(prof.vacation_message);

      // Ambil pesanan sukses user untuk kalkulasi progress badge
      const { data: orders } = await supabase
        .from('orders')
        .select('total_amount')
        .eq('user_id', authUser.id)
        .eq('status', 'completed');

      if (orders) setUserOrders(orders);
      setLoading(false);
    }
    loadData();
  }, [supabase]);

  // Pelacakan GPS Otomatis
  const handleDetectGPSLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation tidak didukung oleh browser Anda.");
      return;
    }

    setIsDetectingLoc(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;

        try {
          const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`, {
            headers: { 'User-Agent': 'ModesyECommerceApp/1.0' }
          });
          const data = await response.json();

          if (data && data.display_name) {
            setLocationValue(data.display_name);
            setMessage('Lokasi berhasil dideteksi dari GPS!');
          } else {
            setLocationValue(`${lat}, ${lon}`);
            setMessage('Koordinat GPS berhasil didapatkan.');
          }
        } catch (err) {
          setLocationValue(`${lat}, ${lon}`);
          setMessage('Berhasil mendapatkan koordinat GPS.');
        } finally {
          setIsDetectingLoc(false);
        }
      },
      (error) => {
        setIsDetectingLoc(false);
        alert(`Gagal mendeteksi lokasi: ${error.message}`);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const handleBannerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setBannerFile(file);
      setBannerPreview(URL.createObjectURL(file));
    }
  };

  const handleMemberSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');

    const formData = new FormData(e.currentTarget);
    
    // 1. Upload Avatar baru ke Storage jika ada
    let avatarUrl = profile?.avatar_url || '';
    if (avatarFile) {
      const fileExt = avatarFile.name.split('.').pop();
      const fileName = `avatars/${user.id}-${Date.now()}.${fileExt}`;
      const { error: uploadError } = await supabase.storage.from('documents').upload(fileName, avatarFile);
      
      if (!uploadError) {
        const { data: publicData } = supabase.storage.from('documents').getPublicUrl(fileName);
        avatarUrl = publicData.publicUrl;
        formData.set('avatar_url', avatarUrl);
      }
    }

    const isVendorOrSeller = profile?.role === 'vendor' || profile?.role === 'seller';

    // 2. Upload Banner Toko baru ke Storage jika ada (khusus vendor)
    let bannerUrl = profile?.banner_url || '';
    if (isVendorOrSeller && bannerFile) {
      const fileExt = bannerFile.name.split('.').pop();
      const fileName = `banners/${user.id}-${Date.now()}.${fileExt}`;
      const { error: bannerUploadError } = await supabase.storage.from('documents').upload(fileName, bannerFile);
      
      if (!bannerUploadError) {
        const { data: bannerPublicData } = supabase.storage.from('documents').getPublicUrl(fileName);
        bannerUrl = bannerPublicData.publicUrl;
        formData.set('banner_url', bannerUrl);
      }
    }

    if (isVendorOrSeller) {
      formData.set('store_name', storeNameValue);
      formData.set('shop_description', shopDescValue);
      formData.set('whatsapp_number', whatsappNumberValue);
      formData.set('show_whatsapp', String(showWhatsappValue));
      formData.set('vacation_enabled', String(vacationEnabledValue));
      formData.set('vacation_message', vacationMessageValue);
    }

    const res = await updateProfile(formData);

    setSaving(false);
    if (res?.error) {
      setMessage(`Gagal: ${res.error}`);
    } else {
      setMessage(isVendorOrSeller ? 'Profil, toko, pengaturan, & media berhasil diperbarui!' : 'Profil berhasil diperbarui!');
      const { data: updatedProf } = await supabase.from('profiles').select('*').eq('id', user.id).single();
      if (updatedProf) {
        setProfile(updatedProf);
        setLocationValue(updatedProf.location || '');
        setAvatarPreview(updatedProf.avatar_url || null);
        setBannerPreview(updatedProf.banner_url || null);
        setStoreNameValue(updatedProf.store_name || '');
        setShopDescValue(updatedProf.shop_description || '');
        setWhatsappNumberValue(updatedProf.whatsapp_number || '');
        setShowWhatsappValue(updatedProf.show_whatsapp ?? true);
        setVacationEnabledValue(updatedProf.vacation_enabled ?? false);
        setVacationMessageValue(updatedProf.vacation_message || '');
      }
    }
  };

  const defaultBadge = profile?.role === 'vendor' || profile?.role === 'seller' ? 'Certified Vendor' : 'Just Member';
  const currentBadge = profile?.loyalty_badge || defaultBadge;
  const roleName = profile?.role ? profile.role.toUpperCase() : 'MEMBER';
  
  const totalSpentUSD = userOrders.reduce((acc, curr) => acc + Number(curr.total_amount || 0), 0);
  const totalTx = userOrders.length;

  const badgesHierarchy = [
    { name: 'Just Member', minSpent: 0, minTx: 0, reward: 'Akses belanja standar & promo publik' },
    { name: 'Active Buyer', minSpent: 50, minTx: 3, reward: 'Voucher cashback 2% transaksi pertama' },
    { name: 'Regular Shopper', minSpent: 100, minTx: 8, reward: '1x Token gratis ongkir & diskon awal 1 jam' },
    { name: 'Elite Shopper', minSpent: 350, minTx: 20, reward: 'Cashback ekstra 5% & prioritas live chat' },
    { name: 'VIP+ Patron', minSpent: 1000, minTx: 40, reward: 'Bebas biaya layanan platform & flash sale eksklusif' },
    { name: 'Certified Vendor', minSpent: 0, minTx: 0, reward: 'Akses penuh fitur kelola toko & storefront publik' },
  ];

  const currentIndex = badgesHierarchy.findIndex(b => b.name.toLowerCase() === currentBadge.toLowerCase());
  const nextBadgeObj = currentIndex !== -1 && currentIndex < badgesHierarchy.length - 1 ? badgesHierarchy[currentIndex + 1] : null;

  const neededSpentUSD = nextBadgeObj ? Math.max(0, nextBadgeObj.minSpent - totalSpentUSD) : 0;
  const neededTx = nextBadgeObj ? Math.max(0, nextBadgeObj.minTx - totalTx) : 0;

  if (loading) return <div className="min-h-screen p-10 text-center text-gray-400 text-xs">Memuat profil...</div>;

  const isVendorOrSeller = profile?.role === 'vendor' || profile?.role === 'seller';

  return (
    <div className="bg-gray-50 min-h-screen py-10 text-xs text-gray-800">
      <div className="max-w-4xl mx-auto px-4 space-y-6">
        
        {/* Header Profil */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 bg-teal-100 rounded-full overflow-hidden border-2 border-teal-500 flex items-center justify-center shrink-0">
              {avatarPreview ? (
                <img src={avatarPreview} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                <User className="w-8 h-8 text-teal-600" />
              )}
            </div>
            <div className="space-y-1">
              <h1 className="font-black text-gray-900 text-base">
                {isVendorOrSeller ? (storeNameValue || profile?.full_name || profile?.username || 'Vendor') : (profile?.full_name || profile?.username || 'Member')}
              </h1>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="bg-teal-100 text-teal-800 text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase">
                  {roleName} ACCOUNT
                </span>
                <span className="inline-flex items-center">
                  <TierBadgeBanner badgeName={currentBadge} size="md" />
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isVendorOrSeller && profile?.id && (
              <Link 
                href={`/profile/${profile.id}`} 
                target="_blank" 
                className="bg-teal-600 hover:bg-teal-700 text-white font-bold px-4 py-2 rounded-xl transition-colors inline-flex items-center gap-1 shadow-sm"
              >
                <span>Lihat Public Storefront</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            )}
            <Link href="/orders" className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold px-4 py-2 rounded-xl transition-colors">
              Lihat Riwayat Pesanan &rarr;
            </Link>
          </div>
        </div>

        {/* Kotak Informasi Saldo & Progress */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-gradient-to-br from-teal-50 to-cyan-50 border border-teal-200 rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold text-teal-900">Dompet Poin & Koin</span>
              <Sparkles className="w-4 h-4 text-teal-600" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white/80 p-3 rounded-xl border border-teal-100">
                <span className="text-[11px] text-gray-500 font-medium block">Total Poin</span>
                <span className="text-base font-black text-teal-700">{Number(profile?.points || 0).toLocaleString()} Poin</span>
              </div>
              <div className="bg-white/80 p-3 rounded-xl border border-yellow-100">
                <span className="text-[11px] text-gray-500 font-medium block">Saldo Koin</span>
                <span className="text-base font-black text-yellow-600 flex items-center gap-1">
                  <Coins className="w-4 h-4" /> {Number(profile?.coins || 0).toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200 rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold text-amber-900">Hadiah & Progress Badge</span>
              <Award className="w-4 h-4 text-amber-600" />
            </div>
            {nextBadgeObj ? (
              <div className="space-y-2">
                <p className="text-[11px] text-amber-900">
                  Target Next: <b className="font-bold">{nextBadgeObj.name}</b>
                </p>
                <div className="text-[10px] text-gray-600 space-y-1">
                  <p>• Kurang belanja: <b className="text-gray-900">${neededSpentUSD.toFixed(2)} USD</b> (dari${nextBadgeObj.minSpent})</p>
                  <p>• Kurang transaksi: <b className="text-gray-900">{neededTx} transaksi lagi</b> (dari {nextBadgeObj.minTx})</p>
                </div>
                <div className="pt-1">
                  <span className="text-[10px] text-amber-800 italic block">🎁 Hadiah: {nextBadgeObj.reward}</span>
                </div>
              </div>
            ) : (
              <div className="py-2 text-center text-amber-900 font-bold text-xs">
                🎉 Selamat! Anda telah mencapai Tier Badge Puncak!
              </div>
            )}
          </div>
        </div>

        {/* Form Pengaturan Profil & Toko (Dipisah berdasarkan Role) */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs space-y-4">
          <h2 className="text-sm font-bold text-gray-900 pb-2 border-b border-gray-100">
            {isVendorOrSeller ? 'Pengaturan Profil & Toko Vendor' : 'Pengaturan Profil Akun Member'}
          </h2>
          {message && <div className="p-3 bg-teal-50 text-teal-700 text-xs font-bold rounded-xl">{message}</div>}
          
          <form onSubmit={handleMemberSubmit} className="space-y-4">
            
            {/* Khusus Vendor: Upload Banner Toko */}
            {isVendorOrSeller && (
              <div className="space-y-2">
                <label className="block font-bold text-gray-700">Banner Toko / Cover Latar Belakang</label>
                <div className="w-full h-32 bg-gray-100 rounded-xl overflow-hidden border border-dashed border-gray-300 relative flex items-center justify-center">
                  {bannerPreview ? (
                    <img src={bannerPreview} alt="Banner Preview" className="w-full h-full object-cover" />
                  ) : (
                    <div className="text-gray-400 flex items-center gap-2">
                      <Store className="w-5 h-5" />
                      <span>Belum ada banner toko</span>
                    </div>
                  )}
                  <label className="absolute inset-0 bg-black/30 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer text-white font-bold text-xs">
                    <Upload className="w-4 h-4 mr-1.5" /> Ganti Banner Toko
                    <input type="file" accept="image/*" onChange={handleBannerChange} className="hidden" />
                  </label>
                </div>
              </div>
            )}

            {/* Upload Foto Profil / Avatar */}
            <div className="space-y-2">
              <label className="block font-bold text-gray-700">Foto Profil / Avatar</label>
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-gray-100 overflow-hidden border border-gray-300 flex items-center justify-center shrink-0">
                  {avatarPreview ? (
                    <img src={avatarPreview} alt="Preview" className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-6 h-6 text-gray-400" />
                  )}
                </div>
                <label className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-xl cursor-pointer hover:bg-gray-50 text-xs font-bold text-gray-700 transition-colors">
                  <Upload className="w-4 h-4 text-gray-500" />
                  <span>Pilih Foto Baru</span>
                  <input type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {isVendorOrSeller && (
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Nama Toko (Store Name)</label>
                  <input 
                    type="text" 
                    name="store_name" 
                    value={storeNameValue}
                    onChange={(e) => setStoreNameValue(e.target.value)}
                    className="w-full p-3 border border-gray-300 rounded-xl outline-none focus:border-teal-500 text-gray-900"
                    placeholder="Contoh: Trendshop"
                  />
                </div>
              )}
              <div className={isVendorOrSeller ? '' : 'sm:col-span-2'}>
                <label className="block font-bold text-gray-700 mb-1">Nama Lengkap</label>
                <input 
                  type="text" 
                  name="full_name" 
                  defaultValue={profile?.full_name || ''} 
                  className="w-full p-3 border border-gray-300 rounded-xl outline-none focus:border-teal-500 text-gray-900"
                />
              </div>
            </div>

            {/* Khusus Vendor: Deskripsi Toko */}
            {isVendorOrSeller && (
              <div>
                <label className="block font-bold text-gray-700 mb-1">Deskripsi Toko (Shop Description)</label>
                <textarea 
                  rows={3}
                  value={shopDescValue}
                  onChange={(e) => setShopDescValue(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-xl outline-none focus:border-teal-500 text-gray-900"
                  placeholder="Tuliskan deskripsi singkat mengenai toko Anda..."
                />
              </div>
            )}

            {/* Khusus Vendor: Pengaturan WhatsApp */}
            {isVendorOrSeller && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Nomor WhatsApp</label>
                  <input 
                    type="text" 
                    value={whatsappNumberValue}
                    onChange={(e) => setWhatsappNumberValue(e.target.value)}
                    className="w-full p-3 border border-gray-300 rounded-xl outline-none focus:border-teal-500 text-gray-900"
                    placeholder="Contoh: +628123456789"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-2">Tampilkan Tombol WhatsApp</label>
                  <div className="flex items-center space-x-6">
                    <label className="flex items-center space-x-2 cursor-pointer">
                      <input 
                        type="radio" 
                        name="show_whatsapp_radio" 
                        checked={showWhatsappValue === true} 
                        onChange={() => setShowWhatsappValue(true)}
                      />
                      <span className="font-semibold">Ya</span>
                    </label>
                    <label className="flex items-center space-x-2 cursor-pointer">
                      <input 
                        type="radio" 
                        name="show_whatsapp_radio" 
                        checked={showWhatsappValue === false} 
                        onChange={() => setShowWhatsappValue(false)}
                      />
                      <span className="font-semibold">Tidak</span>
                    </label>
                  </div>
                </div>
              </div>
            )}

            {/* Khusus Vendor: Mode Liburan (Vacation Mode) */}
            {isVendorOrSeller && (
              <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 space-y-3">
                <h3 className="font-bold text-gray-900">Mode Liburan (Vacation Mode)</h3>
                <div className="flex items-center space-x-6">
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input 
                      type="radio" 
                      name="vacation_radio" 
                      checked={vacationEnabledValue === true} 
                      onChange={() => setVacationEnabledValue(true)}
                    />
                    <span className="font-semibold text-gray-800">Aktifkan (Enable)</span>
                  </label>
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input 
                      type="radio" 
                      name="vacation_radio" 
                      checked={vacationEnabledValue === false} 
                      onChange={() => setVacationEnabledValue(false)}
                    />
                    <span className="font-semibold text-gray-800">Nonaktifkan (Disable)</span>
                  </label>
                </div>
                <div>
                  <label className="block font-medium text-gray-600 mb-1 text-[11px]">Pesan Liburan</label>
                  <textarea 
                    rows={2}
                    value={vacationMessageValue}
                    onChange={(e) => setVacationMessageValue(e.target.value)}
                    className="w-full p-2.5 border border-gray-300 rounded-lg text-xs"
                    placeholder="Pesan yang akan dilihat pelanggan saat toko libur..."
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block font-bold text-gray-700 mb-1">Email</label>
              <input 
                type="email" 
                disabled 
                defaultValue={profile?.email || ''} 
                className="w-full p-3 border border-gray-200 bg-gray-100 rounded-xl text-gray-500 cursor-not-allowed"
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="font-bold text-gray-700">Lokasi / Alamat Pengiriman Utama</label>
                <button 
                  type="button" 
                  onClick={handleDetectGPSLocation}
                  disabled={isDetectingLoc}
                  className="text-teal-600 hover:text-teal-700 font-bold flex items-center gap-1 cursor-pointer disabled:opacity-50 bg-teal-50 px-2.5 py-1 rounded-lg border border-teal-200 transition-colors"
                >
                  <Navigation className={`w-3.5 h-3.5 ${isDetectingLoc ? 'animate-spin' : ''}`} />
                  <span>{isDetectingLoc ? 'Mendeteksi GPS...' : '📍 Deteksi Lokasi Otomatis'}</span>
                </button>
              </div>

              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                  <MapPin className="w-4 h-4" />
                </span>
                <input 
                  type="text" 
                  name="location" 
                  value={locationValue} 
                  onChange={(e) => setLocationValue(e.target.value)}
                  className="w-full pl-9 pr-3 py-3 border border-gray-300 rounded-xl outline-none focus:border-teal-500 text-gray-900"
                  placeholder="Contoh: New York, USA atau klik deteksi GPS"
                />
              </div>
            </div>

            <div className="pt-3 flex justify-end">
              <button 
                type="submit" 
                disabled={saving}
                className="bg-[#00B4D8] hover:bg-[#0096B4] text-white font-bold py-2.5 px-6 rounded-xl transition-colors cursor-pointer disabled:opacity-50 shadow-md"
              >
                {saving ? 'Menyimpan...' : 'Simpan Perubahan Profil'}
              </button>
            </div>
          </form>
        </div>

      </div>
    </div>
  );
}