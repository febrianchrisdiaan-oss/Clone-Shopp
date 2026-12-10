// src/components/vendor/CodSettingsClient.tsx
'use client';

import { useState } from 'react';
import { updateCodStatus } from '@/actions/cod-actions';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';

interface CodSettingsClientProps {
  initialEnabled: boolean;
  initialDebt: number;
  initialDebtLimit: number;
  transactions: any[];
}

export default function CodSettingsClient({ 
  initialEnabled, 
  initialDebt, 
  initialDebtLimit, 
  transactions 
}: CodSettingsClientProps) {
  const [enabled, setEnabled] = useState<boolean>(initialEnabled);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      await updateCodStatus(enabled);
      setMessage({ type: 'success', text: 'Pengaturan Cash on Delivery berhasil disimpan!' });
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Gagal menyimpan pengaturan.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 text-xs text-gray-800">
      {/* Header */}
      <div className="pb-4 border-b border-gray-200">
        <h1 className="text-xl font-black text-gray-900 tracking-tight">Cash on Delivery</h1>
        <p className="text-xs text-gray-500">Sell your products with pay on delivery option</p>
      </div>

      {message && (
        <div className={`p-3 rounded text-xs font-semibold ${
          message.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'
        }`}>
          {message.text}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* KOLOM KIRI: Transactions & Warning */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white rounded-lg border border-gray-200 shadow-2xs overflow-hidden p-6 space-y-4">
            <h3 className="font-bold text-sm text-gray-900">Transactions</h3>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-gray-100 text-gray-400 font-semibold bg-gray-50/50">
                    <th className="p-3">Order</th>
                    <th className="p-3">Commission</th>
                    <th className="p-3">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {transactions && transactions.length > 0 ? (
                    transactions.map((tx: any) => (
                      <tr key={tx.id} className="hover:bg-gray-50">
                        <td className="p-3 font-mono font-bold text-teal-600">#{tx.order_number}</td>
                        <td className="p-3 font-semibold text-gray-900">${Number(tx.commission || 0).toFixed(2)}</td>
                        <td className="p-3 text-gray-500">{new Date(tx.created_at).toLocaleDateString()}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={3} className="py-12 text-center text-gray-400 italic">
                        No records found!
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Warning Box */}
          <div className="bg-[#e8f5e9] border border-[#c8e6c9] rounded-lg p-4 text-[#2e7d32] space-y-1">
            <p className="font-bold">
              Warning! <span className="font-normal">Cash on Delivery commissions will be automatically deducted from your wallet balance. If your wallet has insufficient funds, the commission will be added as a debt. When these debts exceed the specified debt limit, this payment option will be automatically disabled for your store.</span>
            </p>
          </div>
        </div>

        {/* KOLOM KANAN: Commission Debt & Status */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Commission Debt Card */}
          <div className="bg-white rounded-lg border border-gray-200 shadow-2xs p-6 space-y-3">
            <h3 className="font-bold text-sm text-gray-900">Commission Debt</h3>
            <div>
              <p className="text-teal-600 font-semibold">
                {initialDebt > 0 ? `Current Debt: $${initialDebt.toFixed(2)}` : 'You have no debt.'}
              </p>
              <p className="text-gray-500 mt-1 font-medium">Commission Debt Limit: <span className="font-bold text-gray-800">${initialDebtLimit}</span></p>
            </div>
          </div>

          {/* Status Form Card */}
          <div className="bg-white rounded-lg border border-gray-200 shadow-2xs p-6">
            <form onSubmit={handleSave} className="space-y-6">
              <h3 className="font-bold text-sm text-gray-900 pb-2 border-b border-gray-100">Status</h3>
              
              <div className="space-y-3">
                <label className="flex items-center space-x-3 cursor-pointer">
                  <input 
                    type="radio" 
                    name="cod_status" 
                    checked={enabled === true} 
                    onChange={() => setEnabled(true)}
                    className="w-4 h-4 text-teal-600 focus:ring-teal-500"
                  />
                  <span className="font-bold text-gray-800">Enable</span>
                </label>

                <label className="flex items-center space-x-3 cursor-pointer">
                  <input 
                    type="radio" 
                    name="cod_status" 
                    checked={enabled === false} 
                    onChange={() => setEnabled(false)}
                    className="w-4 h-4 text-teal-600 focus:ring-teal-500"
                  />
                  <span className="font-bold text-gray-800">Disable</span>
                </label>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  disabled={loading}
                  className="bg-teal-500 hover:bg-teal-600 text-white font-bold px-5 py-2 rounded transition-colors shadow-2xs cursor-pointer disabled:opacity-50"
                >
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>

        </div>

      </div>
    </div>
  );
}