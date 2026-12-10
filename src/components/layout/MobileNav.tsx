// src/components/layout/MobileNav.tsx
import { X, ChevronRight, User } from 'lucide-react';
import Link from 'next/link';

interface MobileNavProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function MobileNav({ isOpen, onClose }: MobileNavProps) {
  // Daftar kategori statis sementara (identik dengan Modesy)
  const categories = [
    'Clothing', 
    'Shoes', 
    'Home & Living', 
    'Jewelry & Accessories', 
    'Toys & Entertainment'
  ];

  return (
    <>
      {/* Background Overlay (Gelap transparan) */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-50 bg-black/50 transition-opacity md:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar Panel */}
      <div 
        className={`fixed inset-y-0 left-0 z-50 w-72 bg-white shadow-xl transform transition-transform duration-300 ease-in-out md:hidden ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between p-4 border-b">
          <span className="text-lg font-bold text-gray-900">Menu</span>
          <button onClick={onClose} className="p-1 text-gray-500 hover:bg-gray-100 rounded-md">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="overflow-y-auto h-full pb-20">
          {/* Bagian Akun (Login/Register) */}
          <div className="p-4 border-b bg-gray-50">
            <div className="flex items-center space-x-3 mb-3">
              <div className="bg-gray-200 p-2 rounded-full">
                <User className="w-6 h-6 text-gray-600" />
              </div>
              <div className="flex flex-col">
                <span className="text-sm text-gray-500">Welcome!</span>
                <div className="flex space-x-2 text-sm font-semibold text-blue-600">
                  <Link href="/login" onClick={onClose}>Login</Link>
                  <span className="text-gray-400">|</span>
                  <Link href="/register" onClick={onClose}>Register</Link>
                </div>
              </div>
            </div>
          </div>

          {/* Daftar Kategori */}
          <nav className="p-2">
            <h3 className="px-3 py-2 text-xs font-bold text-gray-400 uppercase tracking-wider">Categories</h3>
            <ul className="space-y-1">
              {categories.map((cat, idx) => (
                <li key={idx}>
                  <Link 
                    href={`/category/${cat.toLowerCase().replace(/ & /g, '-').replace(/ /g, '-')}`}
                    className="flex items-center justify-between px-3 py-2.5 text-sm font-medium text-gray-700 rounded-md hover:bg-gray-100"
                    onClick={onClose}
                  >
                    {cat}
                    <ChevronRight className="w-4 h-4 text-gray-400" />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </>
  );
}