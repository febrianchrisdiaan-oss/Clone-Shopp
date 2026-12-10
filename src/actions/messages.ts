// src/actions/messages.ts
'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export async function deleteMessage(messageId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Anda harus login terlebih dahulu." };
  }

  // 1. Ambil data pesan untuk verifikasi kepemilikan dan status is_read
  const { data: message, error: fetchError } = await supabase
    .from('messages')
    .select('sender_id, is_read')
    .eq('id', messageId)
    .single();

  if (fetchError || !message) {
    return { error: "Pesan tidak ditemukan." };
  }

  // 2. Validasi: Hanya pengirim asli yang bisa menghapus
  if (message.sender_id !== user.id) {
    return { error: "Anda tidak memiliki izin menghapus pesan ini." };
  }

  // 3. Validasi: Pesan TIDAK BOLEH dihapus jika sudah dibaca (centang biru / is_read === true)
  if (message.is_read) {
    return { error: "Pesan tidak dapat dihapus karena sudah dibaca oleh penerima (centang biru)." };
  }

  // 4. Hapus pesan dari database
  const { error: deleteError } = await supabase
    .from('messages')
    .delete()
    .eq('id', messageId);

  if (deleteError) {
    return { error: `Gagal menghapus pesan: ${deleteError.message}` };
  }

  revalidatePath('/messages');
  return { success: true };
}