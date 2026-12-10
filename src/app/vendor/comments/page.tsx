// src/app/vendor/comments/page.tsx
import { createClient } from '@/lib/supabase/server';
import CommentsTable from '@/components/vendor/CommentsTable';

export default async function CommentsPage() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  const vendorId = user?.id;

  if (!vendorId) {
    return <div className="p-8 text-xs text-gray-500">Silakan login sebagai vendor terlebih dahulu.</div>;
  }

  // 1. Ambil ID produk milik vendor
  const { data: vendorProducts } = await supabase
    .from('products')
    .select('id')
    .eq('vendor_id', vendorId);

  const productIds = vendorProducts?.map(p => p.id) || [];
  let commentsData: any[] = [];

  if (productIds.length > 0) {
    // Try query 'comments' table first, then 'product_comments' if error
    let { data: comments, error } = await supabase
      .from('comments')
      .select('*, products(title), profiles(full_name)')
      .in('product_id', productIds)
      .order('created_at', { ascending: false });

    if (error || !comments) {
      const { data: altComments } = await supabase
        .from('product_comments')
        .select('*, products(title), profiles(full_name)')
        .in('product_id', productIds)
        .order('created_at', { ascending: false });

      if (altComments) {
        commentsData = altComments;
      }
    } else {
      commentsData = comments;
    }
  }

  return (
    <div className="space-y-6">
      <CommentsTable initialComments={commentsData} />
    </div>
  );
}