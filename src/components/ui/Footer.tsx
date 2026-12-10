// src/components/ui/Footer.tsx
'use client';

import Link from 'next/link';
import { 
  MessageCircle, Disc, Send, Pin, Rss, ArrowUp 
} from 'lucide-react';

export default function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-white border-t border-gray-200 text-gray-600 pt-16 pb-12 mt-20">
      <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-gray-100">
        
        {/* KOLOM 1: Brand & Social Media (Lebih lebar / 2 span di lg) */}
        <div className="lg:col-span-2 space-y-4">
          <Link href="/" className="text-2xl font-black text-gray-900 tracking-tight flex items-center space-x-1">
            <span>Mod</span>
            <span className="w-2.5 h-2.5 bg-teal-500 rounded-full inline-block mx-0.5"></span>
            <span>esy</span>
          </Link>
          
          <p className="text-xs sm:text-sm text-gray-500 leading-relaxed max-w-sm">
            Modesy is a modern e-commerce marketplace where buyers and sellers connect with ease. Whether you are looking to shop for unique items or grow your business by selling online, Modesy is here to help you every step of the way.
          </p>

          {/* Ikon Sosial Media Melingkar (2 Baris) */}
          <div className="pt-2 space-y-2">
            <div className="flex flex-wrap gap-2">
              <a href="#" className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center text-gray-600 hover:bg-gray-100 transition-colors"><MessageCircle className="w-3.5 h-3.5" /></a>
              <a href="#" className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center text-gray-600 hover:bg-gray-100 transition-colors"><Disc className="w-3.5 h-3.5" /></a>
              <a href="#" className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center text-gray-600 hover:bg-gray-100 transition-colors"><Send className="w-3.5 h-3.5" /></a>
            </div>
            <div className="flex flex-wrap gap-2">
              <a href="#" className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center text-gray-600 hover:bg-gray-100 transition-colors"><Pin className="w-3.5 h-3.5" /></a>
              <a href="#" className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center text-gray-600 hover:bg-gray-100 transition-colors"><span className="text-[10px] font-bold">VK</span></a>
              <a href="#" className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center text-gray-600 hover:bg-gray-100 transition-colors"><Rss className="w-3.5 h-3.5" /></a>
            </div>
          </div>
        </div>

        {/* KOLOM 2: Categories */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider">Categories</h4>
          <ul className="space-y-2 text-xs">
            <li><Link href="/category/clothing" className="hover:text-teal-600 transition-colors">Clothing</Link></li>
            <li><Link href="/category/shoes" className="hover:text-teal-600 transition-colors">Shoes</Link></li>
            <li><Link href="/category/home-living" className="hover:text-teal-600 transition-colors">Home & Living</Link></li>
            <li><Link href="/category/necklaces-accessories" className="hover:text-teal-600 transition-colors">Jewelry & Accessories</Link></li>
            <li><Link href="/category/toys-entertainment" className="hover:text-teal-600 transition-colors">Toys & Entertainment</Link></li>
            <li><Link href="/category/graphics" className="hover:text-teal-600 transition-colors">Graphics & Photos</Link></li>
            <li><Link href="/category/video-audio" className="hover:text-teal-600 transition-colors">Video & Audio</Link></li>
            <li><Link href="/category/web-templates" className="hover:text-teal-600 transition-colors">Web Templates & Code</Link></li>
          </ul>
        </div>

        {/* KOLOM 3: Quick Links & Information */}
        <div className="space-y-6">
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider">Quick Links</h4>
            <ul className="space-y-2 text-xs">
              <li><Link href="/" className="hover:text-teal-600 transition-colors">Home</Link></li>
              <li><Link href="/blog" className="hover:text-teal-600 transition-colors">Blog</Link></li>
              <li><Link href="/shops" className="hover:text-teal-600 transition-colors">Shops</Link></li>
              <li><Link href="/help" className="hover:text-teal-600 transition-colors">Help Center</Link></li>
            </ul>
          </div>

          <div className="space-y-3 pt-2">
            <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider">Information</h4>
            <ul className="space-y-2 text-xs">
              <li><Link href="/terms" className="hover:text-teal-600 transition-colors">Terms & Conditions</Link></li>
              <li><Link href="/about" className="hover:text-teal-600 transition-colors">About Us</Link></li>
            </ul>
          </div>
        </div>

        {/* KOLOM 4: Newsletter & Payment Methods */}
        <div className="space-y-4">
          <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider">Newsletter</h4>
          <p className="text-xs text-gray-500 leading-relaxed">
            Join our subscribers list to get the latest news, updates and special offers directly in your inbox.
          </p>

          <form onSubmit={(e) => e.preventDefault()} className="space-y-2">
            <input 
              type="email" 
              placeholder="Enter your email" 
              className="w-full px-3.5 py-2.5 text-xs bg-white border border-gray-300 rounded focus:outline-none focus:border-teal-500"
            />
            <button 
              type="submit" 
              className="w-full bg-[#00A699] hover:bg-[#008f82] text-white text-xs font-bold py-2.5 rounded transition-colors shadow-2xs"
            >
              Subscribe
            </button>
          </form>

          {/* Logo Pembayaran (Visa, Mastercard, dll) */}
          <div className="pt-2 flex flex-wrap items-center gap-1.5 opacity-90">
            <span className="px-2 py-1 bg-blue-900 text-white font-extrabold italic text-[10px] rounded">VISA</span>
            <span className="px-2 py-1 bg-red-600 text-white font-bold text-[10px] rounded">mastercard</span>
            <span className="px-2.5 py-1 bg-red-500 text-white font-bold text-[10px] rounded">Maestro</span>
            <span className="px-2.5 py-1 bg-blue-600 text-white font-bold text-[10px] rounded">AMERICAN EXPRESS</span>
            <span className="px-2 py-1 bg-orange-500 text-white font-bold text-[10px] rounded">DISCOVER</span>
          </div>
        </div>

      </div>

      {/* Bagian Copyright & Scroll to Top */}
      <div className="max-w-7xl mx-auto px-4 mt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-gray-500">
        <p>Copyright 2026 Modesy - All Rights Reserved.</p>
        
        <div className="flex items-center space-x-6 mt-4 sm:mt-0">
          <div className="flex items-center space-x-4">
            <Link href="/privacy" className="hover:text-teal-600 transition-colors">Privacy Policy</Link>
            <Link href="/cookies" className="hover:text-teal-600 transition-colors">Cookie Policy</Link>
          </div>

          {/* Tombol Scroll ke Atas */}
          <button 
            onClick={scrollToTop}
            className="bg-gray-900 hover:bg-gray-800 text-white p-2 rounded shadow-md transition-colors"
            aria-label="Scroll to top"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
        </div>
      </div>
    </footer>
  );
}