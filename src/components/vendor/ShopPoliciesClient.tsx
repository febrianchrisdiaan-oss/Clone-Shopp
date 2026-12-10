// src/components/vendor/ShopPoliciesClient.tsx
'use client';

import { useState } from 'react';
import { updateShopPolicies } from '@/actions/shop-policies-actions';
import { FileText, Bold, Italic, Underline, Strikethrough, AlignLeft, AlignCenter, AlignRight, AlignJustify, List, Image as ImageIcon, Link as LinkIcon } from 'lucide-react';

interface ShopPoliciesClientProps {
  initialData: any;
}

export default function ShopPoliciesClient({ initialData }: ShopPoliciesClientProps) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  
  const [enabled, setEnabled] = useState<boolean>(initialData?.policies_enabled ?? true);
  const [content, setContent] = useState<string>(initialData?.policies_content || `Welcome to the Modesy e-commerce platform! As a vendor, establishing clear shop policies is essential to building trust with your customers and ensuring a smooth and transparent transaction process. This guide will help you create effective shop policies tailored to your unique business needs on the Modesy platform.\n\n1. Shipping Policy\n\nProcessing Time: Clearly state the time it takes to prepare and ship orders. This might vary depending on the product type and availability. For example, "All orders are processed within 2-3 business days."\n\nShipping Methods: Outline the available shipping options, including standard, express, and any international shipping services you offer. Include estimated delivery times and the carriers used (e.g., USPS, FedEx, DHL).\n\nShipping Fees: Specify if you offer free shipping or if fees apply. If applicable, include details about flat-rate shipping, weight-based pricing, or any other shipping fee structure.\n\nInternational Shipping: If you ship internationally, mention any restrictions, additional fees, or customs duties that may apply.`);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    const formData = new FormData();
    formData.set('policies_enabled', String(enabled));
    formData.set('policies_content', content);

    try {
      await updateShopPolicies(formData);
      setMessage({ type: 'success', text: 'Shop policies berhasil disimpan!' });
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Gagal menyimpan policies.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 text-xs text-gray-800 max-w-5xl">
      <div className="pb-4 border-b border-gray-200">
        <h1 className="text-xl font-black text-gray-900 tracking-tight">Shop Policies</h1>
      </div>

      {message && (
        <div className={`p-3 rounded text-xs font-semibold ${
          message.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'
        }`}>
          {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-lg border border-gray-200 shadow-2xs p-6 space-y-6">
        
        {/* Status Radio Options */}
        <div className="space-y-2">
          <label className="font-bold text-gray-900 text-sm">Status</label>
          <div className="flex items-center space-x-8 pt-1">
            <label className="flex items-center space-x-2 cursor-pointer">
              <input 
                type="radio" 
                name="policies_status" 
                checked={enabled === true} 
                onChange={() => setEnabled(true)}
                className="text-teal-600 focus:ring-teal-500 w-4 h-4"
              />
              <span className="font-bold text-gray-800">Enable</span>
            </label>
            <label className="flex items-center space-x-2 cursor-pointer">
              <input 
                type="radio" 
                name="policies_status" 
                checked={enabled === false} 
                onChange={() => setEnabled(false)}
                className="text-teal-600 focus:ring-teal-500 w-4 h-4"
              />
              <span className="font-bold text-gray-800">Disable</span>
            </label>
          </div>
        </div>

        {/* Content Editor Box */}
        <div className="space-y-2">
          <label className="font-bold text-gray-900 text-sm">Content</label>
          
          <div className="border border-gray-300 rounded-lg overflow-hidden bg-white">
            {/* Simulated Rich Text Toolbar */}
            <div className="bg-gray-50 border-b border-gray-200 px-3 py-2 flex items-center space-x-4 text-gray-600 overflow-x-auto">
              <div className="flex items-center space-x-2 border-r border-gray-300 pr-3">
                <button type="button" className="hover:text-teal-600 font-bold">File</button>
                <button type="button" className="hover:text-teal-600">Insert</button>
                <button type="button" className="hover:text-teal-600">Format</button>
                <button type="button" className="hover:text-teal-600">Table</button>
              </div>

              <div className="flex items-center space-x-3">
                <Bold className="w-4 h-4 cursor-pointer hover:text-teal-600" />
                <Italic className="w-4 h-4 cursor-pointer hover:text-teal-600" />
                <Underline className="w-4 h-4 cursor-pointer hover:text-teal-600" />
                <Strikethrough className="w-4 h-4 cursor-pointer hover:text-teal-600" />
                <span className="text-gray-300">|</span>
                <AlignLeft className="w-4 h-4 cursor-pointer hover:text-teal-600" />
                <AlignCenter className="w-4 h-4 cursor-pointer hover:text-teal-600" />
                <AlignRight className="w-4 h-4 cursor-pointer hover:text-teal-600" />
                <AlignJustify className="w-4 h-4 cursor-pointer hover:text-teal-600" />
                <span className="text-gray-300">|</span>
                <List className="w-4 h-4 cursor-pointer hover:text-teal-600" />
                <span className="text-gray-300">|</span>
                <ImageIcon className="w-4 h-4 cursor-pointer hover:text-teal-600" />
                <LinkIcon className="w-4 h-4 cursor-pointer hover:text-teal-600" />
              </div>
            </div>

            {/* Textarea Input */}
            <textarea 
              rows={14}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full p-4 text-xs font-mono text-gray-800 focus:outline-hidden leading-relaxed"
              placeholder="Tulis kebijakan toko Anda di sini..."
            />

            {/* Editor Footer */}
            <div className="bg-gray-50 border-t border-gray-200 px-4 py-1.5 flex justify-between items-center text-[10px] text-gray-400">
              <span>p</span>
              <span className="font-semibold tracking-wider">tiny</span>
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="bg-teal-500 hover:bg-teal-600 text-white font-bold px-6 py-2.5 rounded transition-colors shadow-2xs cursor-pointer disabled:opacity-50"
          >
            {loading ? 'Saving...' : 'Save Changes'}
          </button>
        </div>

      </form>
    </div>
  );
}