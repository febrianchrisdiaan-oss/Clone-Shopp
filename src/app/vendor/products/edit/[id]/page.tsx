// src/app/vendor/products/edit/[id]/page.tsx
'use client';

import { useState, useEffect, use } from 'react';
import { createClient } from '@/lib/supabase/client';
import { updateProductAction } from '@/actions/product-actions';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Save, Plus, Trash2, Upload, AlertCircle } from 'lucide-react';
import Link from 'next/link';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function EditProductPage({ params }: PageProps) {
  const resolvedParams = use(params);
  const productId = resolvedParams.id;
  const router = useRouter();
  const supabase = createClient();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [categories, setCategories] = useState<any[]>([]);

  // Form states
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [shortDescription, setShortDescription] = useState('');
  const [price, setPrice] = useState(0);
  const [stock, setStock] = useState(10);
  const [categoryId, setCategoryId] = useState('');
  const [sku, setSku] = useState('');
  const [productType, setProductType] = useState('physical');
  const [listingType, setListingType] = useState('sale');
  const [options, setOptions] = useState<any[]>([]);

  useEffect(() => {
    async function fetchInitialData() {
      // 1. Ambil kategori
      const { data: catData } = await supabase.from('categories').select('*');
      if (catData) setCategories(catData);

      // 2. Ambil data produk berdasarkan ID
      const { data: prodData, error } = await supabase
        .from('products')
        .select('*')
        .eq('id', productId)
        .single();

      if (error || !prodData) {
        alert('Produk tidak ditemukan');
        router.push('/vendor/products');
        return;
      }

      setTitle(prodData.title || '');
      setSlug(prodData.slug || '');
      setDescription(prodData.description || '');
      setShortDescription(prodData.short_description || '');
      setPrice(prodData.price || 0);
      setStock(prodData.stock || 10);
      setCategoryId(prodData.category_id || '');
      setSku(prodData.sku || '');
      setProductType(prodData.product_type || 'physical');
      setListingType(prodData.listing_type || 'sale');
      if (prodData.variations && Array.isArray(prodData.variations)) {
        setOptions(prodData.variations);
      }

      setLoading(false);
    }

    if (productId) {
      fetchInitialData();
    }
  }, [productId, router, supabase]);

  const addOption = () => {
    setOptions([...options, { name: '', values: '', details: {}, images: {} }]);
  };

  const removeOption = (index: number) => {
    setOptions(options.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      // Validasi opsi warna
      for (const opt of options) {
        const isColor = opt.name.toLowerCase().includes('color') || opt.name.toLowerCase().includes('warna');
        if (isColor) {
          const valList = opt.values.split(',').map((v: string) => v.trim()).filter(Boolean);
          for (const val of valList) {
            // Jika belum ada gambar lama atau baru
            if (!opt.imageUrls?.[val] && !opt.images?.[val]) {
              alert(`⚠️ Variasi warna "${val}" wajib memiliki foto pendukung!`);
              setSubmitting(false);
              return;
            }
          }
        }
      }

      const formData = new FormData();
      formData.append('title', title);
      formData.append('slug', slug);
      formData.append('description', description);
      formData.append('short_description', shortDescription);
      formData.append('price', price.toString());
      formData.append('stock', stock.toString());
      formData.append('category_id', categoryId);
      formData.append('sku', sku);
      formData.append('product_type', productType);
      formData.append('listing_type', listingType);

      formData.append('variations', JSON.stringify(options.map(o => ({
        name: o.name,
        values: o.values,
        details: o.details,
        imageUrls: o.imageUrls || {}
      }))));

      options.forEach((opt, optIdx) => {
        if (opt.images) {
          Object.entries(opt.images).forEach(([val, file]: [string, any]) => {
            formData.append(`variation_image_${optIdx}_${val}`, file);
          });
        }
      });

      await updateProductAction(productId, formData);
      router.push('/vendor/products');
      router.refresh();
    } catch (err: any) {
      alert(`Gagal memperbarui produk: ${err.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-gray-400">Loading product data...</div>;
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-20 p-6 bg-gray-50 min-h-screen">
      <div className="flex items-center justify-between border-b border-gray-200 pb-4">
        <div className="flex items-center space-x-3">
          <Link href="/vendor/products" className="p-2 bg-white rounded-lg border border-gray-200 hover:bg-gray-100 text-gray-600">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <h1 className="text-xl font-black text-gray-900">Edit Product</h1>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Informasi Utama */}
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-2xs space-y-4">
          <h3 className="text-sm font-bold text-gray-900">General Information</h3>
          
          <div>
            <label className="text-xs font-bold text-gray-700 block mb-1">Title</label>
            <input 
              type="text" 
              value={title} 
              onChange={(e) => setTitle(e.target.value)} 
              required 
              className="w-full text-xs p-2.5 border border-gray-300 rounded-lg outline-none text-gray-900" 
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">Category</label>
              <select 
                value={categoryId} 
                onChange={(e) => setCategoryId(e.target.value)} 
                required 
                className="w-full text-xs p-2.5 border border-gray-300 rounded-lg outline-none bg-white text-gray-900"
              >
                <option value="">Select Category</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">Price (USD)</label>
              <input 
                type="number" 
                step="0.01" 
                value={price} 
                onChange={(e) => setPrice(Number(e.target.value))} 
                required 
                className="w-full text-xs p-2.5 border border-gray-300 rounded-lg outline-none text-gray-900" 
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">Stock</label>
              <input 
                type="number" 
                value={stock} 
                onChange={(e) => setStock(Number(e.target.value))} 
                required 
                className="w-full text-xs p-2.5 border border-gray-300 rounded-lg outline-none text-gray-900" 
              />
            </div>

            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">SKU</label>
              <input 
                type="text" 
                value={sku} 
                onChange={(e) => setSku(e.target.value)} 
                className="w-full text-xs p-2.5 border border-gray-300 rounded-lg outline-none text-gray-900" 
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-gray-700 block mb-1">Short Description</label>
            <input 
              type="text" 
              value={shortDescription} 
              onChange={(e) => setShortDescription(e.target.value)} 
              className="w-full text-xs p-2.5 border border-gray-300 rounded-lg outline-none text-gray-900" 
            />
          </div>

          <div>
            <label className="text-xs font-bold text-gray-700 block mb-1">Description</label>
            <textarea 
              rows={5} 
              value={description} 
              onChange={(e) => setDescription(e.target.value)} 
              className="w-full text-xs p-3 border border-gray-300 rounded-lg outline-none text-gray-900" 
            ></textarea>
          </div>
        </div>

        {/* Opsi & Variasi Produk */}
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-gray-100 pb-2">
            <div>
              <h3 className="text-sm font-bold text-gray-900">Product Options & Variations</h3>
              <p className="text-[11px] text-gray-500">Edit color variations (with images) or size measurements</p>
            </div>
            <button type="button" onClick={addOption} className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-3.5 py-2 rounded-lg flex items-center space-x-1.5 cursor-pointer">
              <Plus className="w-4 h-4" />
              <span>Add Option</span>
            </button>
          </div>

          {options.map((opt, idx) => {
            const isColor = opt.name.toLowerCase().includes('color') || opt.name.toLowerCase().includes('warna');
            const isSize = opt.name.toLowerCase().includes('size') || opt.name.toLowerCase().includes('ukuran');
            const valList = opt.values ? opt.values.split(',').map((v: string) => v.trim()).filter(Boolean) : [];

            return (
              <div key={idx} className="bg-gray-50 p-4 rounded-xl border border-gray-200 space-y-3">
                <div className="flex items-center space-x-3">
                  <input 
                    type="text" 
                    placeholder="Option Name (e.g. Color / Size)" 
                    value={opt.name}
                    onChange={(e) => {
                      const newOpts = [...options];
                      newOpts[idx].name = e.target.value;
                      setOptions(newOpts);
                    }}
                    className="w-1/3 text-xs p-2 border border-gray-300 rounded bg-white outline-none text-gray-900 font-bold"
                  />
                  <input 
                    type="text" 
                    placeholder="Values separated by comma (e.g. Red, Blue)" 
                    value={opt.values}
                    onChange={(e) => {
                      const newOpts = [...options];
                      newOpts[idx].values = e.target.value;
                      setOptions(newOpts);
                    }}
                    className="flex-1 text-xs p-2 border border-gray-300 rounded bg-white outline-none text-gray-900"
                  />
                  <button type="button" onClick={() => removeOption(idx)} className="text-red-500 hover:text-red-700 p-2 cursor-pointer">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {isColor && valList.length > 0 && (
                  <div className="pt-2 border-t border-rose-200 bg-rose-50/40 p-3 rounded-lg space-y-2">
                    <span className="text-xs font-bold text-rose-700 block">Color Images:</span>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {valList.map((val: string) => (
                        <div key={val} className="bg-white p-2.5 rounded-lg border border-rose-200 text-center space-y-1.5">
                          <span className="text-xs font-black text-gray-800 block">{val}</span>
                          {opt.imageUrls?.[val] && (
                            <img src={opt.imageUrls[val]} alt={val} className="w-12 h-12 object-cover mx-auto rounded border" />
                          )}
                          <input 
                            type="file" 
                            accept="image/*"
                            onChange={(e) => {
                              if (e.target.files?.[0]) {
                                const newOpts = [...options];
                                if (!newOpts[idx].images) newOpts[idx].images = {};
                                newOpts[idx].images[val] = e.target.files[0];
                                setOptions(newOpts);
                              }
                            }}
                            className="w-full text-[10px] text-gray-500"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {isSize && valList.length > 0 && (
                  <div className="pt-2 border-t border-teal-200 bg-teal-50/40 p-3 rounded-lg space-y-2">
                    <span className="text-xs font-bold text-teal-800 block">Size Details (e.g., XL = 100cm):</span>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {valList.map((val: string) => (
                        <div key={val} className="flex items-center space-x-2 bg-white p-2 rounded-lg border border-teal-200">
                          <span className="text-xs font-bold text-gray-800 w-10">{val}:</span>
                          <input 
                            type="text" 
                            placeholder="e.g. 100cm"
                            value={opt.details?.[val] || ''}
                            onChange={(e) => {
                              const newOpts = [...options];
                              if (!newOpts[idx].details) newOpts[idx].details = {};
                              newOpts[idx].details[val] = e.target.value;
                              setOptions(newOpts);
                            }}
                            className="w-full text-xs p-1 border border-gray-200 rounded outline-none text-gray-900"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Tombol Simpan */}
        <div className="flex justify-end pt-4">
          <button 
            type="submit" 
            disabled={submitting} 
            className="bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white text-xs font-bold px-8 py-3 rounded-lg transition-colors shadow-sm cursor-pointer flex items-center space-x-2"
          >
            <Save className="w-4 h-4" />
            <span>{submitting ? 'Updating Product...' : 'Update Product'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}