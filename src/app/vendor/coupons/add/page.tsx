// src/app/vendor/coupons/add/page.tsx
'use client';

import { useState } from 'react';
import { createCoupon } from '@/actions/coupon-actions';
import Link from 'next/link';

export default function AddCouponPage() {
  const [code, setCode] = useState('');

  const generateCode = () => {
    const randomCode = Math.random().toString(36).substring(2, 10).toUpperCase();
    setCode(randomCode);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-gray-200">
        <div>
          <h1 className="text-xl font-black text-gray-900 tracking-tight">Add Coupon</h1>
          <p className="text-xs text-gray-500">Buat kupon diskon baru untuk pelanggan toko.</p>
        </div>
        <Link 
          href="/vendor/coupons" 
          className="bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold px-4 py-2 rounded transition-colors"
        >
          Back to Coupons
        </Link>
      </div>

      <form action={createCoupon} className="bg-white p-6 rounded-lg border border-gray-200 shadow-2xs space-y-6">
        <div>
          <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
            Coupon Code <span className="text-gray-400 font-normal">(Do not use special characters E.g: #, *, % ..)</span>
          </label>
          <div className="flex space-x-2">
            <input 
              type="text" 
              name="coupon_code" 
              value={code}
              onChange={(e) => setCode(e.target.value)}
              required 
              placeholder="Coupon Code"
              className="w-full px-3 py-2 text-xs border border-gray-300 rounded focus:outline-none focus:border-teal-500 text-gray-900 uppercase"
            />
            <button 
              type="button" 
              onClick={generateCode}
              className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 text-xs font-bold rounded transition-colors whitespace-nowrap border border-gray-300"
            >
              Generate
            </button>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Discount Rate</label>
          <div className="flex rounded border border-gray-300 overflow-hidden">
            <span className="bg-gray-50 px-3 py-2 text-xs font-bold text-gray-600 border-r border-gray-300 flex items-center">%</span>
            <input 
              type="number" 
              step="0.01" 
              name="discount_rate" 
              required 
              placeholder="E.g: 5"
              className="w-full px-3 py-2 text-xs focus:outline-none text-gray-900"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
            Number of Coupons <span className="text-gray-400 font-normal">(How many times a coupon can be used by all customers before being invalid)</span>
          </label>
          <input 
            type="number" 
            name="number_of_coupons" 
            required 
            defaultValue="100"
            placeholder="E.g: 100"
            className="w-full px-3 py-2 text-xs border border-gray-300 rounded focus:outline-none focus:border-teal-500 text-gray-900"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
            Minimum order amount <span className="text-gray-400 font-normal">(Minimum cart total needed to use the coupon)</span>
          </label>
          <div className="flex rounded border border-gray-300 overflow-hidden">
            <span className="bg-gray-50 px-3 py-2 text-xs font-bold text-gray-600 border-r border-gray-300 flex items-center">USD ($)</span>
            <input 
              type="number" 
              step="0.01" 
              name="minimum_order" 
              defaultValue="0"
              className="w-full px-3 py-2 text-xs focus:outline-none text-gray-900"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-gray-700 uppercase mb-2">Coupon Usage Type</label>
          <div className="space-y-2 text-xs font-medium text-gray-700">
            <label className="flex items-center space-x-2 cursor-pointer">
              <input type="radio" name="usage_type" value="single" defaultChecked className="text-teal-600 focus:ring-teal-500" />
              <span>Each user can use it for only one order</span>
            </label>
            <label className="flex items-center space-x-2 cursor-pointer">
              <input type="radio" name="usage_type" value="multiple" className="text-teal-600 focus:ring-teal-500" />
              <span>Each user can use it for multiple orders (Guests can use)</span>
            </label>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-gray-700 uppercase mb-2">Public Coupon <span className="text-gray-400 font-normal">(Public coupons are visible to all users)</span></label>
          <div className="flex items-center space-x-6 text-xs font-medium text-gray-700">
            <label className="flex items-center space-x-2 cursor-pointer">
              <input type="radio" name="is_public" value="yes" defaultChecked className="text-teal-600 focus:ring-teal-500" />
              <span>Yes</span>
            </label>
            <label className="flex items-center space-x-2 cursor-pointer">
              <input type="radio" name="is_public" value="no" className="text-teal-600 focus:ring-teal-500" />
              <span>No</span>
            </label>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Expiry Date</label>
          <input 
            type="datetime-local" 
            name="expiry_date" 
            required 
            className="w-full px-3 py-2 text-xs border border-gray-300 rounded focus:outline-none focus:border-teal-500 text-gray-900 bg-white"
          />
        </div>

        <div className="flex justify-end pt-4 border-t border-gray-100">
          <button 
            type="submit" 
            className="bg-teal-500 hover:bg-teal-600 text-white text-xs font-bold px-6 py-2.5 rounded transition-colors shadow-sm"
          >
            Add Coupon
          </button>
        </div>
      </form>
    </div>
  );
}