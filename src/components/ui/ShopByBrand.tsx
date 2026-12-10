// src/components/ui/ShopByBrand.tsx
'use client';

import { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';

interface Brand {
  id: string;
  name: string;
  slug: string;
  logo_url: string;
}

interface ShopByBrandProps {
  brands: Brand[];
}

export default function ShopByBrand({ brands }: ShopByBrandProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  // Fungsi geser manual dengan tombol
  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const { scrollLeft, clientWidth } = scrollRef.current;
      const scrollAmount = clientWidth / 2;
      scrollRef.current.scrollTo({
        left: direction === 'left' ? scrollLeft - scrollAmount : scrollLeft + scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  // Efek bergilir / bergeser secara otomatis setiap 3.5 detik
  useEffect(() => {
    const interval = setInterval(() => {
      if (scrollRef.current) {
        const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
        // Jika sudah sampai ujung kanan, kembali ke awal (0), jika belum geser ke kanan
        if (scrollLeft + clientWidth >= scrollWidth - 10) {
          scrollRef.current.scrollTo({ left: 0, behavior: 'smooth' });
        } else {
          scrollRef.current.scrollBy({ left: 220, behavior: 'smooth' });
        }
      }
    }, 3500);

    return () => clearInterval(interval);
  }, []);

  if (!brands || brands.length === 0) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 mt-16 mb-12">
      <h3 className="text-lg font-bold text-gray-900 mb-4">
        Shop By Brand
      </h3>

      <div className="relative group border border-gray-200 rounded-lg bg-white shadow-2xs">
        {/* Tombol Navigasi Kiri */}
        <button 
          onClick={() => scroll('left')}
          className="absolute left-3 top-1/2 -translate-y-1/2 z-10 bg-white hover:bg-gray-50 text-gray-700 p-2.5 rounded-full shadow-md border border-gray-100 flex items-center justify-center transition-all opacity-80 group-hover:opacity-100"
          aria-label="Previous Brand"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        {/* Daftar Logo Brand (Scrollable Container) */}
        <div 
          ref={scrollRef}
          className="flex items-center overflow-x-auto scrollbar-hide scroll-smooth divide-x divide-gray-200 py-6 px-12"
        >
          {brands.map((brand) => (
            <Link 
              key={brand.id}
              href={`/brands/${brand.slug}`}
              className="flex-shrink-0 w-48 sm:w-56 h-24 flex items-center justify-center px-6 transition-transform hover:scale-105"
            >
              <img 
                src={brand.logo_url} 
                alt={brand.name} 
                className="max-h-12 max-w-[120px] object-contain filter grayscale hover:grayscale-0 transition-all opacity-80 hover:opacity-100" 
              />
            </Link>
          ))}
        </div>

        {/* Tombol Navigasi Kanan */}
        <button 
          onClick={() => scroll('right')}
          className="absolute right-3 top-1/2 -translate-y-1/2 z-10 bg-white hover:bg-gray-50 text-gray-700 p-2.5 rounded-full shadow-md border border-gray-100 flex items-center justify-center transition-all opacity-80 group-hover:opacity-100"
          aria-label="Next Brand"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}