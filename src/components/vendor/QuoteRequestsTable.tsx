// src/components/vendor/QuoteRequestsTable.tsx
'use client';

import { useState } from 'react';
import { Filter, ChevronDown, Trash2 } from 'lucide-react';
import { deleteQuoteRequest } from '@/actions/quote-actions';

interface QuoteTableProps {
  initialQuotes: any[];
}

export default function QuoteRequestsTable({ initialQuotes }: QuoteTableProps) {
  const [quotes, setQuotes] = useState(initialQuotes);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const handleDelete = async (id: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus permintaan penawaran ini?')) {
      await deleteQuoteRequest(id);
      setQuotes(quotes.filter((q) => q.id !== id));
      setActiveDropdown(null);
    }
  };

  const filteredQuotes = quotes.filter((q) => {
    const matchesSearch = q.product_title?.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          q.quote_number?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'All' || q.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-2 border-b border-gray-200">
        <h1 className="text-lg font-black text-gray-900 tracking-tight">Quote Requests</h1>
      </div>

      {/* Filter & Search Bar Sesuai Gambar */}
      <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-2xs flex flex-wrap items-center gap-4">
        <div className="w-48">
          <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Status</label>
          <select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full px-2.5 py-1.5 text-xs border border-gray-300 rounded bg-white text-gray-800"
          >
            <option value="All">All</option>
            <option value="Completed">Completed</option>
            <option value="Pending">Pending</option>
          </select>
        </div>

        <div className="w-64">
          <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Search</label>
          <div className="flex space-x-1">
            <input 
              type="text" 
              placeholder="Search" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs border border-gray-300 rounded focus:outline-none focus:border-teal-500"
            />
            <button className="bg-indigo-700 hover:bg-indigo-800 text-white px-3 py-1.5 rounded text-xs font-bold transition-colors flex items-center space-x-1">
              <Filter className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Tabel Quote Requests */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto min-h-[250px]">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-gray-100 text-gray-400 font-semibold bg-gray-50/50">
                <th className="p-3.5">Quote</th>
                <th className="p-3.5">Product</th>
                <th className="p-3.5">Buyer</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5">Seller&apos;s Bid</th>
                <th className="p-3.5">Updated</th>
                <th className="p-3.5">Date</th>
                <th className="p-3.5 text-right">Options</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredQuotes && filteredQuotes.length > 0 ? (
                filteredQuotes.map((quote: any) => (
                  <tr key={quote.id} className="hover:bg-gray-50">
                    <td className="p-3.5 font-bold text-gray-900">{quote.quote_number}</td>
                    <td className="p-3.5 flex items-start space-x-3">
                      <img 
                        src={quote.product_image || 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518'} 
                        alt={quote.product_title} 
                        className="w-12 h-12 object-cover rounded border border-gray-200 flex-shrink-0" 
                      />
                      <div className="space-y-0.5">
                        <p className="font-bold text-gray-900">{quote.product_title}</p>
                        {quote.product_color && <p className="text-[11px] text-gray-600"><strong>Color:</strong> {quote.product_color}</p>}
                        {quote.product_sku && <p className="text-[11px] text-gray-600"><strong>SKU:</strong> {quote.product_sku}</p>}
                        <p className="text-[11px] text-gray-600"><strong>Quantity:</strong> {quote.quantity}</p>
                      </div>
                    </td>
                    <td className="p-3.5 text-gray-800 font-medium">{quote.buyer_name}</td>
                    <td className="p-3.5">
                      <span className="px-2.5 py-1 rounded text-[10px] font-bold text-white bg-indigo-600">
                        {quote.status}
                      </span>
                    </td>
                    <td className="p-3.5">
                      <span className="px-2.5 py-1 rounded text-[10px] font-bold text-white bg-teal-600">
                        ${quote.seller_bid}
                      </span>
                    </td>
                    <td className="p-3.5 text-gray-500">
                      {quote.updated_at ? new Date(quote.updated_at).toLocaleDateString() : '1 month ago'}
                    </td>
                    <td className="p-3.5 text-gray-500">
                      {quote.created_at ? new Date(quote.created_at).toISOString().replace('T', ' / ').slice(0, 16) : ''}
                    </td>
                    <td className="p-3.5 text-right relative">
                      {/* Dropdown Select an option Sesuai Gambar */}
                      <div className="inline-block relative">
                        <button 
                          onClick={() => setActiveDropdown(activeDropdown === quote.id ? null : quote.id)}
                          className="bg-indigo-700 hover:bg-indigo-800 text-white text-[11px] font-semibold px-3 py-1.5 rounded flex items-center space-x-1.5 transition-colors shadow-sm"
                        >
                          <span>Select an option</span>
                          <ChevronDown className="w-3 h-3" />
                        </button>

                        {activeDropdown === quote.id && (
                          <div className="absolute right-0 mt-1 w-36 bg-white border border-gray-200 rounded-lg shadow-lg z-20 py-1 text-left">
                            <button 
                              onClick={() => handleDelete(quote.id)}
                              className="w-full px-4 py-2 text-xs text-red-600 hover:bg-red-50 flex items-center space-x-2 font-medium"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Delete</span>
                            </button>
                          </div>
                        )}
                      </div>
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
        Number of Entries: <span className="font-bold text-gray-800">{filteredQuotes.length}</span>
      </div>
    </div>
  );
}