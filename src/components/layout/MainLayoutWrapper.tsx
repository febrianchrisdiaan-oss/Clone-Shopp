// src/components/layout/MainLayoutWrapper.tsx
'use client';

import { usePathname } from 'next/navigation';
import MobileHeader from '@/components/layout/MobileHeader';
import Footer from '@/components/ui/Footer';

export default function MainLayoutWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  
  // Sembunyikan Header dan Footer utama jika sedang berada di dalam halaman vendor dashboard (/vendor)
  const isAdminOrVendorRoute = pathname?.startsWith('/vendor');

  return (
    <>
      {!isAdminOrVendorRoute && <MobileHeader />}
      <main className="min-h-screen">
        {children}
      </main>
      {!isAdminOrVendorRoute && <Footer />}
    </>
  );
}