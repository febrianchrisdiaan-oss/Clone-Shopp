// src/components/vendor/SalesTable.tsx
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Eye, ShoppingCart } from 'lucide-react';

interface SalesTableProps {
  initialSales: any[];
}

export default function SalesTable({ initialSales = [] }: SalesTableProps) {
  const [sales, setSales] = useState(initialSales);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  return (
    <div className="space-y-6 text-xs text-gray-800">
      <div className="flex items-center justify-between pb-4 border-b border-gray-200">
        <div>
          <h1 className="text-xl font-black text-gray-900 tracking-tight">Sales Management</h1>
          <p className="text-xs text-gray-500">Kelola dan pantau seluruh transaksi penjualan produk toko Anda.</p>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-gray-100 text-gray-400 font-semibold bg-gray-50/50">
                <th className="p-4">Sale ID</th>
                <th className="p-4">Total Amount</th>
                <th className="p-4">Status</th>
                <th className="p-4">Date</th>
                <th className="p-4 text-right">Options</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {sales && sales.length > 0 ? (
                sales.map((sale: any) => (
                  <tr key={sale.id} className="hover:bg-gray-50 transition-colors">
                    <td className="p-4 font-medium text-teal-600 font-mono">#{sale.id.toString().slice(0, 8)}</td>
                    <td className="p-4 font-bold text-gray-900">${Number(sale.total || sale.price || 0).toFixed(2)}</td>
                    <td className="p-4">
                      <span className={`px-2.5 py-1 rounded text-[10px] font-bold uppercase ${
                        sale.status === 'completed' || sale.status === 'delivered' ? 'bg-emerald-100 text-emerald-800' :
                        sale.status === 'pending' ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800'
                      }`}>
                        {sale.status || 'Active'}
                      </span>
                    </td>
                    <td className="p-4 text-gray-500">
                      {isMounted && sale.created_at ? new Date(sale.created_at).toLocaleString() : (sale.created_at ? sale.created_at.slice(0, 10) : '-')}
                    </td>
                    <td className="p-4 text-right">
                      <Link href={`/vendor/orders`} className="border border-teal-200 text-teal-700 hover:bg-teal-50 px-3 py-1 rounded-md font-medium text-[11px] inline-flex items-center space-x-1 transition-colors">
                        <Eye className="w-3 h-3" strokeWidth={1.5} />
                        <span>Kelola Pesanan</span>
                      </Link>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-gray-400 italic">
                    Belum ada data penjualan yang tercatat di database.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="text-xs text-gray-500 font-medium">
        Total Transaksi Penjualan: <span className="font-bold text-gray-800">{sales?.length || 0}</span>
      </div>
    </div>
  );
}