// src/components/vendor/AddProductStep2.tsx
'use client';

import { useState } from 'react';
import { Plus, Trash2, ArrowLeft, Upload, AlertCircle } from 'lucide-react';

interface AddProductStep2Props {
  onBack: () => void;
  onSubmit: (formData: FormData) => void;
  loading: boolean;
}

interface VariationOption {
  name: string;
  values: string;
  details?: { [key: string]: string }; 
  images?: { [key: string]: File };    
}

export default function AddProductStep2({ onBack, onSubmit, loading }: AddProductStep2Props) {
  const [selectedFabrics, setSelectedFabrics] = useState<string[]>([]);
  const [noDiscount, setNoDiscount] = useState(true);
  const [noVat, setNoVat] = useState(true);
  const [options, setOptions] = useState<VariationOption[]>([]);
  const [sku, setSku] = useState('');

  const handleGenerateSku = () => {
    const randomSku = `MOD-${Math.floor(100000 + Math.random() * 900000)}`;
    setSku(randomSku);
  };

  const handleFabricChange = (fabric: string) => {
    setSelectedFabrics((prev) => 
      prev.includes(fabric) ? prev.filter(f => f !== fabric) : [...prev, fabric]
    );
  };

  const addOption = () => {
    setOptions([...options, { name: '', values: '', details: {}, images: {} }]);
  };

  const removeOption = (index: number) => {
    setOptions(options.filter((_, i) => i !== index));
  };

  const handleFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // VALIDASI KETAT: Jika nama opsi adalah warna, setiap nilai warna WAJIB ada foto
    for (const opt of options) {
      const isColor = opt.name.toLowerCase().includes('color') || opt.name.toLowerCase().includes('warna');
      if (isColor) {
        const valList = opt.values.split(',').map(v => v.trim()).filter(Boolean);
        for (const val of valList) {
          if (!opt.images?.[val]) {
            alert(`⚠️ Gagal: Variasi warna "${val}" wajib mengunggah foto pendukung!`);
            return;
          }
        }
      }
    }

    const form = e.currentTarget;
    const formData = new FormData(form);

    formData.append('fabrics', JSON.stringify(selectedFabrics));
    formData.append('variations', JSON.stringify(options.map(o => ({
      name: o.name,
      values: o.values,
      details: o.details
    }))));

    // Kirim file gambar variasi warna ke FormData
    options.forEach((opt, optIdx) => {
      if (opt.images) {
        Object.entries(opt.images).forEach(([val, file]) => {
          formData.append(`variation_image_${optIdx}_${val}`, file);
        });
      }
    });

    formData.append('no_discount', noDiscount.toString());
    formData.append('no_vat', noVat.toString());
    formData.append('sku', sku);

    onSubmit(formData);
  };

  return (
    <form onSubmit={handleFormSubmit} className="max-w-6xl mx-auto space-y-8 pb-20">
      {/* Progress Header */}
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-2xs text-center">
        <h2 className="text-xl font-black text-gray-900 mb-4">Add Product</h2>
        <div className="flex items-center justify-center max-w-md mx-auto">
          <div className="flex flex-col items-center opacity-50">
            <div className="w-8 h-8 rounded-full bg-gray-200 text-gray-700 font-bold flex items-center justify-center text-xs">1</div>
            <span className="text-xs font-medium text-gray-500 mt-1">General Information</span>
          </div>
          <div className="flex-1 h-0.5 bg-teal-500 mx-4"></div>
          <div className="flex flex-col items-center">
            <div className="w-8 h-8 rounded-full bg-teal-500 text-white font-bold flex items-center justify-center text-xs">2</div>
            <span className="text-xs font-bold text-gray-900 mt-1">Details</span>
          </div>
        </div>
      </div>

      {/* Fabric Section */}
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-2xs space-y-6">
        <h3 className="text-sm font-bold text-gray-900 border-b border-gray-100 pb-2">Details</h3>
        <div>
          <label className="text-xs font-bold text-gray-700 block mb-2">Brands (Optional)</label>
          <select name="brand" className="w-full text-xs p-2.5 border border-gray-300 rounded-lg outline-none bg-white text-gray-900">
            <option value="">Select Brand</option>
            <option value="Trendshop">Trendshop</option>
            <option value="Modesy Official">Modesy Official</option>
          </select>
        </div>

        <div>
          <label className="text-xs font-bold text-gray-700 block mb-2">Fabric</label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {['Bamboo', 'Cotton', 'Leather', 'Nylon', 'Silk', 'Wool', 'Polyester'].map((fabric) => (
              <label key={fabric} className="flex items-center space-x-2 text-xs text-gray-700 cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={selectedFabrics.includes(fabric)}
                  onChange={() => handleFabricChange(fabric)}
                  className="rounded border-gray-300 text-teal-600 focus:ring-teal-500"
                />
                <span>{fabric}</span>
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* Stock & SKU */}
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-2xs grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="text-xs font-bold text-gray-700 block mb-1">Stock</label>
          <input type="number" name="stock" defaultValue={10} min={0} required className="w-full text-xs p-2.5 border border-gray-300 rounded-lg outline-none text-gray-900" />
        </div>

        <div>
          <label className="text-xs font-bold text-gray-700 block mb-1">SKU (Product Code)</label>
          <div className="flex space-x-2">
            <input type="text" name="sku" value={sku} onChange={(e) => setSku(e.target.value)} placeholder="SKU (Optional)" className="w-full text-xs p-2.5 border border-gray-300 rounded-lg outline-none text-gray-900" />
            <button type="button" onClick={handleGenerateSku} className="bg-teal-50 hover:bg-teal-100 text-teal-700 text-xs font-bold px-4 py-2 rounded-lg border border-teal-200 transition-colors whitespace-nowrap cursor-pointer">
              Generate
            </button>
          </div>
        </div>
      </div>

      {/* Pricing */}
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-2xs space-y-6">
        <h3 className="text-sm font-bold text-gray-900 border-b border-gray-100 pb-2">Product Price</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
          <div>
            <label className="text-xs font-bold text-gray-700 block mb-1">Price (USD)</label>
            <input type="number" step="0.01" name="price" defaultValue={0} required className="w-full text-xs p-2.5 border border-gray-300 rounded-lg outline-none text-gray-900" />
          </div>

          <div className="flex items-center space-x-2 pt-4">
            <input type="checkbox" id="no_discount" checked={noDiscount} onChange={() => setNoDiscount(!noDiscount)} className="rounded border-gray-300 text-teal-600" />
            <label htmlFor="no_discount" className="text-xs font-bold text-gray-700 cursor-pointer">No Discount</label>
          </div>

          <div className="flex items-center space-x-2 pt-4">
            <input type="checkbox" id="no_vat" checked={noVat} onChange={() => setNoVat(!noVat)} className="rounded border-gray-300 text-teal-600" />
            <label htmlFor="no_vat" className="text-xs font-bold text-gray-700 cursor-pointer">No VAT</label>
          </div>
        </div>
      </div>

      {/* Product Options & Variations */}
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-2xs space-y-4">
        <div className="flex items-center justify-between border-b border-gray-100 pb-2">
          <div>
            <h3 className="text-sm font-bold text-gray-900">Product Options & Variations</h3>
            <p className="text-[11px] text-gray-500">Color options strictly require photo uploads, Size options support custom measurements (e.g. XL = 100cm)</p>
          </div>
          <button type="button" onClick={addOption} className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-3.5 py-2 rounded-lg flex items-center space-x-1.5 transition-colors cursor-pointer">
            <Plus className="w-4 h-4" />
            <span>Add Product Option</span>
          </button>
        </div>

        {options.map((opt, idx) => {
          const isColor = opt.name.toLowerCase().includes('color') || opt.name.toLowerCase().includes('warna');
          const isSize = opt.name.toLowerCase().includes('size') || opt.name.toLowerCase().includes('ukuran');
          const valList = opt.values.split(',').map(v => v.trim()).filter(Boolean);

          return (
            <div key={idx} className="bg-gray-50 p-4 rounded-xl border border-gray-200 space-y-3">
              <div className="flex items-center space-x-3">
                <input 
                  type="text" 
                  placeholder="Option Name (e.g. Color / Size)" 
                  value={opt.name}
                  onChange={(e) => {
                    const newOpts = [...options];
                    newOpts[idx].name = e.target.value;
                    setOptions(newOpts);
                  }}
                  className="w-1/3 text-xs p-2 border border-gray-300 rounded bg-white outline-none text-gray-900 font-bold"
                />
                <input 
                  type="text" 
                  placeholder="Values separated by comma (e.g. Red, Blue OR S, M, L)" 
                  value={opt.values}
                  onChange={(e) => {
                    const newOpts = [...options];
                    newOpts[idx].values = e.target.value;
                    setOptions(newOpts);
                  }}
                  className="flex-1 text-xs p-2 border border-gray-300 rounded bg-white outline-none text-gray-900"
                />
                <button type="button" onClick={() => removeOption(idx)} className="text-red-500 hover:text-red-700 p-2 cursor-pointer">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {/* JIKA WARNA: Wajib Upload Foto */}
              {isColor && valList.length > 0 && (
                <div className="pt-2 border-t border-rose-200 bg-rose-50/40 p-3 rounded-lg space-y-2">
                  <div className="flex items-center gap-1.5 text-rose-700 text-xs font-bold">
                    <AlertCircle className="w-4 h-4" />
                    <span>Upload Image for each color (Mandatory / Wajib):</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {valList.map((val) => (
                      <div key={val} className="bg-white p-2.5 rounded-lg border border-rose-200 text-center space-y-1.5 shadow-2xs">
                        <span className="text-xs font-black text-gray-800 block">{val}</span>
                        <input 
                          type="file" 
                          accept="image/*"
                          required
                          onChange={(e) => {
                            if (e.target.files?.[0]) {
                              const newOpts = [...options];
                              if (!newOpts[idx].images) newOpts[idx].images = {};
                              newOpts[idx].images![val] = e.target.files[0];
                              setOptions(newOpts);
                            }
                          }}
                          className="w-full text-[10px] text-gray-500 file:mr-1 file:py-1 file:px-2 file:rounded file:border-0 file:text-[10px] file:font-semibold file:bg-rose-100 file:text-rose-700 hover:file:bg-rose-200 cursor-pointer"
                        />
                        {opt.images?.[val] ? (
                          <span className="text-[10px] text-emerald-600 font-bold block">✓ Photo uploaded</span>
                        ) : (
                          <span className="text-[10px] text-rose-500 font-medium block">Photo required</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* JIKA UKURAN: Tambah detail (misal XL = 100cm) */}
              {isSize && valList.length > 0 && (
                <div className="pt-2 border-t border-teal-200 bg-teal-50/40 p-3 rounded-lg space-y-2">
                  <span className="text-xs font-bold text-teal-800 block">Size Details / Measurements (e.g., XL = 100cm):</span>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {valList.map((val) => (
                      <div key={val} className="flex items-center space-x-2 bg-white p-2 rounded-lg border border-teal-200">
                        <span className="text-xs font-bold text-gray-800 w-10">{val}:</span>
                        <input 
                          type="text" 
                          placeholder="e.g. 100cm"
                          value={opt.details?.[val] || ''}
                          onChange={(e) => {
                            const newOpts = [...options];
                            if (!newOpts[idx].details) newOpts[idx].details = {};
                            newOpts[idx].details![val] = e.target.value;
                            setOptions(newOpts);
                          }}
                          className="w-full text-xs p-1 border border-gray-200 rounded outline-none text-gray-900 font-medium"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Navigation Buttons */}
      <div className="flex items-center justify-between pt-4">
        <button type="button" onClick={onBack} className="bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold px-6 py-3 rounded-lg transition-colors flex items-center space-x-2 cursor-pointer">
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        <button type="submit" disabled={loading} className="bg-teal-500 hover:bg-teal-600 disabled:opacity-50 text-white text-xs font-bold px-8 py-3 rounded-lg transition-colors shadow-sm cursor-pointer">
          {loading ? 'Saving Product...' : 'Submit Product'}
        </button>
      </div>
    </form>
  );
}