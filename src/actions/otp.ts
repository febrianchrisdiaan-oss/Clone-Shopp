// src/actions/otp.ts
'use server';

import { createClient } from '@/lib/supabase/server';

// 1. Fungsi Kirim OTP
export async function sendOtpCode(target: string, method: 'whatsapp' | 'gmail') {
  const supabase = await createClient();
  
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString();

  await supabase.from('otps').delete().eq('target', target);

  const { error: dbError } = await supabase.from('otps').insert({
    target,
    code,
    expires_at: expiresAt,
  });

  if (dbError) {
    return { success: false, error: 'Gagal memproses kode OTP di database.' };
  }

  // KIRIM VIA GMAIL (Menggunakan Resend)
  if (method === 'gmail') {
    const resendApiKey = process.env.RESEND_API_KEY;
    if (!resendApiKey) {
      return { success: false, error: 'API Key Resend belum dikonfigurasi di environment variables.' };
    }

    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${resendApiKey}`,
        },
        body: JSON.stringify({
          from: 'Modesy <onboarding@resend.dev>', // Ubah ke domain Anda jika sudah verifikasi
          to: [target],
          subject: 'Kode Verifikasi OTP Pendaftaran Seller Modesy',
          html: `<p>Halo,</p><p>Kode verifikasi OTP pendaftaran seller Anda adalah: <b>${code}</b></p><p>Kode ini berlaku selama 5 menit.</p>`,
        }),
      });

      const resData = await res.json();

      if (!res.ok) {
        // Menampilkan pesan error spesifik dari Resend ke console dan UI
        console.error('Resend Error Response:', resData);
        return { success: false, error: `Resend Error: ${resData.message || 'Gagal mengirim email.'}` };
      }
    } catch (err: any) {
      return { success: false, error: `Gagal mengirim email: ${err.message}` };
    }
  }

  // KIRIM VIA WHATSAPP (Menggunakan Fonnte Gateway)
  if (method === 'whatsapp') {
    const fonnteToken = process.env.FONNTE_TOKEN;
    if (!fonnteToken) {
      return { success: false, error: 'Token Fonnte WhatsApp belum dikonfigurasi.' };
    }

    try {
      const formData = new URLSearchParams();
      formData.append('target', target);
      formData.append('message', `*Modesy Verification*\n\nKode OTP pendaftaran seller Anda adalah: *${code}*.\nBerlaku selama 5 menit.`);

      const res = await fetch('https://api.fonnte.com/send', {
        method: 'POST',
        headers: { 'Authorization': fonnteToken },
        body: formData,
      });

      const data = await res.json();
      if (!data.status) {
        throw new Error(data.reason || 'Gagal mengirim pesan WhatsApp.');
      }
    } catch (err: any) {
      return { success: false, error: `Gagal mengirim WhatsApp: ${err.message}` };
    }
  }

  return { success: true };
}

// 2. Fungsi Verifikasi OTP
export async function verifyOtpCode(target: string, inputCode: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('otps')
    .select('*')
    .eq('target', target)
    .single();

  if (error || !data) {
    return { success: false, error: 'Kode OTP tidak ditemukan atau sudah kadaluarsa.' };
  }

  if (new Date() > new Date(data.expires_at)) {
    await supabase.from('otps').delete().eq('id', data.id);
    return { success: false, error: 'Kode OTP telah kadaluarsa.' };
  }

  if (data.code !== inputCode) {
    return { success: false, error: 'Kode OTP yang Anda masukkan salah.' };
  }

  await supabase.from('otps').delete().eq('id', data.id);
  return { success: true };
}