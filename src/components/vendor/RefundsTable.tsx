// src/components/vendor/RefundsTable.tsx
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Eye } from 'lucide-react';

interface RefundsTableProps {
  initialRefunds: any[];
}

export default function RefundsTable({ initialRefunds = [] }: RefundsTableProps) {
  const [refunds, setRefunds] = useState(initialRefunds);

  return (
    <div className="space-y-6 text-xs text-gray-800">
      <div className="flex items-center justify-between pb-4 border-b border-gray-200">
        <div>
          <h1 className="text-xl font-black text-gray-900 tracking-tight">Refund Requests</h1>
          <p className="text-xs text-gray-500">Kelola permintaan pengembalian dana (refund) dari pembeli toko Anda.</p>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-gray-100 text-gray-400 font-semibold bg-gray-50/50">
                <th className="p-4">Product</th>
                <th className="p-4">Total</th>
                <th className="p-4">Buyer</th>
                <th className="p-4">Status</th>
                <th className="p-4">Updated</th>
                <th className="p-4">Date</th>
                <th className="p-4 text-right">Options</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {refunds && refunds.length > 0 ? (
                refunds.map((refund: any) => {
                  const productTitle = refund.products?.title || refund.product_title || 'Produk';
                  const productId = refund.product_id ? refund.product_id.toString().slice(0, 5) : '10011';
                  const buyerName = refund.profiles?.full_name || refund.buyer_name || 'Buyer';
                  const totalAmount = Number(refund.total || refund.amount || 0).toFixed(2);
                  const status = refund.status || 'Processing';
                  
                  const createdAt = refund.created_at ? new Date(refund.created_at).toLocaleString() : '-';
                  const updatedAt = refund.updated_at ? new Date(refund.updated_at).toLocaleString() : '-';

                  return (
                    <tr key={refund.id} className="hover:bg-gray-50 transition-colors">
                      <td className="p-4 font-bold text-teal-600">
                        #{productId} - {productTitle}
                      </td>
                      <td className="p-4 font-bold text-gray-900">${totalAmount}</td>
                      <td className="p-4 font-medium text-teal-700">{buyerName}</td>
                      <td className="p-4">
                        <span className="px-2.5 py-1 rounded-md text-[10px] font-bold uppercase bg-gray-200 text-gray-700 shadow-2xs">
                          {status}
                        </span>
                      </td>
                      <td className="p-4 text-gray-500">{updatedAt}</td>
                      <td className="p-4 text-gray-500">{createdAt}</td>
                      <td className="p-4 text-right">
                        <Link 
                          href={`/vendor/refunds/${refund.id}`} 
                          className="border border-gray-300 bg-gray-50 hover:bg-gray-100 text-gray-700 px-3 py-1.5 rounded-md font-medium text-[11px] inline-flex items-center space-x-1.5 transition-colors shadow-2xs"
                        >
                          <Eye className="w-3.5 h-3.5 text-gray-500" />
                          <span>Details</span>
                        </Link>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-gray-400 italic">
                    Tidak ada permintaan refund saat ini.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="text-xs text-gray-500 font-medium">
        Number of Entries: <span className="font-bold text-gray-800">{refunds?.length || 0}</span>
      </div>
    </div>
  );
}