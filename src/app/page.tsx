// src/app/page.tsx
'use client';

import { useEffect, useState } from 'react';
import HeroSlider from '@/components/ui/HeroSlider';
import ShopByBrand from '@/components/ui/ShopByBrand';
import ProductCard from '@/components/product/ProductCard';
import { createClient } from '@/lib/supabase/client';
import Link from 'next/link';

interface Category {
  id: string;
  name: string;
  slug: string;
  image_url: string;
}

interface Product {
  id: string;
  title: string;
  price: number;
  image_url: string;
  category_id: string;
  created_at: string;
  reviews?: { rating: number }[];
  vendor_id?: string;
}

interface AdBanner {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  button_text: string;
  link_url: string;
  image_url: string;
  bg_color: string;
  position_index: number;
}

export default function Home() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [productsByCategory, setProductsByCategory] = useState<Record<string, Product[]>>({});
  const [ads, setAds] = useState<AdBanner[]>([]);
  const [visibleCount, setVisibleCount] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [brands, setBrands] = useState<any[]>([]);

  const supabase = createClient();

  useEffect(() => {
    async function fetchData() {
      // Categories
      const { data: catData } = await supabase.from('categories').select('*');
      if (catData) setCategories(catData);

      // Brands
      const { data: brandData } = await supabase.from('brands').select('*');
      if (brandData) setBrands(brandData);

      // Products, with a safe fallback so the section is never left empty
      let prodData: any[] = [];

      const { data: prodWithReviews, error: reviewError } = await supabase
        .from('products')
        .select('*, reviews (rating)')
        .eq('status', 'active')
        .order('created_at', { ascending: false });

      if (reviewError || !prodWithReviews) {
        // If the reviews join fails, fall back to plain product data
        const { data: standardProd } = await supabase
          .from('products')
          .select('*')
          .eq('status', 'active')
          .order('created_at', { ascending: false });

        prodData = standardProd || [];
      } else {
        prodData = prodWithReviews;
      }

      if (prodData.length > 0) {
        const grouped: Record<string, Product[]> = {};
        const initialCounts: Record<string, number> = {};

        prodData.forEach((product: any) => {
          if (product.category_id) {
            const catIdStr = String(product.category_id);
            if (!grouped[catIdStr]) {
              grouped[catIdStr] = [];
              initialCounts[catIdStr] = 6;
            }
            grouped[catIdStr].push(product);
          }
        });

        setProductsByCategory(grouped);
        setVisibleCount(initialCounts);
      }

      // Ads
      const { data: adsData } = await supabase.from('ads').select('*').order('created_at', { ascending: true });
      if (adsData) setAds(adsData);

      setLoading(false);
    }

    fetchData();
  }, [supabase]);

  const handleShowMore = (categoryId: string, total: number) => {
    setVisibleCount((prev) => ({
      ...prev,
      [categoryId]: Math.min((prev[categoryId] || 6) + 6, total)
    }));
  };

  const handleShowLess = (categoryId: string) => {
    setVisibleCount((prev) => ({
      ...prev,
      [categoryId]: 6
    }));
  };

  const getAdsForGroup = (groupIndex: number) => {
    if (!ads || ads.length === 0) return [];
    const startIndex = (groupIndex % Math.max(1, Math.floor(ads.length / 3))) * 3;
    const chunk = ads.slice(startIndex, startIndex + 3);
    if (chunk.length < 3 && ads.length >= 3) {
      return [...chunk, ...ads.slice(0, 3 - chunk.length)];
    }
    return chunk;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <p className="text-xs font-medium text-gray-400 animate-pulse tracking-wide">Loading Modesy home...</p>
      </div>
    );
  }

  return (
    <div className="pb-24 bg-white min-h-screen">
      <HeroSlider />

      <div className="max-w-7xl mx-auto px-4 mt-10">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-base font-semibold text-gray-900 tracking-tight">Shop by category</h3>
          <Link href="/products" className="text-xs font-medium text-gray-500 hover:text-teal-600 flex items-center space-x-1 transition-colors">
            <span>View all</span>
            <span>&rarr;</span>
          </Link>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-6">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/category/${cat.slug}`}
              className="flex flex-col items-center group cursor-pointer"
            >
              <div className="relative w-20 h-20 sm:w-28 sm:h-28 rounded-full bg-white border border-gray-100 overflow-hidden shadow-sm group-hover:shadow-md transition-all">
                {cat.image_url ? (
                  <img
                    src={cat.image_url}
                    alt={cat.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs text-gray-300">Img</div>
                )}
                <div className="absolute inset-0 bg-black/35 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                  <span className="text-white text-[10px] sm:text-xs font-medium flex items-center space-x-1 tracking-tight drop-shadow">
                    <span>Shop now</span>
                    <span>&rarr;</span>
                  </span>
                </div>
              </div>
              <span className="text-xs font-medium text-gray-600 mt-2.5 group-hover:text-teal-600 transition-colors text-center line-clamp-1">
                {cat.name}
              </span>
            </Link>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 mt-14 space-y-10">
        {categories.map((category, index) => {
          const catProducts = productsByCategory[String(category.id)] || [];
          if (catProducts.length === 0) return null;

          const currentLimit = visibleCount[category.id] || 6;
          const displayedProducts = catProducts.slice(0, currentLimit);
          const showAdAfter = (index + 1) % 2 === 0 && index < categories.length - 1;
          const currentAds = showAdAfter ? getAdsForGroup(Math.floor(index / 2)) : [];

          return (
            <div key={category.id} className="space-y-10">
              <div className="border-b border-gray-100 pb-10">
                <div className="flex items-center justify-between mb-5">
                  <h3 className="text-base sm:text-lg font-semibold text-gray-900 tracking-tight">
                    {category.name}
                  </h3>
                  <Link
                    href={`/category/${category.slug}`}
                    className="text-xs font-medium text-gray-500 hover:text-teal-600 flex items-center space-x-1 transition-colors"
                  >
                    <span>View all</span>
                    <span>&rarr;</span>
                  </Link>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                  {displayedProducts.map((product) => {
                    const totalReviews = product.reviews?.length || 0;
                    const avgRating = totalReviews > 0
                      ? Math.round(product.reviews!.reduce((acc, r) => acc + r.rating, 0) / totalReviews)
                      : 5;

                    return (
                      <ProductCard
                        key={product.id}
                        id={product.id}
                        title={product.title}
                        price={product.price}
                        imageUrl={product.image_url}
                        vendorId={product.vendor_id}
                        rating={avgRating}
                        wishlistCount={totalReviews}
                      />
                    );
                  })}
                </div>

                {(catProducts.length > 6 || currentLimit > 6) && (
                  <div className="flex justify-center items-center space-x-3 mt-6">
                    {currentLimit < catProducts.length && (
                      <button
                        onClick={() => handleShowMore(category.id, catProducts.length)}
                        className="text-xs font-medium text-teal-700 hover:text-teal-800 bg-teal-50 hover:bg-teal-100 px-4 py-2 rounded-md transition-colors cursor-pointer"
                      >
                        Show more
                      </button>
                    )}
                    {currentLimit > 6 && (
                      <button
                        onClick={() => handleShowLess(category.id)}
                        className="text-xs font-medium text-gray-500 hover:text-gray-700 bg-gray-50 hover:bg-gray-100 px-4 py-2 rounded-md transition-colors cursor-pointer"
                      >
                        Show less
                      </button>
                    )}
                  </div>
                )}
              </div>

              {showAdAfter && currentAds.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 my-8">
                  {currentAds.map((ad) => (
                    <div key={ad.id} className={`relative rounded-xl overflow-hidden shadow-sm h-36 ${ad.bg_color || 'bg-gray-50'} flex items-center p-6 border border-gray-100`}>
                      <div className="z-10 space-y-1.5">
                        <span className="text-[10px] font-medium text-gray-500 tracking-wide">{ad.badge}</span>
                        <h4 className="text-lg font-semibold text-gray-900 leading-snug tracking-tight">{ad.title}</h4>
                        <Link href={ad.link_url || '#'} className="inline-block text-xs font-medium text-gray-900 underline decoration-gray-300 underline-offset-2 pt-1 hover:text-teal-600 transition-colors">
                          {ad.button_text || 'Shop now'}
                        </Link>
                      </div>
                      {ad.image_url && (
                        <img src={ad.image_url} alt={ad.title} className="absolute inset-0 w-full h-full object-cover opacity-20" />
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <ShopByBrand brands={brands} />
    </div>
  );
}