// src/app/(shop)/category/[slug]/page.tsx (atau [id]/page.tsx)
import { createClient } from '@/lib/supabase/server';
import ProductCard from '@/components/product/ProductCard';
import { notFound } from 'next/navigation';
import Link from 'next/link';

interface CategoryPageProps {
  params: Promise<{ slug?: string; id?: string }>;
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const resolvedParams = await params;
  
  // Ambil parameter apa pun yang dikirim dari URL (baik dari folder [slug] maupun [id])
  const categoryIdentifier = resolvedParams.slug || resolvedParams.id;

  console.log("DEBUG - Menerima parameter identifier:", categoryIdentifier);

  if (!categoryIdentifier) {
    notFound();
  }

  const supabase = await createClient();

  // 1. Coba cari berdasarkan slug terlebih dahulu (karena 'toys-entertainment' adalah teks/slug)
  let { data: category, error: catError } = await supabase
    .from('categories')
    .select('*')
    .ilike('slug', categoryIdentifier.trim())
    .maybeSingle();

  // 2. Jika tidak ketemu dan identifier berbentuk UUID yang valid, coba cari berdasarkan kolom id
  if (!category) {
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (uuidRegex.test(categoryIdentifier)) {
      const { data: catById } = await supabase
        .from('categories')
        .select('*')
        .eq('id', categoryIdentifier)
        .maybeSingle();
      category = catById;
    }
  }

  console.log("DEBUG - Hasil pencarian kategori di database:", category);

  if (!category) {
    notFound();
  }

  // 3. Ambil produk yang sesuai dengan category_id kategori ini
  const { data: products } = await supabase
    .from('products')
    .select('*')
    .eq('category_id', category.id)
    .order('created_at', { ascending: false });

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 pb-28">
      {/* Header Kategori */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 sm:p-8 mb-8 flex flex-col sm:flex-row items-center gap-6 shadow-xs">
        <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-full overflow-hidden border-2 border-blue-600 flex-shrink-0 shadow-sm bg-gray-100">
          {category.image_url ? (
            <img src={category.image_url} alt={category.name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-400 font-bold text-xs">No Image</div>
          )}
        </div>
        <div className="text-center sm:text-left space-y-2">
          <span className="bg-blue-50 text-blue-600 text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full">
            Kategori Pilihan
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
            {category.name}
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 max-w-xl">
            Jelajahi berbagai pilihan produk berkualitas tinggi untuk kategori {category.name} langsung dari vendor terpercaya.
          </p>
        </div>
      </div>

      {/* Daftar Produk Spesifik Kategori */}
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-gray-200 pb-3">
          <h3 className="text-base font-bold text-gray-900">
            Produk dalam {category.name} ({products?.length || 0})
          </h3>
          <Link href="/products" className="text-xs font-semibold text-blue-600 hover:underline">
            Lihat Semua Produk &rarr;
          </Link>
        </div>

        {products && products.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {products.map((product) => (
              <ProductCard 
                key={product.id}
                id={product.id}
                title={product.title}
                price={product.price}
                imageUrl={product.image_url}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-white rounded-xl border border-dashed border-gray-300">
            <p className="text-xs text-gray-500">Belum ada produk untuk kategori ini.</p>
          </div>
        )}
      </div>
    </div>
  );
}