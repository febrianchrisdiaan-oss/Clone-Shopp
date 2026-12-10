// src/components/vendor/ShopSettingsClient.tsx
'use client';

import { useState } from 'react';
import { updateShopSettings } from '@/actions/shop-settings-actions';

interface ShopSettingsClientProps {
  initialData: any;
}

export default function ShopSettingsClient({ initialData }: ShopSettingsClientProps) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [showWhatsapp, setShowWhatsapp] = useState<boolean>(initialData?.show_whatsapp ?? true);
  const [rssEnabled, setRssEnabled] = useState<boolean>(initialData?.rss_enabled ?? true);
  const [vacationEnabled, setVacationEnabled] = useState<boolean>(initialData?.vacation_enabled ?? false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    const formData = new FormData(e.currentTarget);

    try {
      await updateShopSettings(formData);
      setMessage({ type: 'success', text: 'Pengaturan toko berhasil disimpan!' });
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Gagal menyimpan pengaturan.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 text-xs text-gray-800">
      <div className="pb-4 border-b border-gray-200">
        <h1 className="text-xl font-black text-gray-900 tracking-tight">Shop Settings</h1>
      </div>

      {message && (
        <div className={`p-3 rounded text-xs font-semibold ${
          message.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'
        }`}>
          {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* KOLOM KIRI: Shop Settings & VAT */}
        <div className="lg:col-span-7 space-y-6">
          
          <div className="bg-white rounded-lg border border-gray-200 shadow-2xs p-6 space-y-5">
            <h3 className="font-bold text-sm text-gray-900 pb-2 border-b border-gray-100">Shop Settings</h3>

            <div className="space-y-1.5">
              <label className="font-bold text-gray-700">Shop Name</label>
              <input 
                type="text" 
                name="shop_name" 
                defaultValue={initialData?.shop_name || initialData?.full_name || ''} 
                className="w-full border border-gray-300 rounded px-3 py-2 text-xs focus:ring-1 focus:ring-teal-500 focus:outline-hidden" 
                required 
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-bold text-gray-700">Shop Description</label>
              <textarea 
                name="shop_description" 
                rows={4}
                defaultValue={initialData?.shop_description || ''} 
                className="w-full border border-gray-300 rounded px-3 py-2 text-xs focus:ring-1 focus:ring-teal-500 focus:outline-hidden"
              />
            </div>

            <div className="space-y-2">
              <label className="font-bold text-gray-700">Show WhatsApp Button</label>
              <div className="flex items-center space-x-6">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input 
                    type="radio" 
                    name="show_whatsapp" 
                    value="yes" 
                    checked={showWhatsapp === true} 
                    onChange={() => setShowWhatsapp(true)}
                    className="text-teal-600"
                  />
                  <span className="font-semibold text-gray-800">Yes</span>
                </label>
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input 
                    type="radio" 
                    name="show_whatsapp" 
                    value="no" 
                    checked={showWhatsapp === false} 
                    onChange={() => setShowWhatsapp(false)}
                    className="text-teal-600"
                  />
                  <span className="font-semibold text-gray-800">No</span>
                </label>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="font-bold text-gray-700">WhatsApp Number</label>
              <input 
                type="text" 
                name="whatsapp_number" 
                defaultValue={initialData?.whatsapp_number || ''} 
                className="w-full border border-gray-300 rounded px-3 py-2 text-xs focus:ring-1 focus:ring-teal-500 focus:outline-hidden" 
              />
            </div>

            <div className="space-y-2">
              <label className="font-bold text-gray-700">RSS Feeds</label>
              <div className="flex items-center space-x-6">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input 
                    type="radio" 
                    name="rss_enabled" 
                    value="enable" 
                    checked={rssEnabled === true} 
                    onChange={() => setRssEnabled(true)}
                    className="text-teal-600"
                  />
                  <span className="font-semibold text-gray-800">Enable</span>
                </label>
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input 
                    type="radio" 
                    name="rss_enabled" 
                    value="disable" 
                    checked={rssEnabled === false} 
                    onChange={() => setRssEnabled(false)}
                    className="text-teal-600"
                  />
                  <span className="font-semibold text-gray-800">Disable</span>
                </label>
              </div>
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
          </div>

          {/* VAT Section */}
          <div className="bg-white rounded-lg border border-gray-200 shadow-2xs p-6 space-y-4">
            <h3 className="font-bold text-sm text-gray-900 pb-2 border-b border-gray-100">VAT (Value-Added Tax)</h3>
            <p className="text-gray-500">Define VAT values for your products based on countries.</p>
            
            <div className="flex items-center space-x-2">
              <input type="checkbox" id="vat_fixed" className="rounded text-teal-600" />
              <label htmlFor="vat_fixed" className="font-bold text-gray-700">Set Fixed VAT Rate for All Countries</label>
            </div>

            <input 
              type="text" 
              placeholder="Search" 
              className="w-full border border-gray-300 rounded px-3 py-2 text-xs focus:ring-1 focus:ring-teal-500 focus:outline-hidden" 
            />
          </div>

        </div>

        {/* KOLOM KANAN: Membership Plan & Vacation Mode */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Membership Plan Card */}
          <div className="bg-white rounded-lg border border-gray-200 shadow-2xs p-6 space-y-3">
            <h3 className="font-bold text-sm text-gray-900 pb-2 border-b border-gray-100">Membership Plan</h3>
            <div className="bg-sky-50 border border-sky-200 rounded p-4 text-sky-800">
              <p className="font-medium">Admin role does not require a membership plan.</p>
            </div>
          </div>

          {/* Vacation Mode Card */}
          <div className="bg-white rounded-lg border border-gray-200 shadow-2xs p-6 space-y-4">
            <div>
              <h3 className="font-bold text-sm text-gray-900">Vacation Mode</h3>
              <p className="text-gray-500 mt-0.5">Vacation mode allows you to pause your store for a certain period of time</p>
            </div>

            <div className="space-y-2 pt-2 border-t border-gray-100">
              <label className="font-bold text-gray-700">Status</label>
              <div className="flex items-center space-x-6">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input 
                    type="radio" 
                    name="vacation_enabled" 
                    value="true" 
                    checked={vacationEnabled === true} 
                    onChange={() => setVacationEnabled(true)}
                    className="text-teal-600"
                  />
                  <span className="font-semibold text-gray-800">Enable</span>
                </label>
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input 
                    type="radio" 
                    name="vacation_enabled" 
                    value="false" 
                    checked={vacationEnabled === false} 
                    onChange={() => setVacationEnabled(false)}
                    className="text-teal-600"
                  />
                  <span className="font-semibold text-gray-800">Disable</span>
                </label>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="font-bold text-gray-700">Vacation Message</label>
              <textarea 
                name="vacation_message" 
                rows={8}
                defaultValue={initialData?.vacation_message || `Dear Customers,\n\nThis vendor is currently on vacation and is not available to process orders or respond to messages. They will return on [return date]. We apologize for any inconvenience this may cause and appreciate your understanding.\n\nThank you for your patience and continued support.\n\nBest regards,`} 
                className="w-full border border-gray-300 rounded px-3 py-2 text-xs font-mono focus:ring-1 focus:ring-teal-500 focus:outline-hidden"
              />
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
          </div>

        </div>

      </form>
    </div>
  );
}