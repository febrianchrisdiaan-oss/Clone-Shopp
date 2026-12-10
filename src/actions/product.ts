// src/actions/product.ts
'use server';

import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

export async function createProduct(formData: FormData) {
  const supabase = await createClient();

  // 1. Ambil data user yang sedang login agar vendor_id tidak kosong
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) {
    throw new Error('Unauthorized: Silakan login terlebih dahulu sebagai vendor.');
  }

  const title = formData.get('title') as string;
  const description = formData.get('description') as string;
  const price = parseFloat(formData.get('price') as string) || 0;
  const stock = parseInt(formData.get('stock') as string) || 0;
  const category_id = formData.get('category_id') as string;
  const imageFile = formData.get('image_file') as File;

  // Membuat slug otomatis dari title
  const slug = title
    ? title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') + '-' + Date.now().toString().slice(-4)
    : `product-${Date.now()}`;

  let imageUrl = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30';

  if (imageFile && imageFile.size > 0) {
    const fileName = `${Date.now()}-${imageFile.name.replace(/\s+/g, '-')}`;
    
    const { error: uploadError } = await supabase.storage
      .from('products')
      .upload(fileName, imageFile);

    if (uploadError) {
      throw new Error(`Gagal mengunggah gambar: ${uploadError.message}`);
    }

    const { data: publicUrlData } = supabase.storage
      .from('products')
      .getPublicUrl(fileName);

    imageUrl = publicUrlData.publicUrl;
  }

  // 2. Masukkan data ke database dengan menyertakan vendor_id dari user yang login
  const { error } = await supabase.from('products').insert({
    title,
    slug,
    description,
    price,
    stock,
    category_id: category_id && category_id !== '' ? category_id : null,
    image_url: imageUrl,
    vendor_id: user.id, // <-- Sekarang user.id sudah terdefinisi dengan benar
    status: 'active'
  });

  if (error) {
    throw new Error(error.message);
  }

  redirect('/vendor/products');
}