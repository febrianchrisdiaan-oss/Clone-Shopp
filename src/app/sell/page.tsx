// src/app/sell/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Store, CheckCircle2, Upload, Lock, Building2, UserCheck } from 'lucide-react';
import { sendOtpCode, verifyOtpCode } from '@/actions/otp';

export default function SellPage() {
  const [step, setStep] = useState(1);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Form States
  const [formData, setFormData] = useState({
    application_type: 'seller', // 'seller' atau 'vendor'
    phone: '',
    email: '',
    password: '', 
    ktp_number: '',
    bank_name: '',
    bank_account_number: '',
    bank_account_name: '',
    otpMethod: 'whatsapp',
    store_name: '',
    pickup_address: '',
    nib_number: '',
    npwp_number: '',
  });

  const [isEmailRegistered, setIsEmailRegistered] = useState(true);
  const [ktpFiles, setKtpFile] = useState<File | null>(null);
  const [aktaFile, setAktaFile] = useState<File | null>(null);
  const [inputOtp, setInputOtp] = useState('');
  const [loadingOtp, setLoadingOtp] = useState(false);

  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    async function checkUser() {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setCurrentUser(user);
        setFormData(prev => ({ ...prev, email: user.email || '' }));
        setIsEmailRegistered(true);
      }
    }
    checkUser();
  }, [supabase]);

  const handleChange = async (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });

    if (name === 'email' && value.includes('@')) {
      const { data } = await supabase
        .from('profiles')
        .select('id')
        .eq('email', value)
        .maybeSingle();

      if (!data && (!currentUser || currentUser.email !== value)) {
        setIsEmailRegistered(false);
      } else {
        setIsEmailRegistered(true);
      }
    }
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.phone || !formData.email || !formData.ktp_number || !formData.bank_account_number || !ktpFiles) {
      setError('Mohon lengkapi seluruh data identitas, bank, dan unggah foto KTP.');
      return;
    }

    if (formData.application_type === 'vendor' && (!formData.nib_number || !formData.npwp_number || !aktaFile)) {
      setError('Pendaftaran Vendor wajib melampirkan Nomor NIB, NPWP, dan Dokumen Akta Perusahaan.');
      return;
    }

    if (!isEmailRegistered && !formData.password) {
      setError('Email ini belum terdaftar. Silakan buat password baru.');
      return;
    }
    
    setLoadingOtp(true);
    setError('');

    if (!isEmailRegistered) {
      const { error: authError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
      });

      if (authError) {
        setError(`Gagal mendaftarkan akun baru: ${authError.message}`);
        setLoadingOtp(false);
        return;
      }
    }

    const target = formData.otpMethod === 'whatsapp' ? formData.phone : formData.email;
    const result = await sendOtpCode(target, formData.otpMethod as 'whatsapp' | 'gmail');

    setLoadingOtp(false);

    if (!result.success) {
      setError(result.error || 'Gagal mengirim kode OTP.');
      return;
    }

    setStep(3);
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoadingOtp(true);
    setError('');

    const target = formData.otpMethod === 'whatsapp' ? formData.phone : formData.email;
    const result = await verifyOtpCode(target, inputOtp);

    setLoadingOtp(false);

    if (!result.success) {
      setError(result.error || 'Kode OTP salah atau sudah kadaluarsa.');
      return;
    }

    setStep(4);
  };

  const handleSubmitApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.store_name || !formData.pickup_address) {
      setError('Nama toko dan alamat penjemputan wajib diisi.');
      return;
    }

    setLoading(true);
    setError('');

    const activeUserId = currentUser?.id || (await supabase.auth.getUser()).data.user?.id;

    // 1. Upload KTP
    const ktpExt = ktpFiles?.name.split('.').pop();
    const ktpPath = `documents/ktp/${activeUserId}-${Date.now()}.${ktpExt}`;
    const { error: ktpUploadError } = await supabase.storage.from('documents').upload(ktpPath, ktpFiles!);
    
    if (ktpUploadError) {
      setError(`Gagal unggah KTP: ${ktpUploadError.message}`);
      setLoading(false);
      return;
    }
    const ktpPhotoUrl = supabase.storage.from('documents').getPublicUrl(ktpPath).data.publicUrl;

    // 2. Upload Akta Perusahaan (Jika Vendor)
    let aktaUrl = '';
    if (formData.application_type === 'vendor' && aktaFile) {
      const aktaExt = aktaFile.name.split('.').pop();
      const aktaPath = `documents/akta/${activeUserId}-${Date.now()}.${aktaExt}`;
      const { error: aktaUploadError } = await supabase.storage.from('documents').upload(aktaPath, aktaFile);
      if (!aktaUploadError) {
        aktaUrl = supabase.storage.from('documents').getPublicUrl(aktaPath).data.publicUrl;
      }
    }

    // 3. Simpan ke database store_applications
    const { error: insertError } = await supabase.from('store_applications').insert({
      user_id: activeUserId,
      application_type: formData.application_type,
      phone: formData.phone,
      email: formData.email,
      ktp_number: formData.ktp_number,
      ktp_photo_url: ktpPhotoUrl,
      bank_name: formData.bank_name,
      bank_account_number: formData.bank_account_number,
      bank_account_name: formData.bank_account_name,
      store_name: formData.store_name,
      pickup_address: formData.pickup_address,
      nib_number: formData.nib_number || null,
      npwp_number: formData.npwp_number || null,
      legal_documents: aktaUrl || null,
      status: 'pending'
    });

    if (insertError) {
      setError(insertError.message);
      setLoading(false);
    } else {
      setStep(5);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4 sm:px-6 text-xs text-gray-800">
      <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
        
        <div className="bg-gradient-to-r from-teal-600 to-[#00B4D8] p-6 text-white text-center space-y-2">
          <Store className="w-10 h-10 mx-auto opacity-90" />
          <h1 className="text-xl font-bold">Pendaftaran Seller & Vendor Modesy</h1>
          <p className="text-xs opacity-90">Kembangkan bisnismu sebagai Seller atau Official Vendor.</p>
        </div>

        <div className="p-8">
          {error && (
            <div className="mb-6 p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg font-medium">
              {error}
            </div>
          )}

          {/* LANGKAH 1: Pilih Tipe Pendaftaran */}
          {step === 1 && (
            <div className="space-y-6 text-center">
              <h2 className="text-sm font-bold text-gray-900">Pilih Jenis Kemitraan Anda</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button 
                  onClick={() => { setFormData(prev => ({ ...prev, application_type: 'seller' })); setStep(2); }}
                  className="p-5 border-2 border-gray-200 hover:border-teal-500 rounded-2xl flex flex-col items-center gap-2 transition-all cursor-pointer group"
                >
                  <UserCheck className="w-8 h-8 text-teal-600 group-hover:scale-110 transition-transform" />
                  <span className="font-bold text-gray-900">Seller Perorangan / UMKM</span>
                  <span className="text-[11px] text-gray-500 text-center">Cocok untuk toko mandiri dengan verifikasi KTP dasar.</span>
                </button>
                <button 
                  onClick={() => { setFormData(prev => ({ ...prev, application_type: 'vendor' })); setStep(2); }}
                  className="p-5 border-2 border-gray-200 hover:border-rose-500 rounded-2xl flex flex-col items-center gap-2 transition-all cursor-pointer group"
                >
                  <Building2 className="w-8 h-8 text-rose-600 group-hover:scale-110 transition-transform" />
                  <span className="font-bold text-gray-900">Official Vendor / Perusahaan</span>
                  <span className="text-[11px] text-gray-500 text-center">Untuk Brand Resmi dengan kelengkapan NIB, Akta, & NPWP.</span>
                </button>
              </div>
            </div>
          )}

          {/* LANGKAH 2: Form Identitas & Dokumen */}
          {step === 2 && (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div className="flex justify-between items-center border-b pb-2">
                <h2 className="text-sm font-bold text-gray-900">
                  Langkah 1: Informasi ({formData.application_type === 'vendor' ? 'Official Vendor' : 'Seller'})
                </h2>
                <span className="bg-teal-100 text-teal-800 text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase">
                  {formData.application_type}
                </span>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Nomor WhatsApp / HP Aktif</label>
                  <input type="text" name="phone" required placeholder="08123456789" value={formData.phone} onChange={handleChange} className="w-full p-2.5 border border-gray-300 rounded-lg outline-none focus:border-teal-500 text-gray-900" />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Email</label>
                  <input type="email" name="email" required placeholder="nama@email.com" value={formData.email} onChange={handleChange} className="w-full p-2.5 border border-gray-300 rounded-lg outline-none focus:border-teal-500 text-gray-900 bg-white" />
                </div>
              </div>

              {!isEmailRegistered && (
                <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl space-y-2">
                  <p className="text-[11px] text-amber-800 font-medium">✨ Email belum terdaftar. Buat password akun baru:</p>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                      <Lock className="w-4 h-4" />
                    </div>
                    <input type="password" name="password" required={!isEmailRegistered} placeholder="••••••••" value={formData.password} onChange={handleChange} className="w-full pl-9 p-2.5 border border-gray-300 rounded-lg text-xs outline-none focus:border-teal-500 text-gray-900 bg-white" />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Nomor KTP / KITAS</label>
                  <input type="text" name="ktp_number" required placeholder="3271xxxxxxxxxxxx" value={formData.ktp_number} onChange={handleChange} className="w-full p-2.5 border border-gray-300 rounded-lg text-gray-900" />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Unggah Foto KTP</label>
                  <label className="flex items-center justify-center p-2.5 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50">
                    <Upload className="w-4 h-4 text-gray-400 mr-2" />
                    <span className="text-[11px] text-gray-600 truncate">{ktpFiles ? ktpFiles.name : 'Pilih Foto KTP'}</span>
                    <input type="file" accept="image/*" onChange={(e) => e.target.files && setKtpFile(e.target.files[0])} required className="hidden" />
                  </label>
                </div>
              </div>

              {/* KHUSUS VENDOR: INPUT TAMBAHAN (NIB, NPWP, AKTA) */}
              {formData.application_type === 'vendor' && (
                <div className="p-4 bg-rose-50/50 border border-rose-200 rounded-xl space-y-4">
                  <h3 className="font-bold text-rose-900 border-b border-rose-200 pb-1">Dokumen Legalitas & Perusahaan</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-bold text-gray-700 mb-1">Nomor Induk Berusaha (NIB)</label>
                      <input type="text" name="nib_number" required placeholder="NIB Perusahaan" value={formData.nib_number} onChange={handleChange} className="w-full p-2.5 border border-gray-300 rounded-lg text-gray-900 bg-white" />
                    </div>
                    <div>
                      <label className="block font-bold text-gray-700 mb-1">Nomor NPWP (Perusahaan / Perorangan)</label>
                      <input type="text" name="npwp_number" required placeholder="Nomor NPWP" value={formData.npwp_number} onChange={handleChange} className="w-full p-2.5 border border-gray-300 rounded-lg text-gray-900 bg-white" />
                    </div>
                  </div>
                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Unggah Dokumen Akta Perusahaan (PDF/Gambar)</label>
                    <label className="flex items-center justify-center p-2.5 border-2 border-dashed border-rose-300 rounded-lg cursor-pointer bg-white hover:bg-rose-50">
                      <Upload className="w-4 h-4 text-rose-400 mr-2" />
                      <span className="text-[11px] text-gray-600 truncate">{aktaFile ? aktaFile.name : 'Pilih File Akta Perusahaan'}</span>
                      <input type="file" accept=".pdf,image/*" onChange={(e) => e.target.files && setAktaFile(e.target.files[0])} required className="hidden" />
                    </label>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Nama Bank</label>
                  <input type="text" name="bank_name" required placeholder="BCA / Mandiri" value={formData.bank_name} onChange={handleChange} className="w-full p-2.5 border border-gray-300 rounded-lg text-gray-900" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-bold text-gray-700 mb-1">Nomor Rekening</label>
                  <input type="text" name="bank_account_number" required placeholder="1234567890" value={formData.bank_account_number} onChange={handleChange} className="w-full p-2.5 border border-gray-300 rounded-lg text-gray-900" />
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Nama Pemilik Rekening</label>
                <input type="text" name="bank_account_name" required placeholder="Nama Sesuai Rekening" value={formData.bank_account_name} onChange={handleChange} className="w-full p-2.5 border border-gray-300 rounded-lg text-gray-900" />
              </div>

              {/* Metode OTP */}
              <div className="pt-2">
                <label className="block font-bold text-gray-700 mb-2">Metode Verifikasi (OTP)</label>
                <div className="grid grid-cols-2 gap-4">
                  <label className={`flex items-center gap-2 p-3 border rounded-xl cursor-pointer ${formData.otpMethod === 'whatsapp' ? 'border-teal-500 bg-teal-50/50' : 'border-gray-200'}`}>
                    <input type="radio" name="otpMethod" value="whatsapp" checked={formData.otpMethod === 'whatsapp'} onChange={handleChange} />
                    <span className="font-bold text-gray-800 text-xs">WhatsApp</span>
                  </label>
                  <label className={`flex items-center gap-2 p-3 border rounded-xl cursor-pointer ${formData.otpMethod === 'gmail' ? 'border-teal-500 bg-teal-50/50' : 'border-gray-200'}`}>
                    <input type="radio" name="otpMethod" value="gmail" checked={formData.otpMethod === 'gmail'} onChange={handleChange} />
                    <span className="font-bold text-gray-800 text-xs">Gmail</span>
                  </label>
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setStep(1)} className="px-5 py-2.5 border border-gray-200 rounded-xl text-gray-600 font-bold hover:bg-gray-50">Kembali</button>
                <button type="submit" disabled={loadingOtp} className="flex-1 py-2.5 bg-[#00B4D8] text-white rounded-xl font-bold shadow-md cursor-pointer disabled:opacity-50">
                  {loadingOtp ? 'Memproses...' : 'Kirim Kode OTP'}
                </button>
              </div>
            </form>
          )}

          {/* LANGKAH 3: OTP */}
          {step === 3 && (
            <form onSubmit={handleVerifyOtp} className="space-y-5 text-center max-w-sm mx-auto">
              <h2 className="text-sm font-bold text-gray-900">Masukkan Kode Verifikasi</h2>
              <input type="text" maxLength={6} required placeholder="------" value={inputOtp} onChange={(e) => setInputOtp(e.target.value)} className="w-full text-center tracking-[1em] font-mono text-xl p-3 border border-gray-300 rounded-xl outline-none text-gray-900" />
              <button type="submit" disabled={loadingOtp} className="w-full py-2.5 bg-[#00B4D8] text-white rounded-xl font-bold">Verifikasi</button>
            </form>
          )}

          {/* LANGKAH 4: Toko */}
          {step === 4 && (
            <form onSubmit={handleSubmitApplication} className="space-y-4">
              <h2 className="text-sm font-bold text-gray-900 border-b pb-2">Langkah 2: Informasi Toko</h2>
              <div>
                <label className="block font-bold text-gray-700 mb-1">Nama Toko</label>
                <input type="text" name="store_name" required placeholder="Nama Toko" value={formData.store_name} onChange={handleChange} className="w-full p-2.5 border border-gray-300 rounded-lg text-gray-900" />
              </div>
              <div>
                <label className="block font-bold text-gray-700 mb-1">Alamat Penjemputan</label>
                <textarea name="pickup_address" required rows={3} placeholder="Alamat lengkap..." value={formData.pickup_address} onChange={handleChange} className="w-full p-2.5 border border-gray-300 rounded-lg text-gray-900 resize-none" />
              </div>
              <button type="submit" disabled={loading} className="w-full py-2.5 bg-teal-600 text-white rounded-xl font-bold cursor-pointer">
                {loading ? 'Mengirim Pengajuan...' : 'Kirim Pengajuan'}
              </button>
            </form>
          )}

          {/* LANGKAH 5: Sukses */}
          {step === 5 && (
            <div className="space-y-5 text-center py-6">
              <CheckCircle2 className="w-16 h-16 text-emerald-500 mx-auto animate-bounce" />
              <h2 className="text-base font-bold text-gray-900">Pengajuan Berhasil Dikirim!</h2>
              <p className="text-gray-500 text-xs">Moderator akan meninjau dokumen pendaftaran Anda segera.</p>
              <Link href="/" className="inline-block px-6 py-2.5 bg-[#00B4D8] text-white rounded-xl font-bold">Kembali ke Beranda</Link>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}