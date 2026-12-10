// src/actions/product-actions.ts
'use server';

import { createClient } from '@/lib/supabase/server';
import { cookies } from 'next/headers';

/**
 * 1. Fungsi Membuat Produk Baru
 */
export async function createProductAction(formData: FormData) {
  const supabase = await createClient();

  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) {
    console.error("ERROR AUTH USER:", userError);
    throw new Error('Unauthorized');
  }

  const title = formData.get('title') as string;
  
  // Membuat slug unik untuk mencegah error unique constraint
  const rawSlug = (formData.get('slug') as string) || 
                  title?.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') || 
                  'product';
  const slug = `${rawSlug}-${Date.now().toString().slice(-4)}${Math.floor(100 + Math.random() * 900)}`;

  const description = formData.get('description') as string;
  const shortDescription = formData.get('short_description') as string;
  const price = parseFloat(formData.get('price') as string) || 0;
  const stock = parseInt(formData.get('stock') as string) || 0;
  const category_id = formData.get('category_id') as string;
  const sku = formData.get('sku') as string;
  const productType = formData.get('product_type') as string;
  const listingType = formData.get('listing_type') as string;

  // Ambil lokasi dari profil vendor atau cookies
  const { data: vendorProfile } = await supabase
    .from('profiles')
    .select('location')
    .eq('id', user.id)
    .single();

  const cookieStore = await cookies();
  const cookieLocation = cookieStore.get('selected_location')?.value;

  const productLocation = 
    vendorProfile?.location || 
    (cookieLocation ? decodeURIComponent(cookieLocation) : null) || 
    'Florida, United States';

  // Upload Gambar Utama Produk
  const imageFiles = formData.getAll('images') as File[];
  let mainImageUrl = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30';
  const mainImageIndex = parseInt(formData.get('main_image_index') as string) || 0;

  if (imageFiles && imageFiles.length > 0) {
    for (let i = 0; i < imageFiles.length; i++) {
      const file = imageFiles[i];
      if (file && file.size > 0) {
        const fileName = `${Date.now()}-${i}-${file.name.replace(/\s+/g, '-')}`;
        const { error: uploadError } = await supabase.storage.from('products').upload(fileName, file);

        if (!uploadError) {
          const { data: publicUrlData } = supabase.storage.from('products').getPublicUrl(fileName);
          if (i === mainImageIndex) {
            mainImageUrl = publicUrlData.publicUrl;
          }
        }
      }
    }
  }

  // Tangani Variasi Produk & Validasi / Upload Gambar Warna (Wajib)
  const rawVariations = formData.get('variations') as string;
  let parsedVariations = rawVariations ? JSON.parse(rawVariations) : [];

  if (Array.isArray(parsedVariations) && parsedVariations.length > 0) {
    for (let i = 0; i < parsedVariations.length; i++) {
      const opt = parsedVariations[i];
      const isColor = opt.name.toLowerCase().includes('color') || opt.name.toLowerCase().includes('warna');

      if (isColor && opt.values) {
        const valList = opt.values.split(',').map((v: string) => v.trim()).filter(Boolean);
        if (!opt.imageUrls) opt.imageUrls = {};

        for (const val of valList) {
          const varImageFile = formData.get(`variation_image_${i}_${val}`) as File;
          if (!varImageFile || varImageFile.size === 0) {
            throw new Error(`Variasi warna "${val}" wajib memiliki foto pendukung!`);
          }

          const varFileName = `var-${Date.now()}-${i}-${val.replace(/\s+/g, '-')}-${varImageFile.name.replace(/\s+/g, '-')}`;
          const { error: varUploadError } = await supabase.storage.from('products').upload(varFileName, varImageFile);

          if (!varUploadError) {
            const { data: varPublicUrlData } = supabase.storage.from('products').getPublicUrl(varFileName);
            opt.imageUrls[val] = varPublicUrlData.publicUrl;
          }
        }
      }
    }
  }

  const insertPayload = {
    title,
    slug,
    description,
    short_description: shortDescription,
    price,
    stock,
    category_id: category_id && category_id !== '' ? category_id : null,
    image_url: mainImageUrl,
    sku: sku || `MOD-${Math.floor(100000 + Math.random() * 900000)}`,
    location: productLocation,
    product_type: productType,
    listing_type: listingType,
    vendor_id: user.id,
    variations: parsedVariations.length > 0 ? parsedVariations : {},
    status: 'active'
  };

  const { error } = await supabase.from('products').insert(insertPayload);
  if (error) {
    console.error("ERROR SUPABASE INSERT PRODUCT:", error);
    throw new Error(error.message);
  }
}

/**
 * 2. Fungsi Memperbarui Produk (Edit)
 */
export async function updateProductAction(id: string, formData: FormData) {
  const supabase = await createClient();

  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) {
    throw new Error('Unauthorized');
  }

  const title = formData.get('title') as string;
  const description = formData.get('description') as string;
  const shortDescription = formData.get('short_description') as string;
  const price = parseFloat(formData.get('price') as string) || 0;
  const stock = parseInt(formData.get('stock') as string) || 0;
  const category_id = formData.get('category_id') as string;
  const sku = formData.get('sku') as string;
  const productType = formData.get('product_type') as string;
  const listingType = formData.get('listing_type') as string;

  // Tangani Variasi Produk & Upload Gambar Warna Baru (jika ada)
  const rawVariations = formData.get('variations') as string;
  let parsedVariations = rawVariations ? JSON.parse(rawVariations) : [];

  if (Array.isArray(parsedVariations) && parsedVariations.length > 0) {
    for (let i = 0; i < parsedVariations.length; i++) {
      const opt = parsedVariations[i];
      const isColor = opt.name.toLowerCase().includes('color') || opt.name.toLowerCase().includes('warna');

      if (isColor && opt.values) {
        const valList = opt.values.split(',').map((v: string) => v.trim()).filter(Boolean);
        if (!opt.imageUrls) opt.imageUrls = {};

        for (const val of valList) {
          const varImageFile = formData.get(`variation_image_${i}_${val}`) as File;
          if (varImageFile && varImageFile.size > 0) {
            const varFileName = `var-${Date.now()}-${i}-${val.replace(/\s+/g, '-')}-${varImageFile.name.replace(/\s+/g, '-')}`;
            const { error: varUploadError } = await supabase.storage.from('products').upload(varFileName, varImageFile);

            if (!varUploadError) {
              const { data: varPublicUrlData } = supabase.storage.from('products').getPublicUrl(varFileName);
              opt.imageUrls[val] = varPublicUrlData.publicUrl;
            }
          }
        }
      }
    }
  }

  const updatePayload: any = {
    title,
    description,
    short_description: shortDescription,
    price,
    stock,
    category_id: category_id && category_id !== '' ? category_id : null,
    sku,
    product_type: productType,
    listing_type: listingType,
    updated_at: new Date().toISOString()
  };

  if (parsedVariations.length > 0) {
    updatePayload.variations = parsedVariations;
  }

  const { error } = await supabase
    .from('products')
    .update(updatePayload)
    .eq('id', id)
    .eq('vendor_id', user.id);

  if (error) {
    console.error("ERROR SUPABASE UPDATE PRODUCT:", error);
    throw new Error(error.message);
  }
}

/**
 * 3. Fungsi Menghapus Produk
 */
export async function deleteProduct(id: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Unauthorized');

  const { error } = await supabase.from('products').delete().eq('id', id).eq('vendor_id', user.id);
  if (error) throw new Error(error.message);
}

/**
 * 4. Fungsi Menduplikasi Produk
 */
export async function duplicateProduct(id: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Unauthorized');

  const { data: product } = await supabase.from('products').select('*').eq('id', id).single();
  if (!product) throw new Error('Produk tidak ditemukan');

  const { id: _, created_at: __, updated_at: ___, ...productData } = product;
  const baseSlug = product.slug || 'product';
  const uniqueSlug = `${baseSlug}-copy-${Date.now().toString().slice(-4)}${Math.floor(100 + Math.random() * 900)}`;

  const { error } = await supabase.from('products').insert({
    ...productData,
    title: `${product.title} (Copy)`,
    slug: uniqueSlug,
    vendor_id: user.id
  });

  if (error) {
    throw new Error(error.message);
  }
}