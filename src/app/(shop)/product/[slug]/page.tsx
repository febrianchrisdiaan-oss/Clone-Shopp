// src/app/(shop)/product/[slug]/page.tsx
'use client';

import { createClient } from '@/lib/supabase/client';
import { ShoppingCart, Heart, MessageCircle, HelpCircle, Minus, Plus, X, Check, Star, Zap, MapPin, ShieldCheck, Layers } from 'lucide-react';
import Link from 'next/link';
import ProductTabs from '@/components/product/ProductTabs';
import TierBadgeBanner from '@/components/ui/Badge';
import { useState, useEffect, use } from 'react';
import { addToCart } from '@/actions/cart';

// Buat instance supabase di luar komponen agar stabil
const supabase = createClient();

interface PageProps {
  params: Promise<{ slug?: string; id?: string }>;
}

export default function ProductDetailPage({ params }: PageProps) {
  const resolvedParams = use(params);
  // Ambil identifier baik dari slug maupun id secara fleksibel
  const identifier = resolvedParams.slug || resolvedParams.id;

  const [product, setProduct] = useState<any>(null);
  const [vendorName, setVendorName] = useState('Admin');
  const [vendorBadge, setVendorBadge] = useState('Active Merchant');
  const [comments, setComments] = useState<any[]>([]);
  const [userRole, setUserRole] = useState<string>('guest');
  const [loading, setLoading] = useState(true);

  // State Keranjang, Wishlist, & Pilihan Variasi/Ukuran
  const [quantity, setQuantity] = useState(1);
  const [selectedVariations, setSelectedVariations] = useState<{ [key: string]: string }>({});
  const [showCartModal, setShowCartModal] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState(false);

  useEffect(() => {
    async function fetchData() {
      if (!identifier) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);

        // 1. Ambil data user & role
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('role')
            .eq('id', user.id)
            .single();
          if (profile?.role) setUserRole(profile.role);
        }

        // 2. Coba cari produk berdasarkan slug terlebih dahulu
        let prodData = null;
        const { data: prodBySlug } = await supabase
          .from('products')
          .select('*')
          .ilike('slug', identifier.trim())
          .maybeSingle();

        prodData = prodBySlug;

        // 3. Jika tidak ketemu oleh slug, cek apakah identifier berupa UUID lalu cari berdasarkan id
        if (!prodData) {
          const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
          if (uuidRegex.test(identifier)) {
            const { data: prodById } = await supabase
              .from('products')
              .select('*')
              .eq('id', identifier)
              .maybeSingle();
            prodData = prodById;
          }
        }

        if (!prodData) {
          setLoading(false);
          return;
        }

        // Inisialisasi pilihan variasi awal secara otomatis dari database
        if (prodData.variations && typeof prodData.variations === 'object') {
          const initialSelections: { [key: string]: string } = {};
          Object.keys(prodData.variations).forEach(key => {
            const options = prodData.variations[key];
            if (Array.isArray(options) && options.length > 0) {
              initialSelections[key] = options[0];
            }
          });
          setSelectedVariations(initialSelections);
        }

        // 4. Ambil data ulasan (reviews) dan profil pengulas
        const { data: rawReviews } = await supabase
          .from('reviews')
          .select('*')
          .eq('product_id', prodData.id)
          .order('created_at', { ascending: false });

        let formattedReviews: any[] = [];
        if (rawReviews && rawReviews.length > 0) {
          const userIds = Array.from(new Set(rawReviews.map(r => r.user_id).filter(Boolean)));
          let profileMap = new Map();
          
          if (userIds.length > 0) {
            const { data: profilesData } = await supabase
              .from('profiles')
              .select('id, full_name, username')
              .in('id', userIds);
            profilesData?.forEach(p => profileMap.set(p.id, p));
          }

          formattedReviews = rawReviews.map(rev => {
            const prof = profileMap.get(rev.user_id) || {};
            return {
              ...rev,
              profiles: prof
            };
          });
        }

        setProduct({
          ...prodData,
          reviews: formattedReviews
        });

        // 5. Ambil data profil vendor
        const targetVendorId = prodData.vendor_id || prodData.user_id || prodData.seller_id;
        if (targetVendorId) {
          const { data: vendorProfile } = await supabase
            .from('profiles')
            .select('store_name, username, email, full_name, loyalty_badge, role')
            .eq('id', targetVendorId)
            .single();

          if (vendorProfile) {
            const vName = vendorProfile.store_name || vendorProfile.full_name || vendorProfile.username || vendorProfile.email || 'Admin';
            setVendorName(vName);
            setVendorBadge(vendorProfile.loyalty_badge || (vendorProfile.role === 'vendor' ? 'Certified Vendor / Official Vendor' : 'Active Merchant'));
          }
        }

        // 6. Cek status wishlist jika user login
        if (user) {
          const { data: wishData } = await supabase
            .from('wishlists')
            .select('id')
            .eq('user_id', user.id)
            .eq('product_id', prodData.id)
            .maybeSingle();

          if (wishData) {
            setIsWishlisted(true);
          }
        }

        // 7. Ambil komentar
        const { data: commData } = await supabase
          .from('product_comments')
          .select('*')
          .eq('product_id', prodData.id)
          .order('created_at', { ascending: false });
        setComments(commData || []);

      } catch (err) {
        console.error("Error fetching product detail:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [identifier]); // Dependensi stabil pada identifier

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-gray-400 text-xs">Loading product...</div>;
  }

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center space-y-3 bg-white">
        <h2 className="text-xl font-bold text-gray-800">Produk tidak ditemukan</h2>
        <Link href="/" className="text-teal-600 underline text-sm">Kembali ke Beranda</Link>
      </div>
    );
  }

  const isMember = userRole === 'member';
  const images = [product.image_url, product.image_url, product.image_url].filter(Boolean);
  
  const reviewsData = product.reviews || [];
  const totalReviews = reviewsData.length;
  const averageRating = totalReviews > 0 
    ? Math.round(reviewsData.reduce((acc: number, r: any) => acc + r.rating, 0) / totalReviews) 
    : 5;

  const validVendorId = product.vendor_id || product.user_id || product.seller_id;
  const isCodAllowed = product.allow_cod === true || product.is_cod === true;

  const handleSelectVariation = (attributeName: string, value: string) => {
    setSelectedVariations(prev => ({
      ...prev,
      [attributeName]: value
    }));
  };

  const handleAddToCart = async () => {
    if (!isMember) {
      alert("Anda harus login sebagai member untuk menambahkan ke keranjang.");
      return;
    }

    try {
      setIsAdding(true);
      const result = await addToCart(product.id, quantity);
      setIsAdding(false);

      if (result?.error) {
        alert(`Gagal: ${result.error}`);
        return;
      }

      setShowCartModal(true);
    } catch (err) {
      setIsAdding(false);
      console.error(err);
      alert("Terjadi kesalahan koneksi ke server.");
    }
  };

  const handleCheckoutNow = async () => {
    if (!isMember) {
      alert("Silakan login sebagai member untuk melakukan checkout.");
      return;
    }

    try {
      setIsAdding(true);
      const result = await addToCart(product.id, quantity);
      setIsAdding(false);

      if (result?.error) {
        alert(`Gagal: ${result.error}`);
        return;
      }

      window.location.href = '/checkout';
    } catch (err) {
      setIsAdding(false);
      console.error(err);
      alert("Terjadi kesalahan saat memproses pembelian.");
    }
  };

  const handleToggleWishlist = async () => {
    if (!isMember) {
      alert("Silakan login sebagai member untuk menggunakan fitur wishlist.");
      return;
    }

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    if (isWishlisted) {
      const { error } = await supabase
        .from('wishlists')
        .delete()
        .eq('user_id', user.id)
        .eq('product_id', product.id);

      if (!error) setIsWishlisted(false);
    } else {
      const { error } = await supabase
        .from('wishlists')
        .insert({ user_id: user.id, product_id: product.id });

      if (!error) setIsWishlisted(true);
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen pb-28 relative">
      
      {/* MODAL SUCCESS ADD TO CART */}
      {showCartModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs px-4">
          <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl border border-gray-100 overflow-hidden relative animate-in fade-in zoom-in-95 duration-150">
            <button 
              onClick={() => setShowCartModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-700 p-1.5 rounded-full hover:bg-gray-100 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="p-6 space-y-6">
              <div className="flex items-center space-x-2 text-emerald-600 font-bold text-sm">
                <Check className="w-5 h-5 bg-emerald-100 rounded-full p-0.5" />
                <span>Product successfully added to your cart!</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center border-b border-gray-100 pb-6">
                <div className="flex items-center space-x-4">
                  <div className="w-20 h-20 bg-gray-100 rounded-xl overflow-hidden border border-gray-200 shrink-0">
                    <img src={product.image_url} alt={product.title} className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-gray-900 line-clamp-2">{product.title}</h4>
                    {Object.keys(selectedVariations).length > 0 && (
                      <div className="text-[11px] text-teal-600 font-semibold mt-0.5">
                        {Object.entries(selectedVariations).map(([k, v]) => `${k}: ${v}`).join(' | ')}
                      </div>
                    )}
                    <span className="text-sm font-black text-gray-900 mt-1 block">${(Number(product.price) * quantity).toFixed(2)}</span>
                  </div>
                </div>

                <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 text-xs space-y-2">
                  <div className="flex justify-between text-gray-700">
                    <span>Quantity:</span>
                    <span className="font-bold">{quantity}</span>
                  </div>
                  <div className="flex justify-between text-gray-700">
                    <span>Subtotal:</span>
                    <span className="font-bold text-gray-900">${(Number(product.price) * quantity).toFixed(2)}</span>
                  </div>

                  <div className="pt-2 space-y-2">
                    <Link href="/cart" className="block w-full bg-teal-500 hover:bg-teal-600 text-white font-bold text-center py-2.5 rounded-lg transition-colors">
                      View Cart
                    </Link>
                    <Link href="/checkout" className="block w-full border border-gray-300 hover:bg-gray-100 text-gray-800 font-bold text-center py-2.5 rounded-lg transition-colors">
                      Checkout
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Breadcrumb */}
      <div className="bg-white border-b border-gray-200 py-2.5 px-4">
        <div className="max-w-7xl mx-auto text-xs text-gray-500 flex items-center space-x-1.5">
          <Link href="/" className="hover:text-teal-600">Home</Link>
          <span>/</span>
          <span className="text-gray-800 font-medium truncate">{product.title}</span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 mt-6">
        <div className="bg-white rounded-xl border border-gray-200 p-6 grid grid-cols-1 lg:grid-cols-12 gap-8 shadow-2xs">
          
          <div className="lg:col-span-7 flex flex-col sm:flex-row gap-4">
            <div className="flex sm:flex-col gap-2 overflow-x-auto sm:overflow-y-auto max-h-[450px]">
              {images.map((img, idx) => (
                <div key={idx} className="w-16 h-16 sm:w-20 sm:h-20 rounded-lg overflow-hidden border-2 border-teal-500 shrink-0 bg-gray-100 cursor-pointer">
                  <img src={img} alt={`Thumbnail ${idx}`} className="w-full h-full object-cover" />
                </div>
              ))}
            </div>

            <div className="flex-1 bg-gray-100 aspect-square rounded-xl overflow-hidden relative border border-gray-100">
              <img src={product.image_url} alt={product.title} className="w-full h-full object-cover" />
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col justify-between space-y-5">
            <div className="space-y-3.5">
              
              <div>
                <TierBadgeBanner badgeName={vendorBadge} size="sm" />
              </div>

              <h1 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight">{product.title}</h1>
              
              <div className="text-xs text-gray-600 flex items-center space-x-3 border-b border-gray-100 pb-3">
                <span>
                  Seller:{' '}
                  {validVendorId ? (
                    <Link href={`/profile/${validVendorId}`} className="text-teal-600 font-bold hover:underline">
                      {vendorName}
                    </Link>
                  ) : (
                    <strong className="text-gray-900">{vendorName}</strong>
                  )}
                </span>
                <span className="text-gray-300">|</span>
                
                <div className="flex items-center space-x-0.5">
                  {[...Array(5)].map((_, i) => (
                    <Star 
                      key={i} 
                      className={`w-3.5 h-3.5 ${i < averageRating ? 'text-amber-400 fill-amber-400' : 'text-gray-300'}`} 
                    />
                  ))}
                </div>
                
                <span className="text-gray-500">Reviews ({totalReviews})</span>
              </div>

              <div className="flex items-center space-x-3 bg-teal-50/50 p-3 rounded-xl border border-teal-100">
                <span className="text-2xl sm:text-3xl font-black text-gray-900">
                  ${Number(product.price || 0).toFixed(2)}
                </span>
              </div>

              {/* RENDER PILIHAN VARIASI & UKURAN DARI DATABASE */}
              {product.variations && typeof product.variations === 'object' && Object.keys(product.variations).length > 0 && (
                <div className="space-y-3 pt-2 pb-1 border-b border-gray-100">
                  {Object.entries(product.variations).map(([attributeName, options]: [string, any]) => (
                    <div key={attributeName} className="space-y-1.5">
                      <span className="text-xs font-bold text-gray-700 capitalize flex items-center gap-1.5">
                        <Layers className="w-3.5 h-3.5 text-teal-600" /> {attributeName}: <span className="text-teal-600 font-normal">{selectedVariations[attributeName]}</span>
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {Array.isArray(options) && options.map((opt: string) => {
                          const isSelected = selectedVariations[attributeName] === opt;
                          return (
                            <button
                              key={opt}
                              onClick={() => handleSelectVariation(attributeName, opt)}
                              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                                isSelected 
                                  ? 'bg-teal-600 text-white border-teal-600 shadow-sm' 
                                  : 'bg-white text-gray-700 border-gray-200 hover:border-teal-400'
                              }`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="space-y-2 pt-1 pb-1 text-xs text-gray-700 border-b border-gray-100">
                {product.location && (
                  <div className="flex items-center gap-2">
                    <span className="text-gray-400 w-24 shrink-0 font-medium">Location</span>
                    <span className="font-semibold text-gray-800 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-teal-600" /> {product.location}
                    </span>
                  </div>
                )}
                <div className="flex items-center gap-2 pb-2">
                  <span className="text-gray-400 w-24 shrink-0 font-medium">Payment</span>
                  <span className="font-semibold text-gray-800 flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-teal-600" /> 
                    {isCodAllowed ? 'Cash on Delivery (COD) Allowed' : 'Secure Online Payment (Escrow)'}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <a 
                  href={`https://wa.me/?text=Hello,%20I%20am%20interested%20in%20product%20${encodeURIComponent(product.title)}`} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold py-2 px-3 rounded-lg transition-colors flex items-center justify-center space-x-2"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>WhatsApp</span>
                </a>
                <button className="border border-gray-300 hover:bg-gray-50 text-gray-700 text-xs font-bold py-2 px-3 rounded-lg transition-colors flex items-center justify-center space-x-2 cursor-pointer">
                  <HelpCircle className="w-4 h-4 text-gray-500" />
                  <span>Ask Question</span>
                </button>
              </div>

              <div className="text-xs space-y-2.5 pt-2 text-gray-600">
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Status</span>
                  <span className="font-bold text-teal-600">{product.stock > 0 ? 'In Stock' : 'Out of Stock'}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">SKU</span>
                  <span className="font-semibold text-gray-800">{product.sku || `MOD-${product.id.slice(0, 6)}`}</span>
                </div>
              </div>

              {/* TOMBOL AKSI PEMBELIAN */}
              {isMember ? (
                <div className="space-y-3 pt-4 border-t border-gray-100">
                  
                  <div className="flex items-center space-x-3">
                    <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden bg-white shrink-0">
                      <button 
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        className="px-3 py-3 text-gray-500 hover:bg-gray-100 transition-colors cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-8 text-center text-xs font-bold text-gray-800">{quantity}</span>
                      <button 
                        onClick={() => setQuantity(quantity + 1)}
                        className="px-3 py-3 text-gray-500 hover:bg-gray-100 transition-colors cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <button 
                      onClick={handleAddToCart}
                      disabled={isAdding}
                      className="flex-1 bg-teal-50 hover:bg-teal-100 text-teal-700 border border-teal-200 font-bold text-xs sm:text-sm py-3 px-4 rounded-lg transition-colors flex items-center justify-center space-x-2 shadow-xs cursor-pointer disabled:opacity-50"
                    >
                      <ShoppingCart className="w-4 h-4" />
                      <span>{isAdding ? 'Adding...' : 'Add to Cart'}</span>
                    </button>

                    <button 
                      onClick={handleToggleWishlist}
                      className={`p-3 border rounded-lg transition-colors cursor-pointer ${
                        isWishlisted 
                          ? 'border-red-300 bg-red-50 text-red-500' 
                          : 'border-gray-300 hover:bg-red-50 hover:text-red-500 text-gray-600'
                      }`}
                    >
                      <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-red-500 text-red-500' : ''}`} />
                    </button>
                  </div>

                  <button 
                    onClick={handleCheckoutNow}
                    disabled={isAdding}
                    className="w-full bg-[#00B4D8] hover:bg-[#0096B4] text-white font-bold text-xs sm:text-sm py-3.5 px-4 rounded-lg transition-colors flex items-center justify-center space-x-2 shadow-md cursor-pointer disabled:opacity-50"
                  >
                    <Zap className="w-4 h-4" />
                    <span>Checkout Now</span>
                  </button>

                </div>
              ) : (
                <div className="pt-4 border-t border-gray-100">
                  <div className="w-full bg-amber-50 border border-amber-200 p-3 rounded-lg text-center text-xs text-amber-800">
                    {userRole === 'vendor' || userRole === 'super_admin' ? (
                      <span>Akun {userRole} tidak diizinkan melakukan pembelian.</span>
                    ) : (
                      <span>Silakan <Link href="/login" className="font-bold underline text-teal-600">Login sebagai Member</Link> untuk Add to Cart & Checkout.</span>
                    )}
                  </div>
                </div>
              )}

            </div>
          </div>
        </div>

        {/* Kirim data reviews ke ProductTabs */}
        <ProductTabs 
          product={product} 
          vendorName={vendorName} 
          vendorId={validVendorId}
          comments={comments} 
          reviews={reviewsData}
          handleAddComment={async (formData) => {
            const content = formData.get('content') as string;
            if (!content) return;
            const { data: { user: curUser } } = await supabase.auth.getUser();
            if (!curUser) return;

            const { data: prof } = await supabase.from('profiles').select('username, email, role').eq('id', curUser.id).single();
            if (prof?.role !== 'member') return;

            await supabase.from('product_comments').insert({
              product_id: product.id,
              user_id: curUser.id,
              user_name: prof.username || prof.email || 'User',
              content
            });
            window.location.reload();
          }} 
        />
      </div>
    </div>
  );
}