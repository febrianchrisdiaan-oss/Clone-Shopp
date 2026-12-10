// src/app/vendor/products/bulk/page.tsx
'use client';

import { useState } from 'react';
import { handleBulkUpload } from '@/actions/bulk-product';
import { UploadCloud, FileText, Download, CheckCircle2 } from 'lucide-react';

export default function BulkProductUploadPage() {
  const [fileName, setFileName] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFileName(e.target.files[0].name);
    }
  };

  // Fungsi pengunduhan Template CSV langsung di browser
  const downloadTemplate = () => {
    const csvContent = 'title,description,price,stock,category_id,image_url\n"Contoh Produk","Deskripsi produk di sini",99.99,10,"","https://images.unsplash.com/photo-..."';
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'modesy_product_template.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Fungsi pengunduhan Contoh CSV
  const downloadExample = () => {
    const csvContent = 'title,description,price,stock,category_id,image_url\n"Wireless Mouse","Ergonomic wireless mouse",25.00,50,"","https://images.unsplash.com/photo-1527864550417-7fd91fc51a46"\n"Mechanical Keyboard","RGB mechanical gaming keyboard",75.50,20,"","https://images.unsplash.com/photo-1587829741301-dc798b83add3"';
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'modesy_product_example.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Kolom Kiri & Tengah: Form Bulk Upload */}
      <div className="lg:col-span-2 bg-white p-6 rounded-lg border border-gray-200 shadow-2xs space-y-6">
        <div>
          <h2 className="text-base font-bold text-gray-900 tracking-tight">Bulk Product Upload</h2>
          <p className="text-xs text-gray-500 mt-0.5">You can add your products with a CSV file from this section</p>
        </div>

        <form action={handleBulkUpload} className="space-y-5">
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1.5">Select Action</label>
            <select 
              name="action" 
              required
              className="w-full px-3 py-2 text-xs border border-gray-300 rounded focus:outline-none focus:border-teal-500 bg-white text-gray-900"
            >
              <option value="">Select</option>
              <option value="add_new">Add New Products</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1.5">Listing Type</label>
            <select 
              name="listing_type" 
              required
              className="w-full px-3 py-2 text-xs border border-gray-300 rounded focus:outline-none focus:border-teal-500 bg-white text-gray-900"
            >
              <option value="">Select</option>
              <option value="Standard">Standard Listing</option>
              <option value="Featured">Featured Listing</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1.5">Currency</label>
            <select 
              name="currency" 
              required
              className="w-full px-3 py-2 text-xs border border-gray-300 rounded focus:outline-none focus:border-teal-500 bg-white text-gray-900"
            >
              <option value="">Select</option>
              <option value="USD">USD ($)</option>
              <option value="IDR">IDR (Rp)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1.5">CSV File</label>
            <div className="relative border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-teal-500 transition-colors bg-gray-50/50">
              <input 
                type="file" 
                name="csv_file" 
                accept=".csv"
                required
                onChange={handleFileChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
              />
              <div className="flex flex-col items-center space-y-2 pointer-events-none">
                <UploadCloud className="w-8 h-8 text-gray-400" />
                {fileName ? (
                  <div className="flex items-center space-x-1.5 text-teal-600 font-semibold text-xs">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{fileName}</span>
                  </div>
                ) : (
                  <>
                    <p className="text-xs text-gray-600 font-medium">Drag and drop file here or</p>
                    <span className="bg-white border border-gray-300 px-3 py-1.5 rounded text-xs font-bold text-gray-700 shadow-2xs">
                      Browse Files
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button 
              type="submit" 
              className="bg-teal-500 hover:bg-teal-600 text-white text-xs font-bold px-6 py-2.5 rounded transition-colors shadow-sm"
            >
              Upload CSV
            </button>
          </div>
        </form>
      </div>

      {/* Kolom Kanan: Help Documents */}
      <div className="space-y-6">
        <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-2xs space-y-4">
          <div>
            <h3 className="text-base font-bold text-gray-900 tracking-tight">Help Documents</h3>
            <p className="text-xs text-gray-500 mt-0.5">You can use these documents to generate your CSV file</p>
          </div>

          <div className="space-y-3 pt-2">
            <button 
              onClick={downloadTemplate}
              className="w-full bg-teal-500 hover:bg-teal-600 text-white text-xs font-bold py-3 px-4 rounded transition-colors flex items-center justify-center space-x-2 shadow-sm"
            >
              <Download className="w-4 h-4" />
              <span>Download CSV Template</span>
            </button>

            <button 
              onClick={downloadExample}
              className="w-full bg-blue-500 hover:bg-blue-600 text-white text-xs font-bold py-3 px-4 rounded transition-colors flex items-center justify-center space-x-2 shadow-sm"
            >
              <FileText className="w-4 h-4" />
              <span>Download CSV Example</span>
            </button>

            <div className="w-full bg-gray-600 text-white text-xs font-bold py-3 px-4 rounded flex items-center justify-center space-x-2 cursor-default opacity-90">
              <span>Documentation</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}