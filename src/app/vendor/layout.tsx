// src/app/vendor/layout.tsx
import { createClient } from '@/lib/supabase/server';
import VendorSidebar from '@/components/vendor/VendorSidebar.tsx'; // Perbaikan di sini
import Link from 'next/link';
import { Globe, ChevronDown, User } from 'lucide-react';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();

  // 1. Ambil data user yang sedang login (Vendor)
  const { data: { user } } = await supabase.auth.getUser();
  const vendorId = user?.id;

  let pendingProductsCount = 0;
  let refundRequestsCount = 0;

  if (vendorId) {
    // 2. Hitung produk pending khusus milik vendor ini
    const { count: pCount } = await supabase
      .from('products')
      .select('*', { count: 'exact', head: true })
      .eq('vendor_id', vendorId)
      .eq('status', 'pending');
    
    pendingProductsCount = pCount || 0;

    // 3. Ambil ID produk vendor untuk menghitung jumlah refund request yang masuk
    const { data: vendorProducts } = await supabase
      .from('products')
      .select('id')
      .eq('vendor_id', vendorId);

    const productIds = vendorProducts?.map(p => p.id) || [];

    if (productIds.length > 0) {
      const { count: rCount } = await supabase
        .from('refund_requests')
        .select('*', { count: 'exact', head: true })
        .in('product_id', productIds)
        .eq('status', 'pending');

      refundRequestsCount = rCount || 0;
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 flex text-gray-800">
      {/* Sidebar Navigasi Dinamis */}
      <VendorSidebar pendingCount={pendingProductsCount} refundCount={refundRequestsCount} />

      {/* Main Container */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header Atas */}
        <header className="h-16 bg-white border-b border-gray-200 px-6 flex items-center justify-between sticky top-0 z-20 shadow-2xs">
          <button className="text-gray-500 hover:text-gray-700">
            <span className="sr-only">Toggle Sidebar</span>
            ☰
          </button>

          <div className="flex items-center space-x-4">
            <Link 
              href="/" 
              className="bg-teal-500 hover:bg-teal-600 text-white text-xs font-bold px-4 py-2 rounded flex items-center space-x-1.5 transition-colors shadow-2xs"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>View Site</span>
            </Link>

            <button className="flex items-center space-x-1 text-xs font-semibold text-gray-700 bg-gray-50 border border-gray-200 px-3 py-1.5 rounded hover:bg-gray-100 transition-colors">
              <span>🇺🇸 English</span>
              <ChevronDown className="w-3 h-3 text-gray-500" />
            </button>

            <div className="flex items-center space-x-2 border-l pl-4 border-gray-200">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-500 to-teal-400 p-0.5">
                <div className="w-full h-full bg-white rounded-full flex items-center justify-center overflow-hidden">
                  <User className="w-4 h-4 text-gray-400" />
                </div>
              </div>
              <span className="text-xs font-bold text-gray-800">Admin</span>
              <ChevronDown className="w-3 h-3 text-gray-500" />
            </div>
          </div>
        </header>

        {/* Konten Utama Dasbor */}
        <main className="flex-1 p-6 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}