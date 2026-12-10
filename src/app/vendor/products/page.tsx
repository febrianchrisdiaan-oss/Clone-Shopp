// src/app/vendor/products/page.tsx
import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';
import { Filter } from 'lucide-react';
import ProductActions from '@/components/vendor/ProductActions';

export default async function AdminProductsPage() {
  const supabase = await createClient();

  // Ambil data produk dengan aman (coba dengan relasi categories, jika gagal ambil produknya saja)
  let products: any[] = [];
  try {
    const { data, error } = await supabase
      .from('products')
      .select('*, categories(name)')
      .order('created_at', { ascending: false });

    if (error) {
      console.warn("Gagal mengambil relasi categories, mencoba ambil data produk standar...", error.message);
      const { data: fallbackData } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false });
      products = fallbackData || [];
    } else {
      products = data || [];
    }
  } catch (err) {
    console.error("Error fetching products:", err);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-2 border-b border-gray-200">
        <h1 className="text-lg font-black text-gray-900 tracking-tight">Products</h1>
        <Link 
          href="/vendor/products/add" 
          className="bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-lg text-xs font-bold transition-colors shadow-sm"
        >
          + Add Product
        </Link>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-2xs grid grid-cols-1 sm:grid-cols-2 md:grid-cols-6 gap-3 items-center">
        <div>
          <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Listing Type</label>
          <select className="w-full px-2.5 py-1.5 text-xs border border-gray-300 rounded bg-white text-gray-800">
            <option>All</option>
            <option>Standard</option>
            <option>Featured</option>
          </select>
        </div>

        <div>
          <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Product Type</label>
          <select className="w-full px-2.5 py-1.5 text-xs border border-gray-300 rounded bg-white text-gray-800">
            <option>All</option>
            <option>Physical</option>
            <option>Digital</option>
          </select>
        </div>

        <div>
          <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Category</label>
          <select className="w-full px-2.5 py-1.5 text-xs border border-gray-300 rounded bg-white text-gray-800">
            <option>All</option>
          </select>
        </div>

        <div>
          <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Subcategory</label>
          <select className="w-full px-2.5 py-1.5 text-xs border border-gray-300 rounded bg-white text-gray-800">
            <option>All</option>
          </select>
        </div>

        <div>
          <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Stock</label>
          <select className="w-full px-2.5 py-1.5 text-xs border border-gray-300 rounded bg-white text-gray-800">
            <option>All</option>
          </select>
        </div>

        <div>
          <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Search</label>
          <div className="flex space-x-1">
            <input 
              type="text" 
              placeholder="Search" 
              className="w-full px-2.5 py-1.5 text-xs border border-gray-300 rounded focus:outline-none focus:border-teal-500 text-gray-900"
            />
            <button className="bg-teal-600 hover:bg-teal-700 text-white px-3 py-1.5 rounded text-xs font-bold transition-colors cursor-pointer">
              <Filter className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Tabel Produk */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-gray-100 text-gray-400 font-semibold bg-gray-50/50">
                <th className="p-3.5">Id</th>
                <th className="p-3.5">Product</th>
                <th className="p-3.5">Product Type</th>
                <th className="p-3.5">Category</th>
                <th className="p-3.5">Purchased Plan</th>
                <th className="p-3.5">Price</th>
                <th className="p-3.5">Stock/Status</th>
                <th className="p-3.5">Page Views</th>
                <th className="p-3.5">Date</th>
                <th className="p-3.5 text-right">Options</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {products && products.length > 0 ? (
                products.map((product: any) => (
                  <tr key={product.id} className="hover:bg-gray-50">
                    <td className="p-3.5 font-medium text-gray-900">{product.id ? product.id.toString().slice(0, 4) : '-'}</td>
                    <td className="p-3.5 flex items-center space-x-3">
                      <img 
                        src={product.image_url || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30'} 
                        alt={product.title} 
                        className="w-12 h-12 object-cover rounded border border-gray-200 flex-shrink-0" 
                      />
                      <div>
                        <p className="font-bold text-gray-900 line-clamp-1">{product.title}</p>
                        <p className="text-[10px] text-gray-400">SKU: {product.sku || 'MOD-' + (product.id ? product.id.toString().slice(0, 5) : '')}</p>
                      </div>
                    </td>
                    <td className="p-3.5 text-gray-600 capitalize">{product.product_type || 'Physical'}</td>
                    <td className="p-3.5 text-gray-600">{product.categories?.name || 'Uncategorized'}</td>
                    <td className="p-3.5 text-teal-600 font-medium">
                      {product.purchased_plan || <span className="bg-teal-500 text-white text-[10px] px-2 py-0.5 rounded font-bold">+ Promote</span>}
                    </td>
                    <td className="p-3.5 text-gray-900 font-semibold">${Number(product.price || 0).toFixed(2)}</td>
                    <td className="p-3.5">
                      <span className={product.stock > 0 ? 'text-teal-600 font-semibold' : 'text-red-500 font-semibold'}>
                        {product.stock > 0 ? `In Stock (${product.stock})` : 'Out of Stock'}
                      </span>
                    </td>
                    <td className="p-3.5 text-gray-600">{product.page_views || 0}</td>
                    <td className="p-3.5 text-gray-500">{product.created_at ? new Date(product.created_at).toLocaleDateString() : '-'}</td>
                    
                    {/* Menggunakan Client Component terpisah */}
                    <td className="p-3.5 text-right">
                      <ProductActions productId={product.id} />
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-gray-400">
                    No records found!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}