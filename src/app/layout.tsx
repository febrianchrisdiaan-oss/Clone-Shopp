// src/app/layout.tsx
import MainLayoutWrapper from '@/components/layout/MainLayoutWrapper';
import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Modesy - E-commerce & Marketplace',
  description: 'Duplikasi identik Modesy',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-gray-50 text-gray-900 antialiased min-h-screen flex flex-col">
        <MainLayoutWrapper>
          {children}
        </MainLayoutWrapper>
      </body>
    </html>
  );
}