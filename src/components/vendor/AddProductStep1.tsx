// src/components/vendor/AddProductStep1.tsx
'use client';

import { useState } from 'react';
import { Upload, X } from 'lucide-react';

interface AddProductStep1Props {
  categories: any[];
  onNext: (formData: FormData) => void;
}

export default function AddProductStep1({ categories, onNext }: AddProductStep1Props) {
  const [productType, setProductType] = useState<'physical' | 'digital'>('physical');
  const [listingType, setListingType] = useState<'sale' | 'ordinary' | 'quote'>('sale');
  const [images, setImages] = useState<File[]>([]);
  const [mainImageIndex, setMainImageIndex] = useState<number>(0);
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setTitle(val);
    setSlug(val.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, ''));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files);
      setImages((prev) => [...prev, ...filesArray]);
    }
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
    if (mainImageIndex === index) setMainImageIndex(0);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    
    formData.append('product_type', productType);
    formData.append('listing_type', listingType);
    images.forEach((img) => {
      formData.append(`images`, img);
    });
    formData.append('main_image_index', mainImageIndex.toString());

    onNext(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-6xl mx-auto space-y-8 pb-20">
      {/* Progress Header */}
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-2xs text-center">
        <h2 className="text-xl font-black text-gray-900 mb-4">Add Product</h2>
        <div className="flex items-center justify-center max-w-md mx-auto">
          <div className="flex flex-col items-center">
            <div className="w-8 h-8 rounded-full bg-teal-500 text-white font-bold flex items-center justify-center text-xs">1</div>
            <span className="text-xs font-bold text-gray-900 mt-1">General Information</span>
          </div>
          <div className="flex-1 h-0.5 bg-gray-200 mx-4"></div>
          <div className="flex flex-col items-center opacity-40">
            <div className="w-8 h-8 rounded-full bg-gray-200 text-gray-700 font-bold flex items-center justify-center text-xs">2</div>
            <span className="text-xs font-medium text-gray-500 mt-1">Details</span>
          </div>
        </div>
      </div>

      {/* Images Section */}
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-2xs space-y-4">
        <h3 className="text-sm font-bold text-gray-900">Images</h3>
        
        <div className="border-2 border-dashed border-gray-200 rounded-xl p-8 text-center bg-gray-50/50 hover:bg-gray-50 transition-colors relative">
          <input 
            type="file" 
            multiple 
            accept="image/*" 
            onChange={handleImageUpload} 
            className="absolute inset-0 opacity-0 cursor-pointer"
          />
          <div className="flex flex-col items-center space-y-2">
            <Upload className="w-8 h-8 text-teal-500" />
            <p className="text-xs font-medium text-gray-600">
              Drag and drop images here or <span className="text-teal-600 font-bold underline">Browse Files</span>
            </p>
          </div>
        </div>

        {images.length > 0 && (
          <div className="flex flex-wrap gap-4 pt-2">
            {images.map((img, idx) => (
              <div key={idx} className="relative w-24 h-24 rounded-lg overflow-hidden border border-gray-200 bg-gray-100 group">
                <img src={URL.createObjectURL(img)} alt="Preview" className="w-full h-full object-cover" />
                {mainImageIndex === idx && (
                  <span className="absolute top-1 left-1 bg-teal-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">
                    main
                  </span>
                )}
                <button 
                  type="button" 
                  onClick={() => setMainImageIndex(idx)}
                  className="absolute bottom-1 left-1 right-1 bg-black/60 text-white text-[9px] font-medium py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  Set Main
                </button>
                <button 
                  type="button" 
                  onClick={() => removeImage(idx)}
                  className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-0.5"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}
        <p className="text-[11px] text-gray-400 italic">You can click on the "Main" button on the images to select the main image of your product</p>
      </div>

      {/* Product & Listing Type */}
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-2xs space-y-6">
        <div>
          <label className="text-sm font-bold text-gray-900 block mb-3">Product Type</label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className={`flex items-start space-x-3 p-4 rounded-xl border cursor-pointer ${productType === 'physical' ? 'border-teal-500 bg-teal-50/20' : 'border-gray-200'}`}>
              <input type="radio" checked={productType === 'physical'} onChange={() => setProductType('physical')} className="mt-1" />
              <div>
                <span className="text-xs font-bold text-gray-900 block">Physical</span>
                <span className="text-[11px] text-gray-500">A tangible product that you will ship to buyers</span>
              </div>
            </label>
            <label className={`flex items-start space-x-3 p-4 rounded-xl border cursor-pointer ${productType === 'digital' ? 'border-teal-500 bg-teal-50/20' : 'border-gray-200'}`}>
              <input type="radio" checked={productType === 'digital'} onChange={() => setProductType('digital')} className="mt-1" />
              <div>
                <span className="text-xs font-bold text-gray-900 block">Digital</span>
                <span className="text-[11px] text-gray-500">A digital file that buyers will download</span>
              </div>
            </label>
          </div>
        </div>

        <div>
          <label className="text-sm font-bold text-gray-900 block mb-3">Listing Type</label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <label className={`p-4 rounded-xl border cursor-pointer ${listingType === 'sale' ? 'border-teal-500 bg-teal-50/20' : 'border-gray-200'}`}>
              <input type="radio" checked={listingType === 'sale'} onChange={() => setListingType('sale')} className="mb-2" />
              <span className="text-xs font-bold text-gray-900 block">Add a Product for Sale</span>
              <span className="text-[10px] text-gray-500">Add a product to sell on the site</span>
            </label>
            <label className={`p-4 rounded-xl border cursor-pointer ${listingType === 'ordinary' ? 'border-teal-500 bg-teal-50/20' : 'border-gray-200'}`}>
              <input type="radio" checked={listingType === 'ordinary'} onChange={() => setListingType('ordinary')} className="mb-2" />
              <span className="text-xs font-bold text-gray-900 block">Ordinary Listing</span>
              <span className="text-[10px] text-gray-500">Add a product or service without buy option</span>
            </label>
            <label className={`p-4 rounded-xl border cursor-pointer ${listingType === 'quote' ? 'border-teal-500 bg-teal-50/20' : 'border-gray-200'}`}>
              <input type="radio" checked={listingType === 'quote'} onChange={() => setListingType('quote')} className="mb-2" />
              <span className="text-xs font-bold text-gray-900 block">Receive Quote Requests</span>
              <span className="text-[10px] text-gray-500">Add a product to get price requests from customers</span>
            </label>
          </div>
        </div>
      </div>

      {/* Category, Slug, Commission */}
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-2xs space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="text-xs font-bold text-gray-700 block mb-1">Category</label>
            <select name="category_id" required className="w-full text-xs p-2.5 border border-gray-300 rounded-lg outline-none bg-white text-gray-900">
              <option value="">Select Category</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-bold text-gray-700 block mb-1">Commission</label>
            <select name="commission" className="w-full text-xs p-2.5 border border-gray-300 rounded-lg outline-none bg-white text-gray-900">
              <option value="default">Default (10%)</option>
            </select>
          </div>
        </div>

        <div>
          <label className="text-xs font-bold text-gray-700 block mb-1">Slug</label>
          <input type="text" name="slug" value={slug} onChange={(e) => setSlug(e.target.value)} className="w-full text-xs p-2.5 border border-gray-300 rounded-lg outline-none bg-gray-50 text-gray-900" />
        </div>
      </div>

      {/* Title, Descriptions */}
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-2xs space-y-4">
        <div>
          <label className="text-xs font-bold text-gray-700 block mb-1">Title</label>
          <input type="text" name="title" value={title} onChange={handleTitleChange} required className="w-full text-xs p-2.5 border border-gray-300 rounded-lg outline-none text-gray-900" placeholder="Product title..." />
        </div>

        <div>
          <label className="text-xs font-bold text-gray-700 block mb-1">Short Description</label>
          <input type="text" name="short_description" className="w-full text-xs p-2.5 border border-gray-300 rounded-lg outline-none text-gray-900" placeholder="Brief summary..." />
        </div>

        <div>
          <label className="text-xs font-bold text-gray-700 block mb-1">Description</label>
          <textarea name="description" rows={6} className="w-full text-xs p-3 border border-gray-300 rounded-lg outline-none text-gray-900" placeholder="Detailed description..."></textarea>
        </div>

        <div className="flex justify-end pt-4">
          <button type="submit" className="bg-teal-500 hover:bg-teal-600 text-white text-xs font-bold px-6 py-3 rounded-lg transition-colors shadow-sm cursor-pointer">
            Save and Continue &rarr;
          </button>
        </div>
      </div>
    </form>
  );
}