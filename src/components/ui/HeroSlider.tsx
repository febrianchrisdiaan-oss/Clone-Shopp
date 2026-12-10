// src/components/ui/HeroSlider.tsx
'use client';

import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';

const slides = [
  {
    id: 1,
    title: 'Buy Nice and Unique Clothes',
    subtitle: 'Discover quality premium basics and trendy essentials at surprisingly affordable prices',
    image: '/images/slider-1.webp', // Menggunakan file gambar asli yang kamu berikan
    ctaText: 'Explore Now',
    ctaLink: '/products',
  },
  {
    id: 2,
    title: 'Trending Essentials & Style',
    subtitle: 'Explore thousands of curated items from verified independent vendors worldwide.',
    image: '/images/slider-2.webp', // Menggunakan file gambar asli kedua
    ctaText: 'Explore Now',
    ctaLink: '/products',
  },
];

export default function HeroSlider() {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % slides.length);
  const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);

  return (
    <div className="relative w-full h-[340px] sm:h-[440px] md:h-[500px] overflow-hidden bg-gray-900">
      {slides.map((slide, index) => (
        <div
          key={slide.id}
          className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
            index === currentSlide ? 'opacity-100 z-10' : 'opacity-0 z-0'
          }`}
        >
          {/* Menggunakan gambar lokal asli */}
          <img src={slide.image} alt={slide.title} className="w-full h-full object-cover" />
          
          <div className="absolute inset-0 bg-gradient-to-r from-black/40 via-transparent to-transparent flex items-center">
            <div className="max-w-7xl mx-auto px-8 sm:px-16 w-full text-white space-y-4">
              <h1 className="text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight max-w-xl text-white drop-shadow-md leading-tight">
                {slide.title}
              </h1>
              <p className="text-xs sm:text-sm md:text-base text-gray-100 max-w-lg leading-relaxed drop-shadow-sm font-light">
                {slide.subtitle}
              </p>
              <div className="pt-2">
                <Link
                  href={slide.ctaLink}
                  className="inline-flex items-center justify-center bg-gray-900 hover:bg-black text-white text-xs sm:text-sm font-medium px-6 py-3 rounded transition-colors shadow-lg"
                >
                  {slide.ctaText}
                </Link>
              </div>
            </div>
          </div>
        </div>
      ))}

      {/* Tombol Panah Navigasi */}
      <button 
        onClick={prevSlide} 
        className="absolute left-6 top-1/2 -translate-y-1/2 z-25 bg-white/90 hover:bg-white text-gray-800 p-3 rounded-full transition-colors shadow-md flex items-center justify-center"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>
      <button 
        onClick={nextSlide} 
        className="absolute right-6 top-1/2 -translate-y-1/2 z-25 bg-white/90 hover:bg-white text-gray-800 p-3 rounded-full transition-colors shadow-md flex items-center justify-center"
      >
        <ChevronRight className="w-5 h-5" />
      </button>
    </div>
  );
}