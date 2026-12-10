// src/app/vendor/reviews/page.tsx
import { createClient } from '@/lib/supabase/server';
import ReviewsTable from '@/components/vendor/ReviewsTable';

export default async function ReviewsPage() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  const vendorId = user?.id;

  if (!vendorId) {
    return <div className="p-8 text-xs text-gray-500">Silakan login sebagai vendor terlebih dahulu.</div>;
  }

  // 1. Ambil ID produk milik vendor
  const { data: vendorProducts, error: prodError } = await supabase
    .from('products')
    .select('id')
    .eq('vendor_id', vendorId);

  if (prodError) {
    console.error('Error fetching vendor products:', prodError.message);
  }

  const productIds = vendorProducts?.map(p => p.id) || [];
  let reviewsData: any[] = [];

  if (productIds.length > 0) {
    // 2. Kueri aman ke tabel reviews (tanpa join profiles dulu untuk menghindari error relasi)
    const { data: reviews, error: revError } = await supabase
      .from('reviews')
      .select('*, products(title)')
      .in('product_id', productIds)
      .order('created_at', { ascending: false });

    if (revError) {
      console.error('Error fetching reviews:', revError.message);
    } else if (reviews) {
      reviewsData = reviews;
    }
  }

  return (
    <div className="space-y-6">
      <ReviewsTable initialReviews={reviewsData} />
    </div>
  );
}