// src/components/product/ProductCard.tsx
'use client';

import Link from 'next/link';
import { Heart, ShoppingCart, Star } from 'lucide-react';
import { useState } from 'react';

interface ProductCardProps {
  id: string;
  title: string;
  price: number;
  oldPrice?: number;
  imageUrl?: string | null;
  hoverImageUrl?: string | null;
  brandName?: string;
  vendorId?: string;
  rating?: number;
  wishlistCount?: number;
  userId?: string;
}

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30';

export default function ProductCard({ 
  id, 
  title, 
  price, 
  oldPrice,
  imageUrl, 
  hoverImageUrl,
  brandName = 'Trendshop',
  vendorId,
  rating = 5,
  wishlistCount = 0
}: ProductCardProps) {
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [imgSrc, setImgSrc] = useState<string>(
    imageUrl && imageUrl.startsWith('http') ? imageUrl : FALLBACK_IMAGE
  );
  const [hoverImgSrc, setHoverImgSrc] = useState<string | null>(
    hoverImageUrl && hoverImageUrl.startsWith('http') ? hoverImageUrl : null
  );

  return (
    <div className="group bg-white rounded-xl border border-gray-100 overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between">
      {/* Image, with a smooth crossfade to a second shot on hover if one is provided */}
      <div className="relative w-full h-56 sm:h-64 bg-gray-50 overflow-hidden">
        <Link href={`/product/${id}`}>
          <img 
            src={imgSrc} 
            alt={title} 
            onError={() => setImgSrc(FALLBACK_IMAGE)}
            className={`w-full h-full object-cover scale-100 group-hover:scale-105 transition-all duration-700 ease-out ${
              hoverImgSrc ? 'opacity-100 group-hover:opacity-0' : ''
            }`}
          />
          {hoverImgSrc && (
            <img
              src={hoverImgSrc}
              alt=""
              aria-hidden="true"
              onError={() => setHoverImgSrc(null)}
              className="absolute inset-0 w-full h-full object-cover scale-105 opacity-0 group-hover:opacity-100 transition-all duration-700 ease-out"
            />
          )}
        </Link>

        {/* Top-right actions */}
        <div className="absolute top-3 right-3 flex flex-col space-y-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10">
          <button 
            title="Add to cart"
            className="w-9 h-9 bg-white hover:bg-teal-500 hover:text-white text-gray-600 rounded-full flex items-center justify-center shadow-sm transition-colors cursor-pointer"
          >
            <ShoppingCart className="w-4 h-4" strokeWidth={1.5} />
          </button>

          <button 
            onClick={() => setIsWishlisted(!isWishlisted)}
            title="Add to wishlist"
            className={`w-9 h-9 rounded-full flex items-center justify-center shadow-sm transition-colors cursor-pointer ${
              isWishlisted ? 'bg-red-50 text-red-500' : 'bg-white hover:bg-gray-50 text-gray-600'
            }`}
          >
            <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-red-500 text-red-500' : ''}`} strokeWidth={1.5} />
          </button>
        </div>
      </div>

      {/* Product info */}
      <div className="p-4 flex flex-col flex-grow justify-between space-y-3">
        <div className="space-y-1">
          <Link href={`/product/${id}`}>
            <h3 className="text-xs sm:text-sm font-medium text-gray-900 hover:text-teal-600 transition-colors line-clamp-2">
              {title}
            </h3>
          </Link>
          
          {vendorId ? (
            <Link 
              href={`/shop/${vendorId}`} 
              className="text-xs text-teal-600 font-medium hover:underline block truncate"
            >
              {brandName}
            </Link>
          ) : (
            <p className="text-xs text-gray-400 font-medium">{brandName}</p>
          )}
        </div>

        {/* Rating and review count */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-0.5">
            {[...Array(5)].map((_, i) => (
              <Star 
                key={i} 
                className={`w-3.5 h-3.5 ${i < Math.round(rating) ? 'text-amber-400 fill-amber-400' : 'text-gray-200'}`}
                strokeWidth={1.5}
              />
            ))}
          </div>

          <span className="text-gray-400 text-[11px] font-medium">({wishlistCount})</span>
        </div>

        {/* Price */}
        <div className="flex items-center space-x-2 pt-3 border-t border-gray-100">
          <span className="text-sm sm:text-base font-semibold text-teal-600 tracking-tight">
            ${price ? price.toFixed(2) : '0.00'}
          </span>
          {oldPrice && oldPrice > price && (
            <span className="text-xs text-gray-400 line-through font-medium">
              ${oldPrice.toFixed(2)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}