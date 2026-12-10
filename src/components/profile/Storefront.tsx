// src/components/profile/Storefront.tsx
'use client';

import { useState } from 'react';
import { 
  Search, Phone, Mail, CheckCircle, Star, ShoppingCart, Award, Ticket, CheckCircle2, MessageSquare, AlertTriangle, FileText
} from 'lucide-react';
import ProductCard from '@/components/product/ProductCard';
import TierBadgeBanner from '@/components/ui/Badge';
import { claimCoupon } from '@/actions/coupon-actions';

interface StorefrontProps {
  profile: any;
  products: any[];
  categories: any[];
  coupons?: any[];
  reviews?: any[];
  avgRating?: number;
}

export default function Storefront({ profile, products, categories, coupons = [], reviews = [], avgRating = 0 }: StorefrontProps) {
  const [activeTab, setActiveTab] = useState('Products');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [priceMin, setPriceMin] = useState('');
  const [priceMax, setPriceMax] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [claimingId, setClaimingId] = useState<string | null>(null);

  const tabs = ['Products', 'Coupons', 'Followers', 'Following', 'Reviews', 'My Reviews', 'Shop Policies'];

  const handleClaim = async (couponId: string) => {
    setClaimingId(couponId);
    try {
      const res = await claimCoupon(couponId);
      alert(res.message);
    } catch (err: any) {
      alert(`Gagal mengklaim kupon: ${err.message}`);
    } finally {
      setClaimingId(null);
    }
  };

  const filteredProducts = products.filter((p) => {
    const matchesKeyword = p.title.toLowerCase().includes(searchKeyword.toLowerCase());
    const matchesCategory = selectedCategory ? p.category_id === selectedCategory : true;
    const matchesPrice = 
      (priceMin ? p.price >= parseFloat(priceMin) : true) && 
      (priceMax ? p.price <= parseFloat(priceMax) : true);
    
    return matchesKeyword && matchesCategory && matchesPrice;
  });

  const badgeName = profile?.loyalty_badge || (profile?.role === 'vendor' ? 'Certified Vendor' : 'Just Member');

  return (
    <div className="bg-gray-50 min-h-screen pb-16 text-xs text-gray-800">
      
      {/* Peringatan Banner Jika Toko Sedang Libur (Vacation Mode) */}
      {profile?.vacation_enabled && (
        <div className="bg-amber-500 text-white p-3 text-center font-bold text-xs flex items-center justify-center gap-2 shadow-inner">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{profile?.vacation_message || 'Toko ini sedang dalam Mode Liburan. Pesanan mungkin akan diproses lebih lambat.'}</span>
        </div>
      )}

      {/* 1. Header Banner & Profile Info */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto">
          <div className="h-48 md:h-72 w-full relative bg-gray-200 overflow-hidden">
            <img 
              src={profile?.banner_url && profile.banner_url.trim() !== '' ? profile.banner_url : 'https://images.unsplash.com/photo-1497366216548-37526070297c'} 
              alt="Store Banner" 
              className="w-full h-full object-cover"
            />
          </div>

          <div className="px-4 sm:px-6 lg:px-8 pb-6 flex flex-col md:flex-row md:items-start md:space-x-6">
            <div className="relative -mt-16 md:-mt-20 z-10 flex-shrink-0">
              <img 
                src={profile?.avatar_url || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30'} 
                alt={profile?.store_name || 'Vendor'} 
                className="w-32 h-32 md:w-40 md:h-40 rounded-lg object-cover border-4 border-white shadow-md bg-white"
              />
            </div>

            <div className="mt-4 md:mt-3 flex-1 space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl md:text-2xl font-black text-gray-900">
                  {profile?.store_name || profile?.full_name || 'Vendor Name'}
                </h1>
                {profile?.is_verified && <CheckCircle className="w-5 h-5 text-blue-500 fill-blue-500/20" />}
                
                {profile?.role === 'vendor' && (
                  <span className="bg-rose-100 text-rose-700 text-[10px] px-2.5 py-0.5 rounded-full font-bold">Official Vendor</span>
                )}
                {profile?.role === 'seller' && (
                  <span className="bg-teal-100 text-teal-700 text-[10px] px-2.5 py-0.5 rounded-full font-bold">Seller</span>
                )}

                <div className="ml-auto sm:ml-2">
                  <TierBadgeBanner badgeName={badgeName} size="sm" />
                </div>
              </div>
              
              <div className="flex items-center space-x-2 text-[11px] font-semibold text-gray-600">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                <span>Last seen: Just Now • Role: <span className="capitalize font-bold">{profile?.role || 'member'}</span></span>
              </div>

              <div className="flex items-center space-x-4 text-xs font-medium text-gray-600">
                <div className="flex items-center space-x-1">
                  <div className="flex text-amber-400">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star 
                        key={star} 
                        className={`w-4 h-4 ${star <= Math.round(avgRating) ? 'fill-amber-400 text-amber-400' : 'text-gray-300'}`} 
                      />
                    ))}
                  </div>
                  <span className="text-gray-700 font-bold ml-1">{avgRating.toFixed(1)}</span>
                  <span className="text-gray-400">({reviews.length} reviews)</span>
                </div>
                <div className="flex items-center space-x-1">
                  <ShoppingCart className="w-4 h-4" />
                  <span>{products.length} Products</span>
                </div>
              </div>

              {/* Deskripsi Toko yang diselaraskan */}
              <p className="text-xs text-gray-600 max-w-3xl leading-relaxed">
                {profile?.shop_description || profile?.description || profile?.pickup_address || 'We offer a wide variety of products ranging from everyday essentials to specialty items.'}
              </p>

              <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-gray-600 pt-1">
                <span>
                  Member since {profile?.created_at ? new Date(profile.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : 'July 2026'}
                </span>
                
                {/* Tombol WhatsApp Publik jika diizinkan */}
                {profile?.show_whatsapp && profile?.whatsapp_number && (
                  <a 
                    href={`https://wa.me/${profile.whatsapp_number.replace(/[^0-9]/g, '')}`} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center space-x-1 text-emerald-600 hover:text-emerald-700 font-bold transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5" /> <span>WhatsApp: {profile.whatsapp_number}</span>
                  </a>
                )}

                {profile?.email && (
                  <a href={`mailto:${profile.email}`} className="flex items-center space-x-1 hover:text-teal-600 transition-colors">
                    <Mail className="w-3.5 h-3.5" /> <span>{profile.email}</span>
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Tabs Menu */}
          <div className="px-4 sm:px-6 lg:px-8 border-t border-gray-100 overflow-x-auto flex space-x-8 text-xs font-bold text-gray-500">
            {tabs.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`py-4 whitespace-nowrap transition-colors border-b-2 cursor-pointer ${
                  activeTab === tab ? 'border-gray-900 text-gray-900' : 'border-transparent hover:text-gray-900'
                }`}
              >
                {tab} {tab === 'Products' && `(${products.length})`} {tab === 'Coupons' && `(${coupons.length})`} {tab === 'Reviews' && `(${reviews.length})`}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 2. Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        
        {/* Tab Products */}
        {activeTab === 'Products' && (
          <div className="flex flex-col md:flex-row gap-8">
            <div className="w-full md:w-64 flex-shrink-0 space-y-8 bg-white p-5 rounded-2xl border border-gray-200 shadow-sm self-start">
              <div>
                <h4 className="text-xs font-bold text-gray-900 mb-3 uppercase tracking-wider">Category</h4>
                <div className="space-y-2 max-h-64 overflow-y-auto pr-2 text-xs text-gray-600 font-medium">
                  <button 
                    onClick={() => setSelectedCategory(null)}
                    className={`block w-full text-left hover:text-teal-600 transition-colors ${!selectedCategory ? 'text-teal-600 font-bold' : ''}`}
                  >
                    All Categories
                  </button>
                  {categories.map((cat) => (
                    <button 
                      key={cat.id}
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`block w-full text-left hover:text-teal-600 transition-colors ${selectedCategory === cat.id ? 'text-teal-600 font-bold' : ''}`}
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold text-gray-900 mb-3 uppercase tracking-wider">Price Range</h4>
                <div className="flex items-center space-x-2">
                  <input 
                    type="number" 
                    placeholder="Min" 
                    value={priceMin}
                    onChange={(e) => setPriceMin(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-gray-300 rounded-lg focus:outline-none focus:border-teal-500 text-gray-900"
                  />
                  <span className="text-gray-400">-</span>
                  <input 
                    type="number" 
                    placeholder="Max" 
                    value={priceMax}
                    onChange={(e) => setPriceMax(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-gray-300 rounded-lg focus:outline-none focus:border-teal-500 text-gray-900"
                  />
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold text-gray-900 mb-3 uppercase tracking-wider">Filter by keyword</h4>
                <div className="space-y-2">
                  <input 
                    type="text" 
                    placeholder="Keyword" 
                    value={searchKeyword}
                    onChange={(e) => setSearchKeyword(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-gray-300 rounded-lg focus:outline-none focus:border-teal-500 text-gray-900"
                  />
                </div>
              </div>
            </div>

            <div className="flex-1">
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {filteredProducts.length > 0 ? (
                  filteredProducts.map((product) => (
                    <div key={product.id} className="relative">
                      {product.listing_type === 'Featured' && (
                        <span className="absolute top-2 left-2 z-10 bg-green-500 text-white text-[9px] font-bold px-2 py-0.5 rounded uppercase tracking-wider">
                          Featured
                        </span>
                      )}
                      <ProductCard 
                        id={product.id}
                        title={product.title}
                        price={product.price}
                        imageUrl={product.image_url || product.images?.[0]}
                        brandName={profile?.store_name || profile?.full_name || 'Vendor'}
                        userId={profile?.id || ''}
                      />
                    </div>
                  ))
                ) : (
                  <div className="col-span-full py-20 bg-white rounded-2xl border border-gray-200 text-center text-gray-400 italic text-xs">
                    No products found matching your criteria.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Tab Coupons */}
        {activeTab === 'Coupons' && (
          <div className="space-y-4">
            {coupons.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {coupons.map((coupon: any) => {
                  const couponCode = coupon.coupon_code || coupon.code || '';
                  const discountVal = coupon.discount_rate ?? coupon.discount_value ?? 0;
                  const minSpendVal = coupon.minimum_order ?? coupon.min_spend ?? 0;

                  return (
                    <div key={coupon.id} className="bg-gradient-to-br from-teal-500 to-[#00B4D8] text-white rounded-2xl p-5 shadow-md relative overflow-hidden flex flex-col justify-between space-y-4">
                      <div className="absolute -right-6 -bottom-6 opacity-10">
                        <Ticket className="w-32 h-32" />
                      </div>
                      <div className="space-y-1 relative z-10">
                        <div className="flex items-center justify-between">
                          <span className="bg-white/20 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider">
                            {discountVal}% OFF
                          </span>
                          <span className="text-[10px] opacity-80">Min. Belanja: ${Number(minSpendVal).toFixed(2)}</span>
                        </div>
                        <h3 className="text-base font-black tracking-wide pt-1">{coupon.title || `Diskon Spesial ${discountVal}%`}</h3>
                        <p className="text-[11px] opacity-90">{coupon.description || 'Klaim kupon ini dan gunakan langsung saat checkout.'}</p>
                      </div>

                      <div className="pt-2 border-t border-white/20 flex items-center justify-between relative z-10">
                        <div className="bg-white/10 px-3 py-1.5 rounded-xl font-mono font-bold tracking-widest text-xs">
                          {couponCode}
                        </div>
                        <button 
                          onClick={() => handleClaim(coupon.id)}
                          disabled={claimingId === coupon.id}
                          className="bg-white text-teal-700 hover:bg-teal-50 font-bold px-4 py-2 rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs text-xs disabled:opacity-50"
                        >
                          <CheckCircle2 className="w-4 h-4 text-teal-600" />
                          <span>{claimingId === coupon.id ? 'Mengklaim...' : 'Klaim Kupon'}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="py-20 bg-white rounded-2xl border border-gray-200 text-center text-gray-400 italic text-xs">
                Belum ada kupon atau diskon aktif dari vendor ini.
              </div>
            )}
          </div>
        )}

        {/* Tab Reviews */}
        {activeTab === 'Reviews' && (
          <div className="space-y-4">
            {reviews.length > 0 ? (
              <div className="space-y-3">
                {reviews.map((rev: any) => (
                  <div key={rev.id} className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-1 text-amber-400">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star 
                            key={s} 
                            className={`w-3.5 h-3.5 ${s <= rev.rating ? 'fill-amber-400 text-amber-400' : 'text-gray-300'}`} 
                          />
                        ))}
                      </div>
                      <span className="text-gray-400 text-[11px]">{new Date(rev.created_at).toLocaleDateString()}</span>
                    </div>
                    {rev.products?.title && (
                      <p className="text-[11px] font-bold text-teal-600">Produk: {rev.products.title}</p>
                    )}
                    <p className="text-gray-700 text-xs leading-relaxed">{rev.comment}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-20 bg-white rounded-2xl border border-gray-200 text-center text-gray-400 italic text-xs">
                Belum ada ulasan untuk produk-produk di toko ini.
              </div>
            )}
          </div>
        )}

        {/* Tab Shop Policies */}
        {activeTab === 'Shop Policies' && (
          <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs">
            {profile?.policies_enabled && profile?.policies_content ? (
              <div className="space-y-4">
                <div className="flex items-center space-x-2 border-b border-gray-100 pb-3">
                  <FileText className="w-4 h-4 text-teal-600" />
                  <h2 className="text-sm font-bold text-gray-900">Shop Policies</h2>
                </div>
                <div className="text-xs text-gray-700 whitespace-pre-line leading-relaxed font-sans">
                  {profile.policies_content}
                </div>
              </div>
            ) : (
              <div className="py-20 text-center text-gray-400 italic text-xs">
                Kebijakan toko belum tersedia atau dinonaktifkan oleh vendor ini.
              </div>
            )}
          </div>
        )}
        
        {activeTab !== 'Products' && activeTab !== 'Coupons' && activeTab !== 'Reviews' && activeTab !== 'Shop Policies' && (
          <div className="py-20 bg-white rounded-2xl border border-gray-200 text-center text-gray-400 font-medium text-xs">
            This tab is currently empty.
          </div>
        )}
      </div>
    </div>
  );
}