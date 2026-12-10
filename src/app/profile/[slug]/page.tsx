// src/app/profile/[slug]/page.tsx
import { createClient } from '@/lib/supabase/server';
import Storefront from '@/components/profile/Storefront';
import { notFound } from 'next/navigation';

interface PageProps {
  params: Promise<{
    slug?: string;
    id?: string;
  }>;
}

export default async function UserProfilePage({ params }: PageProps) {
  const resolvedParams = await params;
  const identifier = resolvedParams.slug || resolvedParams.id;

  if (!identifier) {
    notFound();
  }

  const supabase = await createClient();
  let profile = null;

  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  
  // 1. Cari profil berdasarkan ID (UUID) atau Username/Store Name (Slug)
  if (uuidRegex.test(identifier)) {
    const { data: profById } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', identifier)
      .maybeSingle();
    profile = profById;
  }

  if (!profile) {
    const { data: profByUsername } = await supabase
      .from('profiles')
      .select('*')
      .ilike('username', identifier.trim())
      .maybeSingle();
    profile = profByUsername;
  }

  if (!profile) {
    const { data: profByStore } = await supabase
      .from('profiles')
      .select('*')
      .ilike('store_name', identifier.trim())
      .maybeSingle();
    profile = profByStore;
  }

  if (!profile) {
    notFound();
  }

  const profileId = profile.id;

  // 2. Ambil produk vendor menggunakan kolom vendor_id yang valid di database
  let products: any[] = [];
  const { data: prodData, error: prodError } = await supabase
    .from('products')
    .select('*')
    .eq('vendor_id', profileId)
    .order('created_at', { ascending: false });

  if (prodError) {
    console.error("Error mengambil produk vendor:", prodError.message);
  }

  if (prodData) {
    products = prodData;
  }

  // 3. Ambil ulasan (reviews) terkait produk vendor ini
  let vendorReviews: any[] = [];
  let avgRating = 0;

  if (products.length > 0) {
    const productIds = products.map(p => p.id);
    const { data: reviewsData } = await supabase
      .from('reviews')
      .select('id, comment, rating, created_at, product_id, products(title)')
      .in('product_id', productIds)
      .order('created_at', { ascending: false });

    if (reviewsData && reviewsData.length > 0) {
      vendorReviews = reviewsData;
      const totalScore = reviewsData.reduce((acc, curr) => acc + (Number(curr.rating) || 0), 0);
      avgRating = Number((totalScore / reviewsData.length).toFixed(1));
    }
  }

  if (avgRating === 0 && profile.rating) {
    avgRating = Number(profile.rating);
  }

  // 4. Ambil kategori untuk filter sidebar
  const { data: categories } = await supabase
    .from('categories')
    .select('*');

  // 5. Ambil kupon vendor secara aman
  let vendorCoupons: any[] = [];
  try {
    const { data: couponsData } = await supabase
      .from('coupons')
      .select('*')
      .eq('vendor_id', profileId);
    if (couponsData) vendorCoupons = couponsData;
  } catch (e) {
    vendorCoupons = [];
  }

  return (
    <Storefront 
      profile={profile} 
      products={products} 
      categories={categories || []}
      coupons={vendorCoupons}
      reviews={vendorReviews}
      avgRating={avgRating}
    />
  );
}