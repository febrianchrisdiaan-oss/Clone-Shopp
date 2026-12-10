// src/components/vendor/ProductTable.tsx
import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';
import { Edit, Copy, Trash2, Filter } from 'lucide-react';
import { deleteProduct, duplicateProduct } from '@/actions/product-actions';

interface ProductTableProps {
  title: string;
  statusFilter?: string;
}

export default async function ProductTable({ title, statusFilter }: ProductTableProps) {
  const supabase = await createClient();

  // 1. Ambil data user yang sedang login (Vendor)
  const { data: { user } } = await supabase.auth.getUser();
  const vendorId = user?.id;

  if (!vendorId) {
    return <div className="p-8 text-xs text-gray-500">Silakan login terlebih dahulu sebagai vendor.</div>;
  }

  // 2. Kueri produk milik vendor yang sedang login (aman dari error relasi)
  let query = supabase
    .from('products')
    .select('*')
    .eq('vendor_id', vendorId)
    .order('created_at', { ascending: false });

  // Filter berdasarkan status jika ada
  if (statusFilter) {
    query = query.eq('status', statusFilter);
  }

  const { data: products, error } = await query;

  if (error) {
    return <div className="p-8 text-xs text-red-500">Gagal memuat produk: {error.message}</div>;
  }

  return (
    <div className="space-y-6 text-xs text-gray-800">
      <div className="flex items-center justify-between pb-2 border-b border-gray-200">
        <h1 className="text-lg font-black text-gray-900 tracking-tight">{title}</h1>
        <Link href="/vendor/products/new" className="bg-teal-600 hover:bg-teal-700 text-white font-bold px-4 py-2 rounded transition-colors">
          + Tambah Produk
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
              className="w-full px-2.5 py-1.5 text-xs border border-gray-300 rounded focus:outline-none focus:border-teal-500"
            />
            <button className="bg-teal-600 hover:bg-teal-700 text-white px-3 py-1.5 rounded text-xs font-bold transition-colors">
              <Filter className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Tabel Data Produk */}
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
                  <tr key={product.id} className="hover:bg-gray-50 transition-colors">
                    <td className="p-3.5 font-medium text-gray-900">#{product.id.toString().slice(0, 5)}</td>
                    <td className="p-3.5 flex items-center space-x-3">
                      <img 
                        src={product.image_url || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30'} 
                        alt={product.title} 
                        className="w-12 h-12 object-cover rounded border border-gray-200 flex-shrink-0" 
                      />
                      <div>
                        <p className="font-bold text-gray-900 line-clamp-1">{product.title}</p>
                        <p className="text-[10px] text-gray-400 font-mono">SKU: {product.sku || 'MOD-' + product.id.toString().slice(0, 5)}</p>
                      </div>
                    </td>
                    <td className="p-3.5 text-gray-600">{product.product_type || 'Physical'}</td>
                    <td className="p-3.5 text-gray-600">{product.category || 'Uncategorized'}</td>
                    <td className="p-3.5 text-teal-600 font-medium">
                      {product.purchased_plan || <span className="bg-teal-500 text-white text-[10px] px-2 py-0.5 rounded font-bold">+ Promote</span>}
                    </td>
                    <td className="p-3.5 text-gray-900 font-semibold">${Number(product.price || 0).toFixed(2)}</td>
                    <td className="p-3.5">
                      <div className="space-y-1">
                        <span className={`inline-block px-2 py-0.5 rounded font-bold uppercase text-[10px] ${
                          product.status === 'approved' ? 'bg-emerald-100 text-emerald-800' :
                          product.status === 'pending' ? 'bg-amber-100 text-amber-800' : 'bg-gray-100 text-gray-700'
                        }`}>
                          {product.status || 'Draft'}
                        </span>
                        <p className="text-[10px] text-gray-500">Stok: {product.stock}</p>
                      </div>
                    </td>
                    <td className="p-3.5 text-gray-600">{product.page_views || 0}</td>
                    <td className="p-3.5 text-gray-500">{new Date(product.created_at).toLocaleDateString()}</td>
                    <td className="p-3.5 text-right space-x-1">
                      <form action={async () => { 'use server'; await duplicateProduct(product.id); }} className="inline">
                        <button type="submit" title="Duplicate" className="p-1.5 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded cursor-pointer">
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      </form>
                      <Link href={`/vendor/products/edit/${product.id}`} className="inline-block p-1.5 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded">
                        <Edit className="w-3.5 h-3.5" />
                      </Link>
                      <form action={async () => { 'use server'; await deleteProduct(product.id); }} className="inline">
                        <button type="submit" title="Delete" className="p-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded cursor-pointer">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </form>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-gray-400 italic">
                    Belum ada produk yang ditemukan pada halaman ini.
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