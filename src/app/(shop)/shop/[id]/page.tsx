// src/app/shop/[id]/page.tsx
'use client';

import { createClient } from '@/lib/supabase/client';
import { useState, useEffect, use } from 'react';
import { 
  CheckCircle, Star, ShoppingBag, Package, MapPin, Mail, Globe, 
  Store, Search, ArrowDownUp, Heart 
} from 'lucide-react';
import ProductCard from '@/components/product/ProductCard';
import Link from 'next/link';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function VendorShopPage({ params }: PageProps) {
  const resolvedParams = use(params);
  const vendorId = resolvedParams.id;

  const [vendor, setVendor] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // State untuk Tab & Filter
  const [activeTab, setActiveTab] = useState<'products' | 'followers' | 'following' | 'reviews' | 'my_reviews' | 'policies'>('products');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [keyword, setKeyword] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sortBy, setSortBy] = useState('most_recent');

  const supabase = createClient();

  useEffect(() => {
    async function loadVendorData() {
      // 1. Ambil data profil vendor
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', vendorId)
        .single();

      if (profile) {
        setVendor(profile);
      }

      // 2. Ambil produk dari vendor ini
      const { data: prodList } = await supabase
        .from('products')
        .select('*')
        .eq('vendor_id', vendorId);

      setProducts(prodList || []);
      setLoading(false);
    }

    if (vendorId) {
      loadVendorData();
    }
  }, [vendorId, supabase]);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-gray-400">Memuat profil toko...</div>;
  }

  if (!vendor) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center space-y-3 bg-white text-xs">
        <h2 className="text-base font-bold text-gray-800">Toko vendor tidak ditemukan.</h2>
        <Link href="/" className="text-teal-600 underline">Kembali ke Beranda</Link>
      </div>
    );
  }

  const storeName = vendor.store_name || vendor.full_name || vendor.username || 'Admin';

  // Kategori unik dari produk vendor
  const categories = ['all', ...Array.from(new Set(products.map(p => p.category).filter(Boolean)))];

  // Filter produk berdasarkan kategori, keyword, dan harga
  const filteredProducts = products.filter(p => {
    const matchCategory = selectedCategory === 'all' || p.category?.toLowerCase() === selectedCategory.toLowerCase();
    const matchKeyword = !keyword || p.title?.toLowerCase().includes(keyword.toLowerCase());
    const matchMinPrice = !minPrice || Number(p.price) >= Number(minPrice);
    const matchMaxPrice = !maxPrice || Number(p.price) <= Number(maxPrice);
    return matchCategory && matchKeyword && matchMinPrice && matchMaxPrice;
  });

  return (
    <div className="bg-white min-h-screen pb-28 text-gray-800 text-xs">
      
      {/* 1. Banner Toko */}
      <div className="relative h-60 sm:h-72 w-full overflow-hidden bg-gray-900">
        <img 
          src={vendor.banner_url || "https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?q=80&w=1600&auto=format&fit=crop"} 
          alt="Store Banner" 
          className="w-full h-full object-cover opacity-90"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent"></div>
      </div>

      {/* 2. Informasi Utama Profil Vendor */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative -mt-16 sm:-mt-20">
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-6 pb-6 border-b border-gray-200">
          <div className="flex flex-col sm:flex-row items-start sm:items-end space-y-4 sm:space-y-0 sm:space-x-5">
            
            {/* Avatar */}
            <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-xl overflow-hidden border-4 border-white shadow-md bg-white shrink-0">
              <img 
                src={vendor.avatar_url || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=300&auto=format&fit=crop'} 
                alt={storeName} 
                className="w-full h-full object-cover"
              />
            </div>

            {/* Detail Teks */}
            <div className="space-y-1.5">
              <div className="flex items-center space-x-2">
                <h1 className="text-xl sm:text-2xl font-black text-gray-900">{storeName}</h1>
                <CheckCircle className="w-4 h-4 text-[#00B4D8] fill-[#00B4D8] text-white" />
              </div>

              <div className="text-[11px] text-gray-400 flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block"></span>
                <span>Last seen: 15 minutes ago</span>
              </div>

              {/* Rating & Penjualan */}
              <div className="flex items-center space-x-3 pt-0.5">
                <div className="flex items-center text-amber-400 gap-0.5">
                  {[...Array(5)].map((_, i) => (
                    <span key={i} className="text-sm">★</span>
                  ))}
                  <span className="text-gray-600 font-bold ml-1">(2)</span>
                </div>
                <span className="text-gray-300">|</span>
                <span className="text-gray-700 font-bold flex items-center gap-1">
                  <ShoppingBag className="w-3.5 h-3.5 text-teal-600" /> {products.length} Sales
                </span>
              </div>

              <p className="text-gray-600 max-w-2xl pt-1 leading-relaxed">
                {vendor.about || vendor.description || "We offer a wide variety of products ranging from everyday essentials to specialty items, all carefully selected to meet your needs and exceed your expectations."}
              </p>

              {/* Meta Info: Member Since & Email */}
              <div className="flex flex-wrap items-center gap-4 text-gray-500 pt-1">
                <span>Member since {vendor.created_at ? new Date(vendor.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : 'July 2026'}</span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-gray-400" /> {vendor.location || 'Show'}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5 text-gray-400" /> {vendor.email || 'admin@codingest.net'}
                </span>
              </div>

              {/* Ikon Sosial Media */}
              <div className="flex items-center gap-2 pt-2 text-gray-500">
                <a href="#" className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center font-bold text-[11px]">f</a>
                <a href="#" className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center font-bold text-[11px]">𝕏</a>
                <a href="#" className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center font-bold text-[11px]">📷</a>
                <a href="#" className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center font-bold text-[11px]">🎵</a>
                <a href="#" className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center font-bold text-[11px]">📞</a>
                <a href="#" className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center font-bold text-[11px]">▶</a>
                <a href="#" className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center font-bold text-[11px]">💬</a>
                <a href="#" className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center font-bold text-[11px]">🎮</a>
                <a href="#" className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center font-bold text-[11px]">🌐</a>
                <a href="#" className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center font-bold text-[11px]">📶</a>
              </div>

            </div>
          </div>
        </div>
      </div>

      {/* 3. Navigasi Tab Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 border-b border-gray-200 mt-6">
        <div className="flex space-x-8 font-bold text-gray-500 overflow-x-auto">
          <button 
            onClick={() => setActiveTab('products')} 
            className={`pb-4 cursor-pointer whitespace-nowrap transition-colors ${activeTab === 'products' ? 'text-gray-900 border-b-2 border-gray-900' : 'hover:text-gray-900'}`}
          >
            Products ({products.length})
          </button>
          <button 
            onClick={() => setActiveTab('followers')} 
            className={`pb-4 cursor-pointer whitespace-nowrap transition-colors ${activeTab === 'followers' ? 'text-gray-900 border-b-2 border-gray-900' : 'hover:text-gray-900'}`}
          >
            Followers (0)
          </button>
          <button 
            onClick={() => setActiveTab('following')} 
            className={`pb-4 cursor-pointer whitespace-nowrap transition-colors ${activeTab === 'following' ? 'text-gray-900 border-b-2 border-gray-900' : 'hover:text-gray-900'}`}
          >
            Following (0)
          </button>
          <button 
            onClick={() => setActiveTab('reviews')} 
            className={`pb-4 cursor-pointer whitespace-nowrap transition-colors ${activeTab === 'reviews' ? 'text-gray-900 border-b-2 border-gray-900' : 'hover:text-gray-900'}`}
          >
            Reviews (2)
          </button>
          <button 
            onClick={() => setActiveTab('my_reviews')} 
            className={`pb-4 cursor-pointer whitespace-nowrap transition-colors ${activeTab === 'my_reviews' ? 'text-gray-900 border-b-2 border-gray-900' : 'hover:text-gray-900'}`}
          >
            My Reviews (4)
          </button>
          <button 
            onClick={() => setActiveTab('policies')} 
            className={`pb-4 cursor-pointer whitespace-nowrap transition-colors ${activeTab === 'policies' ? 'text-gray-900 border-b-2 border-gray-900' : 'hover:text-gray-900'}`}
          >
            Shop Policies
          </button>
        </div>
      </div>

      {/* 4. Konten Utama: Sidebar Filter & Grid Produk */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 mt-8">
        {activeTab === 'products' ? (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            
            {/* Sidebar Kiri (Kategori & Filter) */}
            <div className="lg:col-span-1 space-y-6">
              {/* Kategori */}
              <div className="space-y-3">
                <h3 className="font-bold text-gray-900 text-sm">Category</h3>
                <ul className="space-y-2 text-gray-600 font-medium">
                  {categories.map((cat) => (
                    <li key={cat}>
                      <button 
                        onClick={() => setSelectedCategory(cat)}
                        className={`w-full text-left py-1 capitalize transition-colors ${selectedCategory === cat ? 'text-teal-600 font-bold' : 'hover:text-gray-900'}`}
                      >
                        {cat === 'all' ? 'All Categories' : cat}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Price Filter */}
              <div className="space-y-3 pt-4 border-t border-gray-200">
                <h3 className="font-bold text-gray-900 text-sm">Price</h3>
                <div className="flex items-center gap-2">
                  <input 
                    type="number" 
                    placeholder="Min" 
                    value={minPrice} 
                    onChange={(e) => setMinPrice(e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded-lg text-xs outline-none focus:border-teal-500"
                  />
                  <span className="text-gray-400">-</span>
                  <input 
                    type="number" 
                    placeholder="Max" 
                    value={maxPrice} 
                    onChange={(e) => setMaxPrice(e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded-lg text-xs outline-none focus:border-teal-500"
                  />
                </div>
              </div>

              {/* Filter by keyword */}
              <div className="space-y-3 pt-4 border-t border-gray-200">
                <h3 className="font-bold text-gray-900 text-sm">Filter by keyword</h3>
                <input 
                  type="text" 
                  placeholder="Keyword" 
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  className="w-full p-2.5 border border-gray-300 rounded-lg text-xs outline-none focus:border-teal-500"
                />
                <button 
                  onClick={() => {}} 
                  className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-2 rounded-lg transition-colors flex items-center justify-center gap-1.5"
                >
                  <Search className="w-3.5 h-3.5" /> Filter
                </button>
              </div>
            </div>

            {/* Grid Produk Kanan */}
            <div className="lg:col-span-3 space-y-4">
              {/* Sorting Bar */}
              <div className="flex justify-between items-center bg-gray-50/50 p-3 rounded-xl border border-gray-200">
                <span className="text-gray-500 font-medium">Showing {filteredProducts.length} products</span>
                <div className="flex items-center gap-2">
                  <ArrowDownUp className="w-3.5 h-3.5 text-gray-400" />
                  <select 
                    value={sortBy} 
                    onChange={(e) => setSortBy(e.target.value)}
                    className="bg-transparent font-bold text-gray-800 outline-none cursor-pointer"
                  >
                    <option value="most_recent">Most Recent</option>
                    <option value="lowest_price">Lowest Price</option>
                    <option value="highest_price">Highest Price</option>
                  </select>
                </div>
              </div>

              {/* Products Grid */}
              {filteredProducts.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {filteredProducts.map((p) => (
                    <ProductCard 
                      key={p.id}
                      id={p.id}
                      title={p.title}
                      price={p.price}
                      imageUrl={p.image_url}
                      brandName={storeName}
                      vendorId={p.vendor_id}
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-24 bg-gray-50 border border-dashed border-gray-200 rounded-2xl text-gray-400 italic space-y-2">
                  <ShoppingBag className="w-10 h-10 mx-auto text-gray-300" />
                  <p>Tidak ada produk yang ditemukan dengan filter tersebut.</p>
                </div>
              )}
            </div>

          </div>
        ) : (
          <div className="text-center py-24 bg-gray-50 border border-dashed border-gray-200 rounded-2xl text-gray-400 italic">
            Konten untuk tab <span className="capitalize font-bold">{activeTab.replace('_', ' ')}</span> belum tersedia.
          </div>
        )}
      </div>

    </div>
  );
}