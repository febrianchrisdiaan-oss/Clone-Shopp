// src/components/layout/MobileHeader.tsx
'use client';

import { Search, ShoppingCart, Heart, ChevronDown, User, Layers, Wallet, ShoppingBasket, Tag, MessageSquare, LogOut, Truck } from 'lucide-react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { useEffect, useState, useRef } from 'react';
import MobileMenuButton from './MobileMenuButton';
import { logout } from '@/actions/auth-actions';
import LocationModal from './LocationModal';
import LoginModal from '@/components/auth/LoginModal';
import RegisterModal from '@/components/auth/RegisterModal';

interface MobileHeaderProps {
  initialUser?: any;
  initialProfile?: any;
}

export default function MobileHeader({ initialUser = null, initialProfile = null }: MobileHeaderProps) {
  const [user, setUser] = useState<any>(initialUser);
  const [profile, setProfile] = useState<any>(initialProfile);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [currentLocation, setCurrentLocation] = useState(initialProfile?.location || 'Location');
  const [unreadMessagesCount, setUnreadMessagesCount] = useState(0);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const supabase = createClient();

  useEffect(() => {
    let isMounted = true;

    async function fetchProfileData(userId: string) {
      try {
        const { data: profileData } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', userId)
          .single();
          
        if (profileData && isMounted) {
          setProfile(profileData);
          if (profileData.location) {
            setCurrentLocation(profileData.location);
          }
        }

        const { count } = await supabase
          .from('messages')
          .select('*', { count: 'exact', head: true })
          .eq('receiver_id', userId)
          .eq('is_read', false);
        
        if (count !== null && isMounted) {
          setUnreadMessagesCount(count);
        }
      } catch (err) {
        // Abaikan
      }
    }

    async function checkSession() {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          if (isMounted) setUser(session.user);
          await fetchProfileData(session.user.id);
          return true;
        }

        const { data: { user: authUser } } = await supabase.auth.getUser();
        if (authUser) {
          if (isMounted) setUser(authUser);
          await fetchProfileData(authUser.id);
          return true;
        }
      } catch (e) {}
      return false;
    }

    checkSession();

    let attempts = 0;
    const interval = setInterval(async () => {
      attempts++;
      const success = await checkSession();
      if (success || attempts >= 7) {
        clearInterval(interval);
      }
    }, 400);

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        if (isMounted) setUser(session.user);
        await fetchProfileData(session.user.id);
      } else if (event === 'SIGNED_OUT') {
        if (isMounted) {
          setUser(null);
          setProfile(null);
          setUnreadMessagesCount(0);
        }
      }
    });

    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      isMounted = false;
      clearInterval(interval);
      subscription.unsubscribe();
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [supabase]);

  return (
    <>
      <header className="sticky top-0 z-50 bg-white border-b border-gray-200">
        {/* 1. TOP BAR */}
        <div className="border-b border-gray-100 text-[12px] text-gray-600 py-2 px-4 hidden md:block">
          <div className="max-w-7xl mx-auto flex justify-between items-center">
            <div className="flex items-center space-x-6">
              <Link href="/contact" className="hover:text-teal-600 transition-colors">Contact</Link>
              <Link href="/sell" className="hover:text-teal-600 transition-colors">Sell on Modesy</Link>
            </div>
            <div className="flex items-center space-x-6">
              <LocationModal 
                currentLocation={currentLocation} 
                onSelectLocation={(loc) => setCurrentLocation(loc)} 
              />

              <div className="flex items-center space-x-1 cursor-pointer hover:text-teal-600">
                <span>USD ($)</span>
                <ChevronDown className="w-3 h-3 text-gray-400" />
              </div>
              <div className="flex items-center space-x-1 cursor-pointer hover:text-teal-600">
                <span className="text-sm">🇺🇸</span>
                <span>English</span>
                <ChevronDown className="w-3 h-3 text-gray-400" />
              </div>

              {!user ? (
                <div>
                  <button 
                    onClick={() => setIsLoginModalOpen(true)} 
                    className="hover:text-teal-600 bg-transparent border-none cursor-pointer p-0 text-[12px] font-semibold"
                  >
                    Login
                  </button>
                  <span className="mx-1.5 text-gray-300">/</span>
                  <button 
                    onClick={() => setIsRegisterModalOpen(true)} 
                    className="hover:text-teal-600 bg-transparent border-none cursor-pointer p-0 text-[12px] font-semibold"
                  >
                    Register
                  </button>
                </div>
              ) : (
                <span className="font-bold text-teal-600">
                  Hi, {profile?.full_name || profile?.username || profile?.email || 'User'}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* 2. MAIN HEADER */}
        <div className="max-w-7xl mx-auto px-4 py-3.5 flex items-center justify-between gap-6">
          <div className="flex items-center space-x-3">
            <MobileMenuButton />
            <Link href="/" className="text-2xl sm:text-3xl font-extrabold tracking-tight text-gray-900">
              Modes<span className="text-[#00B4D8]">y</span>
            </Link>
          </div>

          {/* Kotak Pencarian */}
          <div className="hidden md:flex flex-grow max-w-2xl items-center border border-gray-300 rounded-lg overflow-hidden bg-gray-50/50">
            <input 
              type="text" 
              placeholder="Search for products, categories or brands" 
              className="w-full px-4 py-2.5 text-xs sm:text-sm outline-none bg-transparent text-gray-800"
            />
            <button className="px-4 py-2.5 text-gray-500 hover:text-gray-800 cursor-pointer">
              <Search className="w-5 h-5" />
            </button>
          </div>

          {/* Tombol Aksi Kanan */}
          <div className="flex items-center space-x-4 sm:space-x-6">
            <Link href="/cart" className="flex items-center space-x-1.5 text-gray-700 hover:text-teal-600">
              <ShoppingCart className="w-5 h-5" />
              <span className="text-xs sm:text-sm font-medium hidden sm:inline">Cart</span>
            </Link>

            <Link href="/wishlist" className="flex items-center space-x-1.5 text-gray-700 hover:text-teal-600">
              <Heart className="w-5 h-5" />
              <span className="text-xs sm:text-sm font-medium hidden sm:inline">Wishlist</span>
            </Link>

            {/* DROPDOWN AKUN / TOMBOL LOGIN & REGISTER */}
            {user ? (
              <div className="relative" ref={dropdownRef}>
                <button 
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className="flex items-center space-x-2 py-1 cursor-pointer focus:outline-none"
                >
                  <img 
                    src={profile?.avatar_url || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30'} 
                    alt="Avatar" 
                    className="w-8 h-8 rounded-full object-cover border border-gray-200"
                  />
                  <span className="text-xs sm:text-sm font-bold text-gray-800 hidden md:inline">
                    {profile?.full_name || profile?.username || 'Account'}
                  </span>
                  <ChevronDown className={`w-3 h-3 text-gray-500 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {isDropdownOpen && (
                  <div className="absolute right-0 top-full mt-2 w-56 bg-white border border-gray-100 shadow-xl rounded-lg z-50 overflow-hidden text-xs font-medium text-gray-600">
                    
                    {(profile?.role === 'vendor' || profile?.role === 'super_admin') && (
                      <>
                        <Link href="/vendor" onClick={() => setIsDropdownOpen(false)} className="flex items-center px-4 py-3 hover:bg-gray-50 border-b border-gray-100">
                          <Layers className="w-4 h-4 mr-3 text-gray-400" /> Dashboard Panel
                        </Link>
                        <Link href="/vendor/orders" onClick={() => setIsDropdownOpen(false)} className="flex items-center px-4 py-3 hover:bg-gray-50 border-b border-gray-100">
                          <Truck className="w-4 h-4 mr-3 text-teal-600" /> Kelola Pesanan Toko
                        </Link>
                      </>
                    )}

                    {profile?.role === 'courier' && (
                      <Link href="/courier/orders" onClick={() => setIsDropdownOpen(false)} className="flex items-center px-4 py-3 hover:bg-gray-50 border-b border-gray-100">
                        <Truck className="w-4 h-4 mr-3 text-blue-600" /> Dashboard Ekspedisi
                      </Link>
                    )}
                    
                    <Link href="/profile" onClick={() => setIsDropdownOpen(false)} className="flex items-center px-4 py-3 hover:bg-gray-50">
                      <User className="w-4 h-4 mr-3 text-gray-400" /> Profile
                    </Link>

                    <Link href="/wallet" onClick={() => setIsDropdownOpen(false)} className="flex items-center px-4 py-3 hover:bg-gray-50">
                      <Wallet className="w-4 h-4 mr-3 text-gray-400" /> Wallet
                    </Link>

                    <Link href="/orders" onClick={() => setIsDropdownOpen(false)} className="flex items-center px-4 py-3 hover:bg-gray-50">
                      <ShoppingBasket className="w-4 h-4 mr-3 text-gray-400" /> Orders
                    </Link>

                    <Link href="/my-coupons" onClick={() => setIsDropdownOpen(false)} className="flex items-center px-4 py-3 hover:bg-gray-50">
                      <Tag className="w-4 h-4 mr-3 text-gray-400" /> My Coupons
                    </Link>

                    <Link href="/messages" onClick={() => setIsDropdownOpen(false)} className="flex items-center justify-between px-4 py-3 hover:bg-gray-50 border-b border-gray-100">
                      <div className="flex items-center">
                        <MessageSquare className="w-4 h-4 mr-3 text-gray-400" /> Messages
                      </div>
                      {unreadMessagesCount > 0 && (
                        <span className="bg-red-500 text-white font-bold text-[10px] px-1.5 py-0.5 rounded-full">
                          {unreadMessagesCount}
                        </span>
                      )}
                    </Link>

                    <form action={logout}>
                      <button type="submit" className="w-full flex items-center px-4 py-3 hover:bg-gray-50 text-left text-red-600 cursor-pointer">
                        <LogOut className="w-4 h-4 mr-3 text-red-500" /> Logout
                      </button>
                    </form>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-x-1.5">
                <button 
                  onClick={() => setIsLoginModalOpen(true)} 
                  className="text-xs sm:text-sm font-bold text-gray-700 hover:text-teal-600 bg-transparent border-none cursor-pointer"
                >
                  Login
                </button>
                <span className="text-gray-300">/</span>
                <button 
                  onClick={() => setIsRegisterModalOpen(true)} 
                  className="text-xs sm:text-sm font-bold text-gray-700 hover:text-teal-600 bg-transparent border-none cursor-pointer"
                >
                  Register
                </button>
              </div>
            )}

            <Link 
              href="/sell" 
              className="bg-[#00B4D8] hover:bg-[#0096B4] text-white text-xs sm:text-sm font-semibold px-5 py-2.5 rounded-md shadow-2xs"
            >
              Sell Now
            </Link>
          </div>
        </div>
      </header>

      {/* RENDER MODAL LOGIN & REGISTER DI ATAS LANDING PAGE */}
      <LoginModal 
        isOpen={isLoginModalOpen} 
        onClose={() => setIsLoginModalOpen(false)} 
        onSwitchToRegister={() => {
          setIsLoginModalOpen(false);
          setIsRegisterModalOpen(true);
        }}
      />
      <RegisterModal 
        isOpen={isRegisterModalOpen} 
        onClose={() => setIsRegisterModalOpen(false)} 
        onSwitchToLogin={() => {
          setIsRegisterModalOpen(false);
          setIsLoginModalOpen(true);
        }}
      />
    </>
  );
}