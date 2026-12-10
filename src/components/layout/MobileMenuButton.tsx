// src/components/layout/MobileMenuButton.tsx
'use client';

import { Menu, X } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

export default function MobileMenuButton() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <>
      <button 
        onClick={() => setIsMenuOpen(true)}
        className="p-1.5 text-gray-700 hover:bg-gray-100 rounded-lg lg:hidden"
      >
        <Menu className="w-6 h-6" />
      </button>

      {isMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/50" onClick={() => setIsMenuOpen(false)} />
          <div className="relative w-4/5 max-w-xs bg-white h-full shadow-xl z-10 flex flex-col">
            <div className="p-4 border-b border-gray-200 flex items-center justify-between bg-gray-50">
              <span className="font-bold text-gray-900 text-sm">Navigation Menu</span>
              <button onClick={() => setIsMenuOpen(false)} className="p-1 text-gray-500 rounded-full">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-grow overflow-y-auto p-4 space-y-3 text-sm">
              <Link href="/login" onClick={() => setIsMenuOpen(false)} className="block py-2 text-gray-700">Login / Register</Link>
              <Link href="/contact" onClick={() => setIsMenuOpen(false)} className="block py-2 text-gray-700">Contact</Link>
              <div className="border-t border-gray-100 pt-3 space-y-2">
                <p className="text-xs font-bold text-gray-400 uppercase">Categories</p>
                <Link href="/category/clothing" onClick={() => setIsMenuOpen(false)} className="block py-1 text-gray-600">Clothing</Link>
                <Link href="/category/shoes" onClick={() => setIsMenuOpen(false)} className="block py-1 text-gray-600">Shoes</Link>
                <Link href="/category/home-living" onClick={() => setIsMenuOpen(false)} className="block py-1 text-gray-600">Home & Living</Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}