// src/components/vendor/MembershipPaymentsTable.tsx
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Eye } from 'lucide-react';

interface MembershipPaymentsTableProps {
  initialPayments: any[];
}

export default function MembershipPaymentsTable({ initialPayments = [] }: MembershipPaymentsTableProps) {
  const [payments, setPayments] = useState(initialPayments);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  return (
    <div className="space-y-6 text-xs text-gray-800">
      <div className="pb-4 border-b border-gray-200">
        <h1 className="text-xl font-black text-gray-900 tracking-tight">Membership Payments</h1>
        <p className="text-xs text-gray-500">Kelola dan pantau riwayat pembayaran keanggotaan (membership) toko Anda.</p>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-gray-100 text-gray-400 font-semibold bg-gray-50/50">
                <th className="p-4">Id</th>
                <th className="p-4">Payment Id</th>
                <th className="p-4">Payment Method</th>
                <th className="p-4">Membership Plan</th>
                <th className="p-4">Payment Amount</th>
                <th className="p-4">Payment Status</th>
                <th className="p-4">Date</th>
                <th className="p-4 text-right">Options</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {payments && payments.length > 0 ? (
                payments.map((item: any, index: number) => (
                  <tr key={item.id || index} className="hover:bg-gray-50 transition-colors">
                    <td className="p-4 font-mono font-bold text-gray-700">#{item.id?.toString().slice(0, 6) || index + 1}</td>
                    <td className="p-4 font-mono text-teal-600">#{item.payment_id || item.transaction_id || '-'}</td>
                    <td className="p-4 font-medium text-gray-800 uppercase">{item.payment_method || 'Credit Card'}</td>
                    <td className="p-4 font-bold text-gray-900">{item.membership_plan || item.plan_name || 'Standard Plan'}</td>
                    <td className="p-4 font-bold text-gray-900">${Number(item.payment_amount || item.amount || 0).toFixed(2)}</td>
                    <td className="p-4">
                      <span className={`px-2.5 py-1 rounded text-[10px] font-bold uppercase ${
                        item.payment_status === 'completed' || item.payment_status === 'success' ? 'bg-emerald-100 text-emerald-800' :
                        item.payment_status === 'pending' ? 'bg-amber-100 text-amber-800' : 'bg-gray-100 text-gray-800'
                      }`}>
                        {item.payment_status || 'Completed'}
                      </span>
                    </td>
                    <td className="p-4 text-gray-500">
                      {isMounted && item.created_at ? new Date(item.created_at).toLocaleString() : (item.created_at ? item.created_at.slice(0, 10) : '-')}
                    </td>
                    <td className="p-4 text-right">
                      <Link 
                        href={`/vendor/payments/membership/${item.id}`} 
                        className="border border-gray-300 bg-gray-50 hover:bg-gray-100 text-gray-700 px-3 py-1.5 rounded-md font-medium text-[11px] inline-flex items-center space-x-1.5 transition-colors shadow-2xs"
                      >
                        <Eye className="w-3.5 h-3.5 text-gray-500" />
                        <span>Details</span>
                      </Link>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-gray-400 italic">
                    No records found!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}