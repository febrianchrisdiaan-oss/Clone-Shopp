// src/components/vendor/PromotionPaymentsTable.tsx
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { FileText } from 'lucide-react';

interface PromotionPaymentsTableProps {
  initialPayments: any[];
}

export default function PromotionPaymentsTable({ initialPayments = [] }: PromotionPaymentsTableProps) {
  const [payments] = useState(initialPayments);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  return (
    <div className="space-y-6 text-xs text-gray-800">
      <div className="pb-4 border-b border-gray-200">
        <h1 className="text-xl font-black text-gray-900 tracking-tight">Promotion Payments</h1>
        <p className="text-xs text-gray-500">Kelola dan pantau riwayat pembayaran promosi produk toko Anda.</p>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-gray-100 text-gray-400 font-semibold bg-gray-50/50">
                <th className="p-4">Id</th>
                <th className="p-4">Payment Id</th>
                <th className="p-4">Payment Method</th>
                <th className="p-4">Product Id</th>
                <th className="p-4">Payment Amount</th>
                <th className="p-4">Payment Status</th>
                <th className="p-4">Purchased Plan</th>
                <th className="p-4">Date</th>
                <th className="p-4 text-right">Options</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {payments && payments.length > 0 ? (
                payments.map((item: any, index: number) => (
                  <tr key={item.id || index} className="hover:bg-gray-50 transition-colors">
                    <td className="p-4 font-mono font-bold text-gray-700">{item.id || index + 1}</td>
                    <td className="p-4 font-mono text-teal-600 max-w-[180px] truncate" title={item.payment_id}>
                      {item.payment_id || '-'}
                    </td>
                    <td className="p-4 font-medium text-gray-800">{item.payment_method || 'Stripe'}</td>
                    <td className="p-4 font-mono text-gray-700">{item.product_id || '-'}</td>
                    <td className="p-4 font-bold text-gray-900">
                      {item.amount || item.payment_amount ? `${Number(item.amount || item.payment_amount).toFixed(2)} (${item.currency || 'USD'})` : '0.00'}
                    </td>
                    <td className="p-4">
                      <span className={`px-2.5 py-1 rounded text-[10px] font-bold uppercase ${
                        ['paid', 'completed', 'success', 'SUCCESS', 'capture'].includes(item.payment_status?.toLowerCase()) ? 'bg-emerald-100 text-emerald-800' :
                        'bg-amber-100 text-amber-800'
                      }`}>
                        {item.payment_status || 'Paid'}
                      </span>
                    </td>
                    <td className="p-4 text-gray-700 font-medium">{item.purchased_plan || item.plan_name || 'Monthly Plan'}</td>
                    <td className="p-4 text-gray-500">
                      {isMounted && item.created_at ? new Date(item.created_at).toISOString().replace('T', ' / ').slice(0, 16) : (item.created_at ? item.created_at.slice(0, 16) : '-')}
                    </td>
                    <td className="p-4 text-right">
                      <Link 
                        href={`/vendor/payments/promotion/invoice/${item.id}`} 
                        className="bg-teal-500 hover:bg-teal-600 text-white px-3 py-1.5 rounded-md font-bold text-[11px] inline-flex items-center space-x-1.5 transition-colors shadow-2xs"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>View Invoice</span>
                      </Link>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-gray-400 italic">
                    No records found!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="text-xs text-gray-500 font-medium">
        Number of Entries: <span className="font-bold text-gray-800">{payments?.length || 0}</span>
      </div>
    </div>
  );
}