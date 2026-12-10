// src/components/vendor/CouponsTable.tsx
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Plus, Trash2, Edit } from 'lucide-react';
import { deleteCoupon } from '@/actions/coupon-actions';

interface CouponsTableProps {
  initialCoupons: any[];
}

export default function CouponsTable({ initialCoupons }: CouponsTableProps) {
  const [coupons, setCoupons] = useState(initialCoupons);

  const handleDelete = async (id: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus kupon ini?')) {
      await deleteCoupon(id);
      setCoupons(coupons.filter((c) => c.id !== id));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-gray-200">
        <div>
          <h1 className="text-xl font-black text-gray-900 tracking-tight">Coupons</h1>
        </div>
        <Link 
          href="/vendor/coupons/add" 
          className="bg-teal-500 hover:bg-teal-600 text-white text-xs font-bold px-4 py-2 rounded flex items-center space-x-1.5 transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Add Coupon</span>
        </Link>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-gray-100 text-gray-400 font-semibold bg-gray-50/50">
                <th className="p-4">Coupon Code</th>
                <th className="p-4">Discount Rate</th>
                <th className="p-4">Number of Coupons</th>
                <th className="p-4">Expiry Date</th>
                <th className="p-4">Status</th>
                <th className="p-4">Date</th>
                <th className="p-4">Products</th>
                <th className="p-4 text-right">Options</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {coupons && coupons.length > 0 ? (
                coupons.map((coupon: any) => (
                  <tr key={coupon.id} className="hover:bg-gray-50">
                    <td className="p-4 font-bold text-gray-900">{coupon.coupon_code}</td>
                    <td className="p-4 text-gray-700">{coupon.discount_rate}%</td>
                    <td className="p-4 text-gray-700">
                      {coupon.number_of_coupons} <span className="text-red-500 font-medium">(Used: {coupon.used_count || 0})</span>
                    </td>
                    <td className="p-4 text-gray-600">
                      {new Date(coupon.expiry_date).toISOString().replace('T', ' / ').slice(0, 16)}
                    </td>
                    <td className="p-4">
                      <span className="px-2.5 py-1 rounded text-[10px] font-bold text-white bg-teal-600">
                        {coupon.status}
                      </span>
                    </td>
                    <td className="p-4 text-gray-500">
                      {new Date(coupon.created_at).toISOString().replace('T', ' / ').slice(0, 16)}
                    </td>
                    <td className="p-4">
                      <button className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1.5 rounded text-[11px] font-semibold transition-colors">
                        Select Products
                      </button>
                    </td>
                    <td className="p-4 text-right space-x-1">
                      <button className="p-1.5 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded">
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button 
                        onClick={() => handleDelete(coupon.id)}
                        className="p-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-gray-400">
                    No records found!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="text-xs text-gray-500 font-medium">
        Number of Entries: <span className="font-bold text-gray-800">{coupons.length}</span>
      </div>
    </div>
  );
}