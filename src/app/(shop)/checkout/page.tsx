// src/app/(shop)/checkout/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { processCheckout } from '@/actions/checkout';
import Link from 'next/link';
import { MapPin, AlertCircle, Truck, Store, Zap, Globe, CreditCard, Clock } from 'lucide-react';

export default function CheckoutPage() {
  const [cartItems, setCartItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeStep, setActiveStep] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [buyerLocation, setBuyerLocation] = useState('');
  const [shippingMethod, setShippingMethod] = useState('Standard Courier');
  const [shippingCost, setShippingCost] = useState(3.00);
  const [paymentMethod, setPaymentMethod] = useState('Bank Transfer');
  const [agreedTerms, setAgreedTerms] = useState(false);
  
  const [vendorShippingZones, setVendorShippingZones] = useState<any[]>([]);
  const [vendorDeliveryTimes, setVendorDeliveryTimes] = useState<any[]>([]);
  const [isPickupAllowed, setIsPickupAllowed] = useState(true);
  const [isInternational, setIsInternational] = useState(false);

  const supabase = createClient();

  useEffect(() => {
    async function loadCheckoutData() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setLoading(false);
        return;
      }

      // 1. Ambil data profil pembeli
      const { data: profData } = await supabase
        .from('profiles')
        .select('location, full_name, email')
        .eq('id', user.id)
        .single();

      const userLoc = profData?.location || 'Indonesia';
      setBuyerLocation(userLoc);

      // 2. Ambil data keranjang & analisis vendor
      const { data: rawCart } = await supabase
        .from('cart_items')
        .select('*')
        .eq('user_id', user.id);

      if (!rawCart || rawCart.length === 0) {
        setCartItems([]);
        setLoading(false);
        return;
      }

      const detailedItems = [];
      let pickupPossible = true;
      let internationalOrder = false;
      let fetchedZones: any[] = [];
      let fetchedTimes: any[] = [];

      for (const item of rawCart) {
        const { data: prod } = await supabase
          .from('products')
          .select('*')
          .eq('id', item.product_id)
          .single();

        if (prod) {
          let vendorName = 'Admin';
          let vendorLoc = 'Indonesia';

          if (prod.vendor_id) {
            const { data: prof } = await supabase
              .from('profiles')
              .select('store_name, username, location')
              .eq('id', prod.vendor_id)
              .single();
            if (prof) {
              vendorName = prof.store_name || prof.username || 'Admin';
              vendorLoc = prof.location || 'Indonesia';
            }

            // Ambil Shipping Zones dari vendor terkait
            const { data: zones } = await supabase
              .from('shipping_zones')
              .select('*')
              .eq('vendor_id', prod.vendor_id);
            if (zones) fetchedZones = [...fetchedZones, ...zones];

            // Ambil Shipping Delivery Times dari vendor terkait
            const { data: times } = await supabase
              .from('shipping_delivery_times')
              .select('*')
              .eq('vendor_id', prod.vendor_id);
            if (times) fetchedTimes = [...fetchedTimes, ...times];
          }

          const isCrossBorder = checkIsInternational(userLoc, vendorLoc);
          if (isCrossBorder) {
            internationalOrder = true;
            pickupPossible = false;
          } else {
            const isSameArea = checkSameArea(userLoc, vendorLoc);
            if (!isSameArea) {
              pickupPossible = false;
            }
          }

          detailedItems.push({
            ...item,
            products: {
              ...prod,
              profiles: { store_name: vendorName, location: vendorLoc }
            }
          });
        }
      }

      setVendorShippingZones(fetchedZones);
      setVendorDeliveryTimes(fetchedTimes);
      setIsInternational(internationalOrder);
      setIsPickupAllowed(pickupPossible);

      if (internationalOrder) {
        setShippingMethod('Standard International Airmail');
        setShippingCost(15.00);
        setPaymentMethod('PayPal');
      } else if (!pickupPossible) {
        setShippingMethod('Standard Courier');
        setShippingCost(3.00);
      }

      setCartItems(detailedItems);
      setLoading(false);
    }

    loadCheckoutData();
  }, [supabase]);

  const checkIsInternational = (buyer: string, vendor: string) => {
    const b = buyer.toLowerCase();
    const v = vendor.toLowerCase();
    const isBuyerUS = b.includes('united states') || b.includes('usa') || b.includes('america');
    const isVendorUS = v.includes('united states') || v.includes('usa') || v.includes('america');
    const isBuyerID = b.includes('indonesia');
    const isVendorID = v.includes('indonesia');

    if ((isBuyerUS && isVendorID) || (isBuyerID && isVendorUS)) return true;
    if (b.includes('malaysia') && v.includes('indonesia')) return true;
    return false;
  };

  const checkSameArea = (buyer: string, vendor: string) => {
    const b = buyer.toLowerCase();
    const v = vendor.toLowerCase();
    const islands = ['jawa', 'sumatera', 'kalimantan', 'sulawesi', 'papua', 'bali', 'maluku'];
    const buyerIsland = islands.find(i => b.includes(i));
    const vendorIsland = islands.find(i => v.includes(i));

    if (buyerIsland && vendorIsland && buyerIsland !== vendorIsland) return false;
    return true;
  };

  const subtotal = cartItems.reduce((acc, item) => acc + (Number(item.products?.price || 0) * item.quantity), 0);
  const tax = subtotal * 0.05; 
  const handlingFee = paymentMethod.includes('COD') ? 2.50 : 0; 
  const total = subtotal + tax + shippingCost + handlingFee;

  const handleShippingChange = (method: string, cost: number) => {
    setShippingMethod(method);
    setShippingCost(cost);
  };

  const handleConfirmPay = async () => {
    if (!agreedTerms) {
      setErrorMsg('Anda harus membaca dan menyetujui Terms & Conditions.');
      return;
    }

    setIsProcessing(true);
    setErrorMsg('');

    try {
      const formData = new FormData();
      formData.append('address', buyerLocation);
      formData.append('shipping_method', shippingMethod);
      formData.append('shipping_cost', shippingCost.toString());
      formData.append('payment_method', paymentMethod);

      const res = await processCheckout(formData);
      
      if (res && typeof res === 'object' && 'error' in res && res.error) {
        setErrorMsg(res.error as string);
        setIsProcessing(false);
      } else {
        window.location.href = '/checkout/success';
      }
    } catch (err: any) {
      console.error("Checkout Error:", err);
      setErrorMsg(err.message || 'Terjadi kesalahan saat memproses pesanan.');
      setIsProcessing(false);
    }
  };

  if (loading) return <div className="min-h-screen p-10 text-center text-gray-400 text-xs">Menyelaraskan zona logistik & metode pembayaran vendor...</div>;
  if (cartItems.length === 0) return <div className="min-h-screen p-10 text-center text-xs">Keranjang kosong. <Link href="/" className="text-teal-600 underline font-bold">Belanja dulu</Link></div>;

  return (
    <div className="bg-gray-50 min-h-screen pb-20 text-xs text-gray-800">
      <div className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        <div className="lg:col-span-2 space-y-6">
          <h1 className="text-xl font-black text-gray-900">Advanced Checkout & Vendor Logistics</h1>
          
          {errorMsg && <div className="bg-red-50 text-red-500 p-3 rounded-lg text-xs font-bold">{errorMsg}</div>}

          {/* STEP 1: SHIPPING */}
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-2xs">
            <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
              <h2 className="font-bold text-gray-900 text-sm">1. Shipping Information & Logistics</h2>
              {activeStep > 1 && (
                <button onClick={() => setActiveStep(1)} className="text-xs text-teal-600 font-semibold underline cursor-pointer">Edit</button>
              )}
            </div>
            
            {activeStep === 1 && (
              <div className="p-6 space-y-5">
                <div>
                  <h3 className="font-bold text-gray-700 mb-3 flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-teal-600" /> Alamat Tujuan Pengiriman (Profil Anda)
                  </h3>
                  <div className="border border-teal-500 bg-teal-50/20 rounded-xl p-4 flex items-start space-x-3">
                    <input type="radio" defaultChecked={true} className="mt-1 accent-teal-600" />
                    <div className="space-y-1">
                      <span className="font-bold text-gray-900 block text-sm">Primary Buyer Location</span>
                      <span className="text-gray-700 font-medium leading-relaxed block">{buyerLocation}</span>
                      <span className="text-[11px] text-gray-400 block pt-1">
                        Ubah alamat di <Link href="/profile" className="text-teal-600 underline font-bold">Halaman Profil</Link>.
                      </span>
                    </div>
                  </div>
                </div>

                {/* ESTIMASI WAKTU PENGIRIMAN DARI DATABASE VENDOR */}
                {vendorDeliveryTimes.length > 0 && (
                  <div className="bg-amber-50/60 border border-amber-200 p-3.5 rounded-xl space-y-1.5">
                    <div className="flex items-center gap-1.5 text-amber-800 font-bold">
                      <Clock className="w-4 h-4 text-amber-600" />
                      <span>Estimasi Waktu Pengiriman Toko:</span>
                    </div>
                    <ul className="list-disc list-inside text-amber-900/80 text-[11px] space-y-0.5">
                      {vendorDeliveryTimes.map((dt, idx) => (
                        <li key={dt.id || idx}>{dt.option_text}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="pt-4 border-t border-gray-100">
                  <h3 className="font-bold text-gray-700 mb-2">Available Shipping Methods (Vendor Configured)</h3>
                  
                  {isInternational && (
                    <div className="mb-4 bg-blue-50 border border-blue-200 p-3 rounded-xl flex items-start gap-2.5 text-blue-900 text-[11px]">
                      <Globe className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                      <span>
                        <strong>Lintas Negara (Cross-Border):</strong> Pengiriman antar negara terdeteksi. Kurir internasional diaktifkan.
                      </span>
                    </div>
                  )}

                  <div className="space-y-3">
                    {/* Render Berdasarkan Zona Pengiriman Vendor jika ada, atau fallback default */}
                    {!isInternational && isPickupAllowed && (
                      <label className={`border rounded-xl p-4 flex items-center justify-between cursor-pointer transition-colors ${shippingMethod === 'Local Pickup' ? 'border-teal-500 bg-teal-50/20' : 'border-gray-200'}`}>
                        <div className="flex items-center space-x-3">
                          <input type="radio" name="shipping" checked={shippingMethod === 'Local Pickup'} onChange={() => handleShippingChange('Local Pickup', 0)} className="accent-teal-600" />
                          <div>
                            <span className="font-bold text-gray-900 block flex items-center gap-1.5"><Store className="w-3.5 h-3.5 text-teal-600" /> Local Pickup (Ambil di Toko)</span>
                            <span className="text-[11px] text-gray-500">Bebas biaya (Wilayah sama)</span>
                          </div>
                        </div>
                        <span className="font-bold text-gray-800">$0</span>
                      </label>
                    )}

                    {!isInternational && (
                      <>
                        <label className={`border rounded-xl p-4 flex items-center justify-between cursor-pointer transition-colors ${shippingMethod === 'Standard Courier' ? 'border-teal-500 bg-teal-50/20' : 'border-gray-200'}`}>
                          <div className="flex items-center space-x-3">
                            <input type="radio" name="shipping" checked={shippingMethod === 'Standard Courier'} onChange={() => handleShippingChange('Standard Courier', 3.00)} className="accent-teal-600" />
                            <div>
                              <span className="font-bold text-gray-900 block flex items-center gap-1.5"><Truck className="w-3.5 h-3.5 text-teal-600" /> Standard Courier (Reguler)</span>
                              <span className="text-[11px] text-gray-500">Pengiriman domestik standar</span>
                            </div>
                          </div>
                          <span className="font-bold text-gray-800">$3.00</span>
                        </label>

                        <label className={`border rounded-xl p-4 flex items-center justify-between cursor-pointer transition-colors ${shippingMethod === 'Flat Rate' ? 'border-teal-500 bg-teal-50/20' : 'border-gray-200'}`}>
                          <div className="flex items-center space-x-3">
                            <input type="radio" name="shipping" checked={shippingMethod === 'Flat Rate'} onChange={() => handleShippingChange('Flat Rate', 5.00)} className="accent-teal-600" />
                            <div>
                              <span className="font-bold text-gray-900 block flex items-center gap-1.5"><Truck className="w-3.5 h-3.5 text-teal-600" /> Flat Rate Shipping</span>
                              <span className="text-[11px] text-gray-500">Tarif tetap kebijakan vendor</span>
                            </div>
                          </div>
                          <span className="font-bold text-gray-800">$5.00</span>
                        </label>
                      </>
                    )}

                    {isInternational && (
                      <label className={`border rounded-xl p-4 flex items-center justify-between cursor-pointer transition-colors ${shippingMethod === 'Standard International Airmail' ? 'border-teal-500 bg-teal-50/20' : 'border-gray-200'}`}>
                        <div className="flex items-center space-x-3">
                          <input type="radio" name="shipping" checked={shippingMethod === 'Standard International Airmail'} onChange={() => handleShippingChange('Standard International Airmail', 15.00)} className="accent-teal-600" />
                          <div>
                            <span className="font-bold text-gray-900 block flex items-center gap-1.5"><Globe className="w-3.5 h-3.5 text-blue-600" /> Standard International Airmail</span>
                            <span className="text-[11px] text-gray-500">Pengiriman udara lintas negara</span>
                          </div>
                        </div>
                        <span className="font-bold text-gray-800">$15.00</span>
                      </label>
                    )}
                  </div>
                </div>

                <div className="flex justify-end pt-4">
                  <button onClick={() => setActiveStep(2)} className="bg-teal-500 hover:bg-teal-600 text-white px-6 py-2.5 rounded-xl font-bold shadow-xs transition-colors cursor-pointer">
                    Continue to Payment Method &rarr;
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* STEP 2: PAYMENT METHOD */}
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-2xs">
            <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
              <h2 className="font-bold text-gray-900 text-sm">2. Payment Method</h2>
              {activeStep > 2 && (
                <button onClick={() => setActiveStep(2)} className="text-xs text-teal-600 font-semibold underline cursor-pointer">Edit</button>
              )}
            </div>
            
            {activeStep === 2 && (
              <div className="p-6 space-y-4">
                {!isInternational ? (
                  <label className={`border rounded-xl p-4 flex items-center justify-between cursor-pointer transition-colors ${paymentMethod.includes('COD') ? 'border-teal-500 bg-teal-50/20' : 'border-gray-200'}`}>
                    <div className="flex items-center space-x-3">
                      <input type="radio" name="payment_choice" checked={paymentMethod.includes('COD')} onChange={() => setPaymentMethod('COD (Cash on Delivery)')} className="accent-teal-600" />
                      <div>
                        <span className="font-bold text-gray-900 block">COD (Cash on Delivery - Bayar di Tempat)</span>
                        <span className="text-[10px] text-amber-600 font-medium">+ $2.50 Handling Fee</span>
                      </div>
                    </div>
                    <span className="bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full font-bold text-[10px]">DOMESTIC ONLY</span>
                  </label>
                ) : (
                  <div className="bg-gray-100 border border-gray-200 p-3.5 rounded-xl text-gray-500 text-[11px] flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-gray-400 shrink-0" />
                    <span><strong>COD Dinonaktifkan:</strong> Tidak tersedia untuk transaksi lintas negara.</span>
                  </div>
                )}

                <label className={`border rounded-xl p-4 flex items-center justify-between cursor-pointer transition-colors ${paymentMethod === 'PayPal' ? 'border-teal-500 bg-teal-50/20' : 'border-gray-200'}`}>
                  <div className="flex items-center space-x-3">
                    <input type="radio" name="payment_choice" checked={paymentMethod === 'PayPal'} onChange={() => setPaymentMethod('PayPal')} className="accent-teal-600" />
                    <div>
                      <span className="font-bold text-gray-900 block flex items-center gap-1.5"><Globe className="w-3.5 h-3.5 text-blue-600" /> PayPal Secure Checkout</span>
                      <span className="text-[10px] text-gray-500">Mendukung pembayaran global</span>
                    </div>
                  </div>
                  <span className="bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full font-bold text-[10px]">GLOBAL</span>
                </label>

                <label className={`border rounded-xl p-4 flex items-center justify-between cursor-pointer transition-colors ${paymentMethod === 'Credit Card' ? 'border-teal-500 bg-teal-50/20' : 'border-gray-200'}`}>
                  <div className="flex items-center space-x-3">
                    <input type="radio" name="payment_choice" checked={paymentMethod === 'Credit Card'} onChange={() => setPaymentMethod('Credit Card')} className="accent-teal-600" />
                    <div>
                      <span className="font-bold text-gray-900 block flex items-center gap-1.5"><CreditCard className="w-3.5 h-3.5 text-teal-600" /> Credit / Debit Card</span>
                      <span className="text-[10px] text-gray-500">Diproses secara terenkripsi aman</span>
                    </div>
                  </div>
                </label>

                <label className={`border rounded-xl p-4 flex items-center justify-between cursor-pointer transition-colors ${paymentMethod === 'Bank Transfer' ? 'border-teal-500 bg-teal-50/20' : 'border-gray-200'}`}>
                  <div className="flex items-center space-x-3">
                    <input type="radio" name="payment_choice" checked={paymentMethod === 'Bank Transfer'} onChange={() => setPaymentMethod('Bank Transfer')} className="accent-teal-600" />
                    <span className="font-bold text-gray-900">Direct Bank Transfer (Virtual Account)</span>
                  </div>
                </label>

                <div className="pt-3">
                  <label className="flex items-center space-x-2 text-gray-700 font-medium cursor-pointer">
                    <input type="checkbox" checked={agreedTerms} onChange={(e) => setAgreedTerms(e.target.checked)} className="rounded accent-teal-600 w-4 h-4" />
                    <span>I have read and agree to the <span className="text-teal-600 underline font-bold">Terms & Conditions</span></span>
                  </label>
                </div>

                <div className="flex justify-between items-center pt-4">
                  <button onClick={() => setActiveStep(1)} className="text-gray-500 underline cursor-pointer font-bold">Kembali</button>
                  <button onClick={() => setActiveStep(3)} className="bg-teal-500 hover:bg-teal-600 text-white px-6 py-2.5 rounded-xl font-bold shadow-xs transition-colors cursor-pointer">
                    Continue to Confirmation &rarr;
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* STEP 3: CONFIRMATION */}
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-2xs">
            <div className="p-4 bg-gray-50 border-b border-gray-200">
              <h2 className="font-bold text-gray-900 text-sm">3. Payment & Order Confirmation</h2>
            </div>
            
            {activeStep === 3 && (
              <div className="p-8 text-center space-y-4">
                <h3 className="font-black text-gray-900 text-base">Konfirmasi Pesanan Akhir</h3>
                <p className="text-xs text-gray-500 leading-relaxed">
                  Tujuan: <strong className="text-gray-800">{buyerLocation}</strong><br />
                  Kurir: <strong className="text-teal-600">{shippingMethod}</strong><br />
                  Metode Bayar: <strong className="text-gray-800">{paymentMethod}</strong><br />
                  Total Tagihan: <strong className="text-teal-600 text-sm">${total.toFixed(2)}</strong>
                </p>
                
                <button 
                  type="button"
                  onClick={handleConfirmPay}
                  disabled={isProcessing}
                  className="w-full max-w-sm mx-auto bg-amber-500 hover:bg-amber-600 text-white font-black py-3 px-6 rounded-xl shadow-md transition-colors cursor-pointer disabled:opacity-50 block"
                >
                  {isProcessing ? 'Memproses Gateway Pembayaran & Stok...' : 'Place Order Now'}
                </button>
              </div>
            )}
          </div>

        </div>

        {/* ORDER SUMMARY */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl border border-gray-200 p-6 sticky top-24 shadow-2xs">
            <h3 className="font-bold text-gray-900 border-b border-gray-100 pb-4 mb-4 text-xs">Order Summary ({cartItems.length})</h3>
            
            <div className="space-y-4 mb-6 max-h-[300px] overflow-y-auto">
              {cartItems.map((item) => (
                <div key={item.id} className="flex space-x-3">
                  <div className="w-14 h-14 bg-gray-100 rounded-lg overflow-hidden shrink-0 border border-gray-200">
                    <img src={item.products?.image_url} alt={item.products?.title} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 text-xs">
                    <p className="font-bold text-gray-900 line-clamp-2">{item.products?.title}</p>
                    <p className="text-[11px] text-teal-600 mt-0.5">Seller: {item.products?.profiles?.store_name || 'Admin'}</p>
                    <p className="text-[10px] text-gray-400">Lokasi Toko: {item.products?.profiles?.location || 'Indonesia'}</p>
                    <div className="flex justify-between mt-1 text-gray-500">
                      <span>Qty: {item.quantity}</span>
                      <span className="font-bold text-gray-900">${(Number(item.products?.price || 0) * item.quantity).toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-2.5 text-xs border-t border-gray-100 pt-4 text-gray-600">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-bold text-gray-900">${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Sale Tax (5%)</span>
                <span className="font-bold text-gray-900">${tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping ({shippingMethod})</span>
                <span className="font-bold text-gray-900">${shippingCost.toFixed(2)}</span>
              </div>
              {handlingFee > 0 && (
                <div className="flex justify-between text-amber-600 font-medium">
                  <span>COD Handling Fee</span>
                  <span>${handlingFee.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-gray-900 font-black text-sm pt-3 border-t border-gray-100 mt-2">
                <span>Total</span>
                <span className="text-teal-600 text-base">${total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}