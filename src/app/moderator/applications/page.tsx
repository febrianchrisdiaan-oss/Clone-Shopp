// src/app/moderator/applications/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { ShieldAlert, CheckCircle, XCircle, Store, ExternalLink, User, Phone, Mail, CreditCard, MapPin, FileText, Building2 } from 'lucide-react';
import Link from 'next/link';

export default function ModeratorApplicationsPage() {
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [selectedKtpImage, setSelectedKtpImage] = useState<string | null>(null);

  const supabase = createClient();

  useEffect(() => {
    async function checkAuthAndFetch() {
      try {
        const { data: { user }, error: authError } = await supabase.auth.getUser();
        
        if (authError || !user) {
          setLoading(false);
          return;
        }

        setCurrentUser(user);

        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', user.id)
          .maybeSingle();

        const userRole = profile?.role ? String(profile.role).toLowerCase() : '';

        if (userRole === 'super_admin' || userRole === 'moderator') {
          setIsAdmin(true);
          fetchApplications();
        } else {
          setLoading(false);
        }
      } catch (err) {
        console.error("Kesalahan sistem saat memeriksa otorisasi:", err);
        setLoading(false);
      }
    }

    checkAuthAndFetch();
  }, [supabase]);

  async function fetchApplications() {
    setLoading(true);
    const { data, error } = await supabase
      .from('store_applications')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setApplications(data);
    }
    setLoading(false);
  }

  // 3. Aksi: Setujui Pengajuan dengan Verifikasi Otomatis Role & Badge
  const handleApprove = async (app: any) => {
    // Deteksi otomatis apakah ini Vendor berdasarkan application_type atau adanya NIB/Akta/NPWP
    const isVendor = app.application_type === 'vendor' || Boolean(app.nib_number) || Boolean(app.legal_documents);
    
    const targetRole = isVendor ? 'vendor' : 'seller';
    const initialBadge = isVendor ? 'Certified Vendor / Official Vendor' : 'Active Merchant';

    if (!confirm(`Setujui pengajuan toko "${app.store_name}" sebagai ${targetRole.toUpperCase()} (Badge: ${initialBadge})?`)) return;

    // A. Update status aplikasi menjadi 'approved'
    const { error: appError } = await supabase
      .from('store_applications')
      .update({ status: 'approved' })
      .eq('id', app.id);

    if (appError) {
      alert(`Gagal menyetujui aplikasi: ${appError.message}`);
      return;
    }

    // B. Update otomatis role user di tabel profiles, store_name, badge, dan status verifikasi
    const { error: profileError } = await supabase
      .from('profiles')
      .update({ 
        role: targetRole,
        store_name: app.store_name,
        loyalty_badge: initialBadge,
        is_verified: true
      })
      .eq('id', app.user_id);

    if (profileError) {
      alert(`Gagal memperbarui profil user: ${profileError.message}`);
    } else {
      alert(`Berhasil! Toko disetujui, akun di-upgrade menjadi ${targetRole.toUpperCase()} dengan badge "${initialBadge}".`);
      fetchApplications();
    }
  };

  const handleReject = async (appId: string) => {
    const reason = prompt('Masukkan alasan penolakan pengajuan toko ini:');
    if (reason === null) return;

    const { error } = await supabase
      .from('store_applications')
      .update({ status: 'rejected' })
      .eq('id', appId);

    if (error) {
      alert(`Gagal menolak pengajuan: ${error.message}`);
    } else {
      alert('Pengajuan berhasil ditolak.');
      fetchApplications();
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center text-gray-400 text-xs italic">
        Memeriksa hak akses moderator...
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center space-y-3">
        <h2 className="text-base font-bold text-gray-800">Silakan Login Terlebih Dahulu</h2>
        <Link href="/login" className="bg-[#00B4D8] text-white font-bold px-6 py-2.5 rounded-xl text-xs">Login</Link>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center space-y-3">
        <ShieldAlert className="w-12 h-12 text-red-500" />
        <h2 className="text-base font-bold text-gray-800">Akses Ditolak</h2>
        <p className="text-xs text-gray-500 max-w-sm">Halaman ini khusus untuk Moderator atau Super Admin.</p>
        <Link href="/" className="bg-gray-100 text-gray-700 font-bold px-6 py-2.5 rounded-xl text-xs hover:bg-gray-200">Kembali ke Beranda</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 text-xs text-gray-800">
      <div className="max-w-7xl mx-auto space-y-6">
        
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl shadow-xs border border-gray-100">
          <div>
            <h1 className="text-lg font-black text-gray-900 flex items-center gap-2">
              <Store className="w-6 h-6 text-teal-600" /> Menu Moderator: Verifikasi Seller & Vendor
            </h1>
            <p className="text-gray-500 text-xs mt-1">Kelola dan tinjau pengajuan pendaftaran toko dari Seller atau Official Vendor.</p>
          </div>
          <button 
            onClick={fetchApplications}
            className="px-4 py-2 bg-gray-100 hover:bg-gray-200 font-bold text-gray-700 rounded-xl transition-colors cursor-pointer"
          >
            Muat Ulang Data
          </button>
        </div>

        {applications.length > 0 ? (
          <div className="grid grid-cols-1 gap-6">
            {applications.map((app) => {
              const isVendorApp = app.application_type === 'vendor' || Boolean(app.nib_number);

              return (
                <div key={app.id} className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 space-y-4">
                  
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-gray-100 pb-4 gap-2">
                    <div className="space-y-1">
                      <span className="text-[10px] text-gray-400 font-medium">Diajukan pada: {new Date(app.created_at).toLocaleString()}</span>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-bold text-gray-900">{app.store_name}</h3>
                        <span className={`px-2 py-0.5 rounded-md text-[10px] uppercase font-black ${isVendorApp ? 'bg-rose-100 text-rose-700' : 'bg-teal-100 text-teal-700'}`}>
                          {isVendorApp ? 'Official Vendor' : 'Seller UMKM'}
                        </span>
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] uppercase font-extrabold ${
                          app.status === 'approved' ? 'bg-emerald-100 text-emerald-700' :
                          app.status === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                        }`}>
                          {app.status}
                        </span>
                      </div>
                    </div>

                    {app.status === 'pending' && (
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => handleReject(app.id)}
                          className="px-4 py-2 bg-red-50 hover:bg-red-100 text-red-600 font-bold rounded-xl transition-colors cursor-pointer flex items-center gap-1"
                        >
                          <XCircle className="w-4 h-4" /> Tolak
                        </button>
                        <button 
                          onClick={() => handleApprove(app)}
                          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition-colors cursor-pointer flex items-center gap-1 shadow-md"
                        >
                          <CheckCircle className="w-4 h-4" /> Setujui sebagai {isVendorApp ? 'Vendor' : 'Seller'}
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
                    
                    <div className="space-y-2 bg-gray-50 p-4 rounded-xl border border-gray-100">
                      <h4 className="font-bold text-gray-700 text-xs uppercase tracking-wider mb-2">Informasi Kontak</h4>
                      <p className="flex items-center gap-2 text-gray-600"><User className="w-4 h-4 text-gray-400" /> {app.bank_account_name || 'Tidak ada nama'}</p>
                      <p className="flex items-center gap-2 text-gray-600"><Phone className="w-4 h-4 text-gray-400" /> {app.phone}</p>
                      <p className="flex items-center gap-2 text-gray-600"><Mail className="w-4 h-4 text-gray-400" /> {app.email}</p>
                    </div>

                    <div className="space-y-2 bg-gray-50 p-4 rounded-xl border border-gray-100">
                      <h4 className="font-bold text-gray-700 text-xs uppercase tracking-wider mb-2">Identitas & Bank</h4>
                      <p className="text-gray-600"><b>No. KTP:</b> {app.ktp_number}</p>
                      <p className="flex items-center gap-2 text-gray-600"><CreditCard className="w-4 h-4 text-gray-400" /> {app.bank_name} - {app.bank_account_number}</p>
                      {isVendorApp && (
                        <div className="pt-2 border-t border-gray-200 space-y-1 text-rose-900">
                          <p><b>NIB:</b> {app.nib_number || '-'}</p>
                          <p><b>NPWP:</b> {app.npwp_number || '-'}</p>
                        </div>
                      )}
                    </div>

                    <div className="space-y-2 bg-gray-50 p-4 rounded-xl border border-gray-100 flex flex-col justify-between">
                      <div>
                        <h4 className="font-bold text-gray-700 text-xs uppercase tracking-wider mb-2">Alamat & Dokumen</h4>
                        <p className="flex items-start gap-2 text-gray-600 mb-3"><MapPin className="w-4 h-4 text-gray-400 shrink-0 mt-0.5" /> {app.pickup_address}</p>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {app.ktp_photo_url && (
                          <button 
                            onClick={() => setSelectedKtpImage(app.ktp_photo_url)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-teal-50 hover:bg-teal-100 text-teal-700 font-bold rounded-lg transition-colors cursor-pointer text-[11px]"
                          >
                            <FileText className="w-3.5 h-3.5" /> KTP <ExternalLink className="w-3 h-3" />
                          </button>
                        )}
                        {app.legal_documents && (
                          <a 
                            href={app.legal_documents} 
                            target="_blank" 
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold rounded-lg transition-colors text-[11px]"
                          >
                            <Building2 className="w-3.5 h-3.5" /> Akta <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    </div>

                  </div>

                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-20 bg-white rounded-2xl border border-gray-200 text-gray-400 italic">
            Belum ada pengajuan toko yang masuk.
          </div>
        )}

      </div>

      {selectedKtpImage && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-gray-200">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-bold text-gray-900 text-xs">Pratinjau Foto KTP</h3>
              <button onClick={() => setSelectedKtpImage(null)} className="text-gray-400 hover:text-gray-600 cursor-pointer font-bold">✕</button>
            </div>
            <div className="overflow-hidden rounded-xl border border-gray-200 max-h-[70vh] flex items-center justify-center bg-gray-100">
              <img src={selectedKtpImage} alt="Foto KTP" className="max-w-full max-h-[60vh] object-contain" />
            </div>
            <div className="flex justify-end pt-2">
              <button 
                onClick={() => setSelectedKtpImage(null)} 
                className="px-5 py-2 bg-gray-800 text-white rounded-xl font-bold text-xs hover:bg-gray-900 cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}