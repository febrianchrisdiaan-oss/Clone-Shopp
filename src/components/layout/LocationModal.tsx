// src/components/layout/LocationModal.tsx
'use client';

import { useState, useEffect } from 'react';
import { MapPin, X } from 'lucide-react';

interface LocationModalProps {
  currentLocation: string;
  onSelectLocation: (location: string) => void;
}

export default function LocationModal({ currentLocation, onSelectLocation }: LocationModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState('Jordan');
  const [selectedState, setSelectedState] = useState("Ma'an");

  const locationsData: Record<string, string[]> = {
    'Jordan': ["Ma'an", 'Amman', 'Irbid', 'Zarqa'],
    'United States': ['Florida', 'California', 'New York', 'Texas'],
    'Indonesia': ['East Java', 'Jakarta', 'Central Java', 'Bali']
  };

  const countries = Object.keys(locationsData);
  const states = locationsData[selectedCountry] || [];

  // Ambil lokasi dari cookies saat pertama kali dimuat
  useEffect(() => {
    const match = document.cookie.match(new RegExp('(^| )selected_location=([^;]+)'));
    if (match) {
      onSelectLocation(decodeURIComponent(match[2]));
    }
  }, [onSelectLocation]);

  const handleApplyLocation = (e: React.FormEvent) => {
    e.preventDefault();
    const formattedLocation = `${selectedState}, ${selectedCountry}`;
    
    // Simpan ke cookies selama 30 hari
    document.cookie = `selected_location=${encodeURIComponent(formattedLocation)}; path=/; max-age=2592000`;
    
    onSelectLocation(formattedLocation);
    setIsOpen(false);
    window.location.reload(); // Refresh halaman agar state server & client selaras
  };

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className="flex items-center space-x-1 text-xs text-gray-600 hover:text-teal-600 cursor-pointer font-medium transition-colors"
      >
        <MapPin className="w-3.5 h-3.5 text-teal-500" />
        <span>{currentLocation || 'Location'}</span>
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h3 className="text-sm font-black text-gray-900">Select Location</h3>
              <button onClick={() => setIsOpen(false)} className="text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-100 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleApplyLocation} className="p-6 space-y-4">
              <p className="text-[11px] text-gray-500 text-center">Filter products by location</p>

              <div className="space-y-1">
                <select 
                  value={selectedCountry}
                  onChange={(e) => {
                    setSelectedCountry(e.target.value);
                    setSelectedState(locationsData[e.target.value][0]);
                  }}
                  className="w-full text-xs p-3 border border-gray-300 rounded-xl outline-none bg-white text-gray-900 font-medium focus:border-teal-500"
                >
                  {countries.map((country) => (
                    <option key={country} value={country}>{country}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <select 
                  value={selectedState}
                  onChange={(e) => setSelectedState(e.target.value)}
                  className="w-full text-xs p-3 border border-gray-300 rounded-xl outline-none bg-white text-gray-900 font-medium focus:border-teal-500"
                >
                  {states.map((state) => (
                    <option key={state} value={state}>{state}</option>
                  ))}
                </select>
              </div>

              <div className="pt-2">
                <button type="submit" className="w-full bg-teal-500 hover:bg-teal-600 text-white text-xs font-bold py-3 rounded-xl transition-colors shadow-sm cursor-pointer">
                  Select Location
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}