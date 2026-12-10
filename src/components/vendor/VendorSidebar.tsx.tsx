// src/components/vendor/VendorSidebar.tsx
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { 
  LayoutDashboard, PlusSquare, Upload, Package, ShoppingCart, 
  FileText, Tag, AlertCircle, DollarSign, ChevronDown, User,
  CreditCard, MessageSquare, Star, Settings, Truck 
} from 'lucide-react';

interface AdminSidebarProps {
  pendingCount: number;
  refundCount: number;
}

export default function AdminSidebar({ pendingCount, refundCount }: AdminSidebarProps) {
  const pathname = usePathname();

  // State untuk mengontrol menu dropdown mana saja yang sedang terbuka
  const [isProductsOpen, setIsProductsOpen] = useState(pathname?.startsWith('/vendor/products'));
  const [isSalesOpen, setIsSalesOpen] = useState(pathname?.startsWith('/vendor/sales'));
  const [isPaymentsOpen, setIsPaymentsOpen] = useState(pathname?.startsWith('/vendor/payments'));

  const isActive = (path: string) => pathname === path;
  const isParentActive = (prefix: string) => pathname?.startsWith(prefix);

  return (
    <aside className="w-64 bg-white border-r border-gray-200 hidden md:flex flex-col flex-shrink-0">
      <div className="p-6 border-b border-gray-100 flex items-center space-x-1">
        <span className="text-2xl font-black text-gray-900 tracking-tight">Mod</span>
        <span className="w-2.5 h-2.5 bg-teal-500 rounded-full inline-block mx-0.5"></span>
        <span className="text-2xl font-black text-gray-900 tracking-tight">esy</span>
      </div>

      <div className="p-6 border-b border-gray-100 flex flex-col items-center text-center space-y-2">
        <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-purple-500 via-pink-500 to-teal-400 p-0.5 shadow-sm">
          <div className="w-full h-full bg-white rounded-full flex items-center justify-center overflow-hidden">
            <User className="w-8 h-8 text-gray-400" />
          </div>
        </div>
        <div>
          <h4 className="text-xs font-bold text-gray-900">Hi, Vendor</h4>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto py-4 px-4 space-y-6 text-xs font-medium text-gray-600">
        
        {/* NAVIGATION */}
        <div className="space-y-1">
          <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-2">Navigation</p>
          <Link 
            href="/vendor" 
            className={`flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-colors ${
              isActive('/vendor') ? 'bg-gray-100 text-gray-900 font-bold' : 'hover:bg-gray-50 text-gray-600'
            }`}
          >
            <LayoutDashboard className={`w-4 h-4 ${isActive('/vendor') ? 'text-teal-600' : 'text-gray-500'}`} />
            <span>Dashboard</span>
          </Link>
        </div>

        {/* PRODUCTS */}
        <div className="space-y-1">
          <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-2">Products</p>
          <Link href="/vendor/products/add" className="flex items-center space-x-3 px-3 py-2 rounded-lg hover:bg-gray-50 transition-colors">
            <PlusSquare className="w-4 h-4 text-gray-500" />
            <span>Add Product</span>
          </Link>
          <Link href="/vendor/products/bulk" className="flex items-center space-x-3 px-3 py-2 rounded-lg hover:bg-gray-50 transition-colors">
            <Upload className="w-4 h-4 text-gray-500" />
            <span>Bulk Product Upload</span>
          </Link>
          
          <div className={`rounded-lg p-2 space-y-1 mt-1 border ${isParentActive('/vendor/products') ? 'bg-gray-50/80 border-gray-100' : 'border-transparent'}`}>
            <button 
              onClick={() => setIsProductsOpen(!isProductsOpen)}
              className="w-full flex items-center justify-between px-2 py-1.5 text-gray-900 font-bold cursor-pointer"
            >
              <div className="flex items-center space-x-3">
                <Package className="w-4 h-4 text-gray-500" />
                <span>Products</span>
              </div>
              <ChevronDown className={`w-3 h-3 text-gray-500 transition-transform ${isProductsOpen ? 'rotate-180' : ''}`} />
            </button>
            
            {isProductsOpen && (
              <div className="pl-7 space-y-1.5 pt-1 text-[11px]">
                <Link href="/vendor/products" className={`block py-1 ${isActive('/vendor/products') ? 'text-teal-600 font-bold' : 'text-gray-600 hover:text-teal-600'}`}>Products</Link>
                <Link href="/vendor/products/pending" className={`flex items-center justify-between py-1 pr-2 ${isActive('/vendor/products/pending') ? 'text-teal-600 font-bold' : 'text-gray-600 hover:text-teal-600'}`}>
                  <span>Pending Products</span>
                  {pendingCount > 0 && (
                    <span className="bg-amber-500 text-white px-1.5 py-0.5 rounded-full text-[9px] font-bold">
                      {pendingCount}
                    </span>
                  )}
                </Link>
                <Link href="/vendor/products/hidden" className={`block py-1 ${isActive('/vendor/products/hidden') ? 'text-teal-600 font-bold' : 'text-gray-600 hover:text-teal-600'}`}>Hidden Products</Link>
                <Link href="/vendor/products/sold" className={`block py-1 ${isActive('/vendor/products/sold') ? 'text-teal-600 font-bold' : 'text-gray-600 hover:text-teal-600'}`}>Sold Products</Link>
                <Link href="/vendor/products/drafts" className={`block py-1 ${isActive('/vendor/products/drafts') ? 'text-teal-600 font-bold' : 'text-gray-600 hover:text-teal-600'}`}>Drafts</Link>
              </div>
            )}
          </div>
        </div>

        {/* SALES */}
        <div className="space-y-1">
          <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-2">Sales</p>
          <div className={`rounded-lg p-2 space-y-1 border ${isParentActive('/vendor/sales') ? 'bg-gray-50/80 border-gray-100' : 'border-transparent'}`}>
            <button 
              onClick={() => setIsSalesOpen(!isSalesOpen)}
              className="w-full flex items-center justify-between px-2 py-1.5 text-gray-900 font-bold cursor-pointer"
            >
              <div className="flex items-center space-x-3">
                <ShoppingCart className="w-4 h-4 text-teal-600" />
                <span>Sales</span>
              </div>
              <ChevronDown className={`w-3 h-3 text-gray-500 transition-transform ${isSalesOpen ? 'rotate-180' : ''}`} />
            </button>

            {isSalesOpen && (
              <div className="pl-7 space-y-1 pt-1 text-[11px]">
                <Link href="/vendor/sales" className={`block py-1 transition-colors ${isActive('/vendor/sales') ? 'text-teal-600 font-bold' : 'text-gray-700 font-medium'}`}>Sales</Link>
                <Link href="/vendor/sales/active" className={`block py-1 transition-colors ${isActive('/vendor/sales/active') ? 'text-teal-600 font-bold' : 'text-gray-600 hover:text-teal-600'}`}>Active Sales</Link>
                <Link href="/vendor/sales/completed" className={`block py-1 transition-colors ${isActive('/vendor/sales/completed') ? 'text-teal-600 font-bold' : 'text-gray-600 hover:text-teal-600'}`}>Completed Sales</Link>
                <Link href="/vendor/sales/cancelled" className={`block py-1 transition-colors ${isActive('/vendor/sales/cancelled') ? 'text-teal-600 font-bold' : 'text-gray-600 hover:text-teal-600'}`}>Cancelled Sales</Link>
              </div>
            )}
          </div>

          <Link href="/vendor/quotes" className="flex items-center space-x-3 px-3 py-2 rounded-lg hover:bg-gray-50 transition-colors">
            <FileText className="w-4 h-4 text-gray-500" />
            <span>Quote Requests</span>
          </Link>
          <Link href="/vendor/coupons" className="flex items-center space-x-3 px-3 py-2 rounded-lg hover:bg-gray-50 transition-colors">
            <Tag className="w-4 h-4 text-gray-500" />
            <span>Coupons</span>
          </Link>
          <Link href="/vendor/refunds" className="flex items-center space-x-3 px-3 py-2 rounded-lg hover:bg-gray-50 transition-colors justify-between">
            <div className="flex items-center space-x-3">
              <AlertCircle className="w-4 h-4 text-gray-500" />
              <span>Refund Requests</span>
            </div>
            {refundCount > 0 && (
              <span className="bg-teal-500 text-white px-1.5 py-0.5 rounded-full text-[10px] font-bold">
                {refundCount}
              </span>
            )}
          </Link>
          <Link href="/vendor/cod" className="flex items-center space-x-3 px-3 py-2 rounded-lg hover:bg-gray-50 transition-colors">
            <DollarSign className="w-4 h-4 text-gray-500" />
            <span>Cash on Delivery</span>
          </Link>
        </div>

        {/* PAYMENTS */}
        <div className="space-y-1">
          <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-2">Payments</p>
          <div className={`rounded-lg p-2 space-y-1 border ${isParentActive('/vendor/payments') ? 'bg-gray-50/80 border-gray-100' : 'border-transparent'}`}>
            <button 
              onClick={() => setIsPaymentsOpen(!isPaymentsOpen)}
              className="w-full flex items-center justify-between px-2 py-1.5 text-gray-900 font-bold cursor-pointer"
            >
              <div className="flex items-center space-x-3">
                <CreditCard className="w-4 h-4 text-gray-500" />
                <span>Payments</span>
              </div>
              <ChevronDown className={`w-3 h-3 text-gray-500 transition-transform ${isPaymentsOpen ? 'rotate-180' : ''}`} />
            </button>

            {isPaymentsOpen && (
              <div className="pl-7 space-y-1 pt-1 text-[11px]">
                <Link href="/vendor/payments/membership" className={`block py-1 ${isActive('/vendor/payments/membership') ? 'text-teal-600 font-bold' : 'text-gray-600 hover:text-teal-600'}`}>Membership Payments</Link>
                <Link href="/vendor/payments/promotion" className={`block py-1 ${isActive('/vendor/payments/promotion') ? 'text-teal-600 font-bold' : 'text-gray-600 hover:text-teal-600'}`}>Promotion Payments</Link>
              </div>
            )}
          </div>
        </div>

        {/* COMMENTS */}
        <div className="space-y-1">
          <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-2">Comments</p>
          <Link href="/vendor/comments" className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${isActive('/vendor/comments') ? 'bg-gray-100 text-gray-900 font-bold' : 'hover:bg-gray-50 text-gray-600'}`}>
            <MessageSquare className="w-4 h-4 text-gray-500" />
            <span>Comments</span>
          </Link>
          <Link href="/vendor/reviews" className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${isActive('/vendor/reviews') ? 'bg-gray-100 text-gray-900 font-bold' : 'hover:bg-gray-50 text-gray-600'}`}>
            <Star className="w-4 h-4 text-gray-500" />
            <span>Reviews</span>
          </Link>
        </div>

        {/* SETTINGS */}
        <div className="space-y-1">
          <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-2">Settings</p>
          <Link href="/vendor/settings/shop" className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${isActive('/vendor/settings/shop') ? 'bg-gray-100 text-gray-900 font-bold' : 'hover:bg-gray-50 text-gray-600'}`}>
            <Settings className="w-4 h-4 text-gray-500" />
            <span>Shop Settings</span>
          </Link>
          <Link href="/vendor/settings/policies" className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${isActive('/vendor/settings/policies') ? 'bg-gray-100 text-gray-900 font-bold' : 'hover:bg-gray-50 text-gray-600'}`}>
            <FileText className="w-4 h-4 text-gray-500" />
            <span>Shop Policies</span>
          </Link>
          <Link href="/vendor/settings/shipping" className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${isActive('/vendor/settings/shipping') ? 'bg-gray-100 text-gray-900 font-bold' : 'hover:bg-gray-50 text-gray-600'}`}>
            <Truck className="w-4 h-4 text-gray-500" />
            <span>Shipping Settings</span>
          </Link>
        </div>

      </div>
    </aside>
  );
}