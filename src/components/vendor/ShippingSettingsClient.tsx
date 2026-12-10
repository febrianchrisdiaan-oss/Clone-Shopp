// src/components/vendor/ShippingSettingsClient.tsx
'use client';

import { useState } from 'react';
import { 
  addShippingZone, updateShippingZone, deleteShippingZone, 
  addDeliveryTime, updateDeliveryTime, deleteDeliveryTime 
} from '@/actions/shipping-actions';
import { Plus, Trash2, X, Truck, Clock, Check, Pencil } from 'lucide-react';

interface ShippingSettingsClientProps {
  initialZones: any[];
  initialDeliveryTimes: any[];
}

export default function ShippingSettingsClient({ initialZones, initialDeliveryTimes }: ShippingSettingsClientProps) {
  const [zones, setZones] = useState(initialZones);
  const [deliveryTimes, setDeliveryTimes] = useState(initialDeliveryTimes);
  
  const [isZoneModalOpen, setIsZoneModalOpen] = useState(false);
  const [isTimeModalOpen, setIsTimeModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  // State untuk mode Edit
  const [editingZoneId, setEditingZoneId] = useState<number | null>(null);
  const [zoneNameInput, setZoneNameInput] = useState('');
  const [estimatedDeliveryInput, setEstimatedDeliveryInput] = useState('');
  
  const [editingTimeId, setEditingTimeId] = useState<number | null>(null);
  const [deliveryTimeInput, setDeliveryTimeInput] = useState('');

  // State untuk region
  const [selectedContinent, setSelectedContinent] = useState('Asia');
  const [selectedCountry, setSelectedCountry] = useState('All Countries');

  // Handler Submit Zona (Bisa Add atau Update)
  const handleZoneSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    formData.set('regions', `${selectedContinent}, ${selectedCountry}`);

    try {
      if (editingZoneId) {
        await updateShippingZone(editingZoneId, formData);
      } else {
        await addShippingZone(formData);
      }
      setIsZoneModalOpen(false);
      resetZoneForm();
      window.location.reload();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  const openEditZoneModal = (zone: any) => {
    setEditingZoneId(zone.id);
    setZoneNameInput(zone.zone_name || '');
    setEstimatedDeliveryInput(zone.shipping_methods?.[0] || '');
    if (zone.regions && zone.regions.length > 0) {
      setSelectedContinent(zone.regions[0] || 'Asia');
      setSelectedCountry(zone.regions[1] || 'All Countries');
    }
    setIsZoneModalOpen(true);
  };

  const resetZoneForm = () => {
    setEditingZoneId(null);
    setZoneNameInput('');
    setEstimatedDeliveryInput('');
    setSelectedContinent('Asia');
    setSelectedCountry('All Countries');
  };

  const handleDeleteZone = async (id: number) => {
    if (!confirm('Hapus zona pengiriman ini?')) return;
    try {
      await deleteShippingZone(id);
      setZones(zones.filter(z => z.id !== id));
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Handler Submit Waktu Pengiriman (Bisa Add atau Update)
  const handleTimeSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    try {
      if (editingTimeId) {
        await updateDeliveryTime(editingTimeId, formData);
      } else {
        await addDeliveryTime(formData);
      }
      setIsTimeModalOpen(false);
      resetTimeForm();
      window.location.reload();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  const openEditTimeModal = (time: any) => {
    setEditingTimeId(time.id);
    setDeliveryTimeInput(time.option_text || '');
    setIsTimeModalOpen(true);
  };

  const resetTimeForm = () => {
    setEditingTimeId(null);
    setDeliveryTimeInput('');
  };

  const handleDeleteTime = async (id: number) => {
    if (!confirm('Hapus estimasi waktu ini?')) return;
    try {
      await deleteDeliveryTime(id);
      setDeliveryTimes(deliveryTimes.filter(t => t.id !== id));
    } catch (err: any) {
      alert(err.message);
    }
  };

  return (
    <div className="space-y-8 text-xs text-gray-800">
      <div className="pb-4 border-b border-gray-200">
        <h1 className="text-xl font-black text-gray-900 tracking-tight">Shipping Settings</h1>
        <p className="text-xs text-gray-500 mt-0.5">Kelola zona pengiriman dan estimasi waktu kirim produk toko Anda.</p>
      </div>

      {/* 1. SHIPPING ZONES SECTION */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-2xs p-6 space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center space-x-2">
            <Truck className="w-5 h-5 text-teal-600" />
            <h3 className="font-bold text-sm text-gray-900">Shipping Zones</h3>
          </div>
          <button 
            onClick={() => { resetZoneForm(); setIsZoneModalOpen(true); }}
            className="bg-teal-500 hover:bg-teal-600 text-white font-bold px-4 py-2 rounded-lg inline-flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
          >
            <Plus className="w-4 h-4" /> Add Shipping Zone
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-gray-100 text-gray-400 font-semibold bg-gray-50/50">
                <th className="p-3">Zone Name</th>
                <th className="p-3">Regions</th>
                <th className="p-3">Estimated Delivery</th>
                <th className="p-3 text-right">Options</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {zones && zones.length > 0 ? (
                zones.map((zone) => (
                  <tr key={zone.id} className="hover:bg-gray-50">
                    <td className="p-3 font-bold text-gray-900">{zone.zone_name}</td>
                    <td className="p-3">
                      <div className="flex flex-wrap gap-1">
                        {zone.regions?.map((reg: string, idx: number) => (
                          <span key={idx} className="bg-gray-100 text-gray-700 px-2 py-0.5 rounded font-medium">
                            {reg}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="p-3 font-medium text-gray-700">{zone.shipping_methods?.join(', ')}</td>
                    <td className="p-3 text-right space-x-1">
                      <button 
                        onClick={() => openEditZoneModal(zone)}
                        className="bg-blue-50 hover:bg-blue-100 text-blue-600 p-1.5 rounded transition-colors cursor-pointer inline-block"
                        title="Edit"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => handleDeleteZone(zone.id)}
                        className="bg-red-50 hover:bg-red-100 text-red-600 p-1.5 rounded transition-colors cursor-pointer inline-block"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-gray-400 italic">
                    No shipping zones found!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. SHIPPING DELIVERY TIMES SECTION */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-2xs p-6 space-y-4 max-w-2xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center space-x-2">
            <Clock className="w-5 h-5 text-teal-600" />
            <h3 className="font-bold text-sm text-gray-900">Shipping Delivery Times</h3>
          </div>
          <button 
            onClick={() => { resetTimeForm(); setIsTimeModalOpen(true); }}
            className="bg-teal-500 hover:bg-teal-600 text-white font-bold px-4 py-2 rounded-lg inline-flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
          >
            <Plus className="w-4 h-4" /> Add Delivery Time
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-gray-100 text-gray-400 font-semibold bg-gray-50/50">
                <th className="p-3">Option</th>
                <th className="p-3 text-right">Options</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {deliveryTimes && deliveryTimes.length > 0 ? (
                deliveryTimes.map((time) => (
                  <tr key={time.id} className="hover:bg-gray-50">
                    <td className="p-3 font-medium text-gray-900">{time.option_text}</td>
                    <td className="p-3 text-right space-x-1">
                      <button 
                        onClick={() => openEditTimeModal(time)}
                        className="bg-blue-50 hover:bg-blue-100 text-blue-600 p-1.5 rounded transition-colors cursor-pointer inline-block"
                        title="Edit"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => handleDeleteTime(time.id)}
                        className="bg-red-50 hover:bg-red-100 text-red-600 p-1.5 rounded transition-colors cursor-pointer inline-block"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={2} className="py-8 text-center text-gray-400 italic">
                    No delivery times found!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL ADD / EDIT SHIPPING ZONE */}
      {isZoneModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-xl w-full space-y-5 relative shadow-xl">
            <button onClick={() => setIsZoneModalOpen(false)} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 cursor-pointer">
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-base font-bold text-gray-900">{editingZoneId ? 'Edit Shipping Zone' : 'Add Shipping Zone'}</h3>
              <button onClick={() => setIsZoneModalOpen(false)} className="bg-teal-500 text-white px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1">
                <Truck className="w-3.5 h-3.5" /> Shipping Zones
              </button>
            </div>
            
            <form onSubmit={handleZoneSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="block font-bold text-gray-700">Zone Name</label>
                <input 
                  type="text" 
                  name="zone_name" 
                  value={zoneNameInput}
                  onChange={(e) => setZoneNameInput(e.target.value)}
                  required 
                  placeholder="English" 
                  className="w-full p-3 border border-gray-300 rounded-xl focus:outline-hidden focus:border-teal-500" 
                />
              </div>

              <div className="space-y-1">
                <label className="block font-bold text-gray-700">Estimated Delivery <span className="text-gray-400 font-normal">(Example: 3-5 Days)</span></label>
                <input 
                  type="text" 
                  name="estimated_delivery" 
                  value={estimatedDeliveryInput}
                  onChange={(e) => setEstimatedDeliveryInput(e.target.value)}
                  required 
                  placeholder="English" 
                  className="w-full p-3 border border-gray-300 rounded-xl focus:outline-hidden focus:border-teal-500" 
                />
              </div>

              <div className="space-y-3 pt-1">
                <label className="block font-bold text-gray-700">Regions</label>
                <select 
                  value={selectedContinent} 
                  onChange={(e) => setSelectedContinent(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-xl focus:outline-hidden focus:border-teal-500 bg-white"
                >
                  <option value="Asia">Asia</option>
                  <option value="Europe">Europe</option>
                  <option value="North America">North America</option>
                  <option value="Africa">Africa</option>
                  <option value="South America">South America</option>
                </select>

                <select 
                  value={selectedCountry} 
                  onChange={(e) => setSelectedCountry(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-xl focus:outline-hidden focus:border-teal-500 bg-white"
                >
                  <option value="All Countries">All Countries</option>
                  <option value="United States">United States</option>
                  <option value="Indonesia">Indonesia</option>
                  <option value="Canada">Canada</option>
                  <option value="United Kingdom">United Kingdom</option>
                </select>

                <div>
                  <button type="button" className="bg-[#00B4D8] hover:bg-[#0096B4] text-white font-bold px-4 py-2 rounded-xl text-xs inline-flex items-center gap-1.5 transition-colors">
                    <Check className="w-4 h-4" /> Select Region
                  </button>
                </div>
              </div>

              <div className="flex justify-end pt-4 border-t gap-2">
                <button type="button" onClick={() => setIsZoneModalOpen(false)} className="px-4 py-2 border rounded-xl font-bold cursor-pointer">Batal</button>
                <button type="submit" disabled={loading} className="bg-teal-500 hover:bg-teal-600 text-white font-bold px-6 py-2.5 rounded-xl cursor-pointer shadow-md">
                  {loading ? 'Saving...' : (editingZoneId ? 'Update Zone' : 'Submit')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL ADD / EDIT DELIVERY TIME */}
      {isTimeModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full space-y-4 relative shadow-xl">
            <button onClick={() => setIsTimeModalOpen(false)} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 cursor-pointer">
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-base font-bold text-gray-900">{editingTimeId ? 'Edit Delivery Time' : 'Add Delivery Time'}</h3>
            
            <form onSubmit={handleTimeSubmit} className="space-y-4">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Delivery Time Option</label>
                <input 
                  type="text" 
                  name="option_text" 
                  value={deliveryTimeInput}
                  onChange={(e) => setDeliveryTimeInput(e.target.value)}
                  required 
                  placeholder="Contoh: Ready to ship in 2-3 Business Days" 
                  className="w-full p-3 border border-gray-300 rounded-xl focus:outline-hidden focus:border-teal-500" 
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setIsTimeModalOpen(false)} className="px-4 py-2 border rounded-xl font-bold cursor-pointer">Batal</button>
                <button type="submit" disabled={loading} className="bg-teal-500 text-white px-5 py-2 rounded-xl font-bold cursor-pointer">
                  {loading ? 'Saving...' : (editingTimeId ? 'Update Time' : 'Simpan Waktu')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}