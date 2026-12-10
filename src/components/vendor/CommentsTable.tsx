// src/components/vendor/CommentsTable.tsx
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

interface CommentsTableProps {
  initialComments: any[];
}

export default function CommentsTable({ initialComments = [] }: CommentsTableProps) {
  const [comments] = useState(initialComments);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  return (
    <div className="space-y-6 text-xs text-gray-800">
      <div className="pb-4 border-b border-gray-200">
        <h1 className="text-xl font-black text-gray-900 tracking-tight">Comments</h1>
        <p className="text-xs text-gray-500">Kelola dan pantau komentar pembeli pada produk toko Anda.</p>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-gray-100 text-gray-400 font-semibold bg-gray-50/50">
                <th className="p-4">Id</th>
                <th className="p-4">Username</th>
                <th className="p-4">Comment</th>
                <th className="p-4">Product</th>
                <th className="p-4">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {comments && comments.length > 0 ? (
                comments.map((item: any, index: number) => (
                  <tr key={item.id || index} className="hover:bg-gray-50 transition-colors">
                    <td className="p-4 font-mono font-bold text-gray-700">{item.id || index + 1}</td>
                    <td className="p-4 font-semibold text-teal-700">{item.profiles?.full_name || item.username || 'User'}</td>
                    <td className="p-4 text-gray-800 max-w-xs truncate" title={item.comment || item.content}>
                      {item.comment || item.content || '-'}
                    </td>
                    <td className="p-4 font-medium text-gray-900">
                      <Link href={`/vendor/products`} className="hover:underline text-teal-600">
                        {item.products?.title || item.product_title || 'Product'}
                      </Link>
                    </td>
                    <td className="p-4 text-gray-500">
                      {isMounted && item.created_at ? new Date(item.created_at).toISOString().replace('T', ' / ').slice(0, 16) : (item.created_at ? item.created_at.slice(0, 16) : '-')}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-gray-400 italic">
                    No records found!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="text-xs text-gray-500 font-medium">
        Number of Entries: <span className="font-bold text-gray-800">{comments?.length || 0}</span>
      </div>
    </div>
  );
}