// src/components/product/ProductTabs.tsx
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Store, ShieldCheck, ExternalLink, Award, MessageCircle, Star, CheckCircle } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import TierBadgeBanner from '@/components/ui/Badge';
import ProductCard from '@/components/product/ProductCard';

interface ProductTabsProps {
  product: any;
  vendorName: string;
  vendorId?: string;
  comments: any[];
  reviews?: any[];
  handleAddComment: (formData: FormData) => void;
}

export default function ProductTabs({ product, vendorName: initialVendorName, vendorId: initialVendorId, comments, reviews = [], handleAddComment }: ProductTabsProps) {
  const [activeTab, setActiveTab] = useState<'description' | 'additional' | 'shipping' | 'reviews' | 'comments'>('description');
  const [ratingFilter, setRatingFilter] = useState<string | number>('all');
  
  const [vendorData, setVendorData] = useState<{ 
    id: string; 
    name: string; 
    avatar?: string; 
    about?: string; 
    loyalty_badge?: string; 
    role?: string;
    rating?: number;
    total_sales?: number;
    created_at?: string;
    products_count?: number;
    followers_count?: number;
    response_rate?: number;
    last_seen?: string;
  } | null>(null);
  
  const [vendorProducts, setVendorProducts] = useState<any[]>([]);
  const [userInfoMap, setUserInfoMap] = useState<{ [key: string]: { badge: string; role: string; avatar?: string; name?: string } }>({});
  const supabase = createClient();

  useEffect(() => {
    async function fetchVendorAndUsersInfo() {
      const targetVendorId = initialVendorId || product?.vendor_id || product?.user_id || product?.seller_id;
      
      if (targetVendorId) {
        // 1. Ambil data profil vendor termasuk followers_count dinamis dari tabel profiles
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', targetVendorId)
          .single();

        // 2. Ambil produk lain dari vendor yang sama (maksimal 4 produk)
        const { data: prodData } = await supabase
          .from('products')
          .select('*')
          .or(`user_id.eq.${targetVendorId},vendor_id.eq.${targetVendorId},seller_id.eq.${targetVendorId}`)
          .neq('id', product.id)
          .limit(4);

        if (prodData) setVendorProducts(prodData);

        // 3. Hitung total produk aktif secara real-time
        const { count: prodCount } = await supabase
          .from('products')
          .select('*', { count: 'exact', head: true })
          .or(`user_id.eq.${targetVendorId},vendor_id.eq.${targetVendorId},seller_id.eq.${targetVendorId}`);

        if (profile) {
          setVendorData({
            id: profile.id,
            name: profile.store_name || profile.full_name || profile.username || profile.email || initialVendorName,
            avatar: profile.avatar_url,
            about: profile.about || profile.description,
            loyalty_badge: profile.loyalty_badge || (profile.role === 'vendor' ? 'Certified Vendor / Official Vendor' : 'Active Merchant'),
            role: profile.role,
            rating: profile.rating || 5.0,
            total_sales: profile.total_sales || 0,
            created_at: profile.created_at,
            products_count: prodCount || 0,
            followers_count: profile.followers_count || 0, // Diambil dinamis dari kolom profiles.followers_count
            response_rate: profile.response_rate || 94,
            last_seen: profile.last_seen || profile.updated_at || profile.created_at
          });
        }
      }

      // 4. Ambil data user pemberi review & komentar
      const userIdsToFetch = new Set<string>();
      reviews.forEach(r => { if (r.user_id || r.buyer_id) userIdsToFetch.add(r.user_id || r.buyer_id); });
      comments.forEach(c => { if (c.user_id) userIdsToFetch.add(c.user_id); });

      if (userIdsToFetch.size > 0) {
        const { data: userProfiles } = await supabase
          .from('profiles')
          .select('id, loyalty_badge, role, avatar_url, full_name, username')
          .in('id', Array.from(userIdsToFetch));

        if (userProfiles) {
          const infoMap: { [key: string]: { badge: string; role: string; avatar?: string; name?: string } } = {};
          userProfiles.forEach(up => {
            infoMap[up.id] = {
              badge: up.loyalty_badge || 'Just Member',
              role: up.role || 'member',
              avatar: up.avatar_url,
              name: up.full_name || up.username
            };
          });
          setUserInfoMap(infoMap);
        }
      }
    }

    fetchVendorAndUsersInfo();
  }, [product, initialVendorId, initialVendorName, reviews, comments, supabase]);

  const isOnline = vendorData?.last_seen 
    ? (new Date().getTime() - new Date(vendorData.last_seen).getTime() < 5 * 60 * 1000) 
    : true;

  const averageRating = reviews.length > 0 
    ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1) 
    : (vendorData?.rating ? Number(vendorData.rating).toFixed(1) : '4.8');

  const displayVendorName = vendorData?.name || initialVendorName || 'Admin Store';
  const displayVendorId = vendorData?.id || initialVendorId || product?.vendor_id;

  const filteredReviews = reviews.filter(rev => {
    if (ratingFilter === 'all') return true;
    if (ratingFilter === 'comment') return rev.comment && rev.comment.trim().length > 0;
    if (ratingFilter === 'media') return rev.image_url && rev.image_url.trim().length > 0;
    return rev.rating === Number(ratingFilter);
  });

  return (
    <div className="space-y-6">
      
      {/* 1. KARTU PROFIL LENGKAP VENDOR / SELLER */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs text-xs text-gray-800">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          
          <div className="flex items-center space-x-4">
            <div className="relative">
              {vendorData?.avatar ? (
                <img src={vendorData.avatar} alt={displayVendorName} className="w-16 h-16 rounded-full object-cover border-2 border-teal-500 shadow-sm" />
              ) : (
                <div className="w-16 h-16 rounded-full bg-teal-100 text-teal-700 flex items-center justify-center font-bold shadow-sm">
                  <Store className="w-8 h-8" />
                </div>
              )}
              <span className={`absolute bottom-0 right-0 w-3.5 h-3.5 border-2 border-white rounded-full ${isOnline ? 'bg-emerald-500 animate-pulse' : 'bg-gray-400'}`}></span>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                <h3 className="font-black text-gray-900 text-sm sm:text-base">{displayVendorName}</h3>
                <TierBadgeBanner badgeName={vendorData?.loyalty_badge || 'Active Merchant'} size="sm" />
              </div>

              <div className="text-[11px] text-gray-500 flex items-center gap-2">
                <span className={`font-bold flex items-center gap-1 ${isOnline ? 'text-emerald-600' : 'text-gray-400'}`}>
                  ● {isOnline ? 'Online' : 'Offline'}
                </span>
                <span>•</span>
                <span>Terakhir aktif: Baru saja</span>
              </div>

              <div className="flex items-center gap-2 pt-1">
                {displayVendorId ? (
                  <Link 
                    href={`/messages?receiver=${displayVendorId}`}
                    className="px-4 py-1.5 bg-[#00B4D8] hover:bg-[#0096B4] text-white font-bold rounded-xl transition-colors inline-flex items-center gap-1.5 shadow-2xs cursor-pointer"
                  >
                    <MessageCircle className="w-3.5 h-3.5" /> Chat Sekarang
                  </Link>
                ) : (
                  <button disabled className="px-4 py-1.5 bg-gray-300 text-white font-bold rounded-xl inline-flex items-center gap-1.5 cursor-not-allowed">
                    <MessageCircle className="w-3.5 h-3.5" /> Chat Sekarang
                  </button>
                )}

                {displayVendorId && (
                  <Link href={`/profile/${displayVendorId}`} className="px-4 py-1.5 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 font-bold rounded-xl transition-colors inline-flex items-center gap-1.5 cursor-pointer">
                    <Store className="w-3.5 h-3.5 text-teal-600" /> Kunjungi Toko
                  </Link>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-3 gap-x-8 gap-y-3 border-t lg:border-t-0 lg:border-l border-gray-100 pt-4 lg:pt-0 lg:pl-8 text-gray-600 w-full lg:w-auto">
            <div>
              <span className="block text-gray-400">Penilaian</span>
              <span className="font-bold text-teal-600 text-sm">{averageRating}</span>
            </div>
            <div>
              <span className="block text-gray-400">Produk</span>
              <span className="font-bold text-gray-900 text-sm">{vendorData?.products_count || 0}</span>
            </div>
            <div>
              <span className="block text-gray-400">Pengikut</span>
              <span className="font-bold text-gray-900 text-sm">{vendorData?.followers_count || 0}</span>
            </div>
            <div>
              <span className="block text-gray-400">Persentase Chat</span>
              <span className="font-bold text-teal-600 text-sm">{vendorData?.response_rate || 94}%</span>
            </div>
            <div>
              <span className="block text-gray-400">Waktu Balas Chat</span>
              <span className="font-bold text-gray-900 text-sm">&lt; 1 jam</span>
            </div>
            <div>
              <span className="block text-gray-400">Bergabung</span>
              <span className="font-bold text-gray-900 text-sm">
                {vendorData?.created_at ? new Date(vendorData.created_at).toLocaleDateString('id-ID', { month: 'short', year: 'numeric' }) : 'Baru saja'}
              </span>
            </div>
          </div>

        </div>
      </div>

      {/* 2. MAIN TABS CONTAINER */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-2xs text-xs text-gray-800">
        
        {/* Navigasi Tab */}
        <div className="border-b border-gray-200 px-6 flex space-x-8 text-xs sm:text-sm font-bold text-gray-500 overflow-x-auto">
          <button onClick={() => setActiveTab('description')} className={`py-4 cursor-pointer whitespace-nowrap transition-colors ${activeTab === 'description' ? 'text-gray-900 border-b-2 border-gray-900' : 'hover:text-gray-900'}`}>Description</button>
          <button onClick={() => setActiveTab('additional')} className={`py-4 cursor-pointer whitespace-nowrap transition-colors ${activeTab === 'additional' ? 'text-gray-900 border-b-2 border-gray-900' : 'hover:text-gray-900'}`}>Additional Information & Vendor</button>
          <button onClick={() => setActiveTab('shipping')} className={`py-4 cursor-pointer whitespace-nowrap transition-colors ${activeTab === 'shipping' ? 'text-gray-900 border-b-2 border-gray-900' : 'hover:text-gray-900'}`}>Shipping & Location</button>
          <button onClick={() => setActiveTab('reviews')} className={`py-4 cursor-pointer whitespace-nowrap transition-colors ${activeTab === 'reviews' ? 'text-gray-900 border-b-2 border-gray-900' : 'hover:text-gray-900'}`}>Reviews ({reviews.length})</button>
          <button onClick={() => setActiveTab('comments')} className={`py-4 cursor-pointer whitespace-nowrap transition-colors ${activeTab === 'comments' ? 'text-gray-900 border-b-2 border-gray-900' : 'hover:text-gray-900'}`}>Comments ({comments.length})</button>
        </div>

        {/* Konten Tab */}
        <div className="p-6 text-sm text-gray-600 leading-relaxed min-h-[200px]">
          
          {activeTab === 'description' && (
            <div className="space-y-4 text-xs">
              <h3 className="font-bold text-gray-900 text-sm">Product Description</h3>
              <p className="leading-relaxed">{product.description || 'Tidak ada deskripsi rinci untuk produk ini.'}</p>
            </div>
          )}

          {/* ADDITIONAL INFO & PRODUK LAIN DARI VENDOR */}
          {activeTab === 'additional' && (
            <div className="space-y-6 text-xs">
              <h3 className="font-bold text-gray-900 text-sm">Additional Information</h3>
              <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 space-y-3 max-w-md">
                <div className="flex justify-between py-2 border-b border-gray-200">
                  <span className="text-gray-500 font-medium">Stock Status</span>
                  <span className="font-bold text-teal-600">{product.stock > 0 ? 'Available (In Stock)' : 'Out of Stock'}</span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-gray-500 font-medium">SKU / ID</span>
                  <span className="font-bold text-gray-800">{product.sku || `MOD-${product.id?.slice(0, 6)}`}</span>
                </div>
              </div>

              {vendorProducts.length > 0 && (
                <div className="pt-6 border-t border-gray-200 space-y-4">
                  <h4 className="font-bold text-gray-900 text-sm">Lebih Banyak Produk dari {displayVendorName}</h4>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {vendorProducts.map((p) => (
                      <ProductCard 
                        key={p.id}
                        id={p.id}
                        title={p.title}
                        price={p.price}
                        imageUrl={p.image_url || p.images?.[0]}
                        brandName={displayVendorName}
                        userId={displayVendorId || ''}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* SHIPPING & GOOGLE MAPS */}
          {activeTab === 'shipping' && (
            <div className="space-y-4 text-xs">
              <h3 className="font-bold text-gray-900 text-sm">Shipping & Location</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-3 bg-gray-50 rounded-xl border border-gray-200">
                  <span className="text-gray-400 block mb-1">Shipping Duration</span>
                  <span className="font-bold text-gray-800">Ready to ship in 2-3 Business Days</span>
                </div>
                <div className="p-3 bg-gray-50 rounded-xl border border-gray-200">
                  <span className="text-gray-400 block mb-1">Product Location</span>
                  <span className="font-bold text-gray-800">{product.location || 'Indonesia'}</span>
                </div>
              </div>
              
              <div className="w-full h-72 bg-gray-200 rounded-2xl overflow-hidden border border-gray-200 mt-4 shadow-sm">
                <iframe 
                  title="Product Location Map"
                  width="100%" 
                  height="100%" 
                  frameBorder="0" 
                  scrolling="no" 
                  src={`https://maps.google.com/maps?q=${encodeURIComponent(product.location || 'Indonesia')}&t=&z=10&ie=UTF8&iwloc=&output=embed`}
                ></iframe>
              </div>
            </div>
          )}

          {/* TAB REVIEWS DENGAN FILTER CHIPS */}
          {activeTab === 'reviews' && (
            <div className="space-y-6 text-xs">
              
              <div className="bg-gradient-to-br from-gray-50 to-teal-50/20 p-6 rounded-2xl border border-gray-200 space-y-4">
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
                  <div>
                    <div className="text-3xl sm:text-4xl font-black text-gray-900 flex items-baseline gap-1">
                      {averageRating} <span className="text-xs text-gray-400 font-normal">dari 5</span>
                    </div>
                    <div className="flex items-center gap-1 text-amber-400 mt-1">
                      {[...Array(5)].map((_, i) => (<span key={i} className="text-base">★</span>))}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 flex-1">
                    <button 
                      onClick={() => setRatingFilter('all')}
                      className={`px-3.5 py-2 rounded-xl border font-bold transition-all cursor-pointer ${ratingFilter === 'all' ? 'bg-teal-600 text-white border-teal-600 shadow-sm' : 'bg-white text-gray-700 border-gray-300 hover:border-teal-500'}`}
                    >
                      Semua ({reviews.length})
                    </button>
                    <button 
                      onClick={() => setRatingFilter(5)}
                      className={`px-3.5 py-2 rounded-xl border font-bold transition-all cursor-pointer ${ratingFilter === 5 ? 'bg-teal-600 text-white border-teal-600 shadow-sm' : 'bg-white text-gray-700 border-gray-300 hover:border-teal-500'}`}
                    >
                      5 Bintang ({reviews.filter(r => r.rating === 5).length})
                    </button>
                    <button 
                      onClick={() => setRatingFilter(4)}
                      className={`px-3.5 py-2 rounded-xl border font-bold transition-all cursor-pointer ${ratingFilter === 4 ? 'bg-teal-600 text-white border-teal-600 shadow-sm' : 'bg-white text-gray-700 border-gray-300 hover:border-teal-500'}`}
                    >
                      4 Bintang ({reviews.filter(r => r.rating === 4).length})
                    </button>
                    <button 
                      onClick={() => setRatingFilter('comment')}
                      className={`px-3.5 py-2 rounded-xl border font-bold transition-all cursor-pointer ${ratingFilter === 'comment' ? 'bg-teal-600 text-white border-teal-600 shadow-sm' : 'bg-white text-gray-700 border-gray-300 hover:border-teal-500'}`}
                    >
                      Dengan Komentar ({reviews.filter(r => r.comment && r.comment.trim().length > 0).length})
                    </button>
                    <button 
                      onClick={() => setRatingFilter('media')}
                      className={`px-3.5 py-2 rounded-xl border font-bold transition-all cursor-pointer ${ratingFilter === 'media' ? 'bg-teal-600 text-white border-teal-600 shadow-sm' : 'bg-white text-gray-700 border-gray-300 hover:border-teal-500'}`}
                    >
                      Dengan Media ({reviews.filter(r => r.image_url).length})
                    </button>
                  </div>
                </div>
              </div>

              {filteredReviews.length > 0 ? (
                <div className="space-y-4">
                  {filteredReviews.map((rev: any, index: number) => {
                    const reviewerId = rev.user_id || rev.buyer_id;
                    const reviewerInfo = reviewerId ? userInfoMap[reviewerId] : null;
                    
                    const memberName = reviewerInfo?.name || rev.user_name || 'Pembeli Terverifikasi';
                    const memberAvatar = reviewerInfo?.avatar;
                    const memberBadge = reviewerInfo?.badge || 'Just Member';

                    return (
                      <div key={index} className="p-5 bg-white rounded-2xl border border-gray-200 space-y-3 shadow-2xs">
                        <div className="flex items-center justify-between flex-wrap gap-2">
                          <div className="flex items-center space-x-3">
                            {memberAvatar ? (
                              <img src={memberAvatar} alt={memberName} className="w-10 h-10 rounded-full object-cover border border-gray-200 shrink-0" />
                            ) : (
                              <div className="w-10 h-10 rounded-full bg-teal-100 text-teal-700 font-bold flex items-center justify-center text-xs shrink-0">
                                {memberName.charAt(0).toUpperCase()}
                              </div>
                            )}
                            <div>
                              <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                                <h4 className="font-bold text-xs text-gray-900">{memberName}</h4>
                                <TierBadgeBanner badgeName={memberBadge} size="sm" />
                              </div>
                              <div className="flex items-center gap-3 mt-1">
                                <div className="flex items-center text-xs gap-0.5">
                                  {[...Array(5)].map((_, i) => (
                                    <span key={i} className={i < rev.rating ? 'text-amber-400' : 'text-gray-200'}>★</span>
                                  ))}
                                </div>
                                {reviewerId && (
                                  <Link href={`/profile/${reviewerId}`} className="text-teal-600 hover:text-teal-700 font-bold underline text-[11px]">
                                    View Profile &rarr;
                                  </Link>
                                )}
                              </div>
                            </div>
                          </div>
                          <span className="text-[11px] text-gray-400 font-medium">{new Date(rev.created_at).toLocaleDateString()}</span>
                        </div>

                        <p className="text-xs text-gray-700 leading-relaxed">{rev.comment}</p>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-12 bg-gray-50 rounded-2xl border border-dashed border-gray-200 text-gray-400 text-xs italic">
                  Tidak ada ulasan yang sesuai dengan filter ini.
                </div>
              )}
            </div>
          )}

          {activeTab === 'comments' && (
            <div className="space-y-6 text-xs">
              <h3 className="font-bold text-gray-900 text-sm">Comments ({comments.length})</h3>
              <p className="text-xs text-gray-400 italic">Form komentar aktif.</p>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}