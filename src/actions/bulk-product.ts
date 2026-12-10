// src/actions/bulk-product.ts
'use server';

import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

export async function handleBulkUpload(formData: FormData) {
  const supabase = await createClient();
  const csvFile = formData.get('csv_file') as File;
  const action = formData.get('action') as string;
  const listingType = formData.get('listing_type') as string;
  const currency = formData.get('currency') as string;

  if (!csvFile || csvFile.size === 0) {
    throw new Error('Silakan pilih file CSV terlebih dahulu.');
  }

  const text = await csvFile.text();
  const lines = text.split('\n').filter((line) => line.trim() !== '');

  if (lines.length < 2) {
    throw new Error('File CSV kosong atau format tidak valid.');
  }

  // Header CSV baris pertama: title,description,price,stock,category_id,image_url
  const headers = lines[0].split(',').map((h) => h.trim().toLowerCase());
  const productsToInsert = [];

  for (let i = 1; i < lines.length; i++) {
    const row = lines[i].split(',').map((val) => val.trim());
    if (row.length < headers.length) continue;

    const productData: any = {
      status: 'active',
      currency: currency || 'USD',
      listing_type: listingType || 'Standard',
    };

    headers.forEach((header, index) => {
      const val = row[index];
      if (header === 'title') productData.title = val;
      if (header === 'description') productData.description = val;
      if (header === 'price') productData.price = parseFloat(val) || 0;
      if (header === 'stock') productData.stock = parseInt(val) || 10;
      if (header === 'category_id') productData.category_id = val || null;
      if (header === 'image_url') productData.image_url = val || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30';
    });

    if (!productData.title) continue;

    // Buat slug otomatis
    productData.slug =
      productData.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '') +
      '-' +
      Date.now().toString().slice(-4) +
      i;

    productsToInsert.push(productData);
  }

  if (productsToInsert.length > 0) {
    const { error } = await supabase.from('products').insert(productsToInsert);
    if (error) {
      throw new Error(`Gagal menyimpan data massal: ${error.message}`);
    }
  }

  redirect('/vendor/products');
}