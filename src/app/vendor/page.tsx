// src/app/vendor/page.tsx
import { createClient } from '@/lib/supabase/server';
import { ShoppingCart, Wallet, Package, Hourglass, Star, Eye } from 'lucide-react';
import Link from 'next/link';

export default async function AdminDashboardPage() {
  const supabase = await createClient();

  // 1. Ambil data user yang sedang login (Vendor)
  const { data: { user } } = await supabase.auth.getUser();
  const vendorId = user?.id;

  if (!vendorId) {
    return <div className="p-8 text-xs text-gray-500">Silakan login sebagai vendor terlebih dahulu.</div>;
  }

  // 2. Ambil semua produk milik vendor ini
  const { data: vendorProducts } = await supabase
    .from('products')
    .select('id, title, status')
    .eq('vendor_id', vendorId);

  const productIds = vendorProducts?.map(p => p.id) || [];

  // 3. Ambil data order_items dan orders yang mencakup produk milik vendor ini
  let salesData: any[] = [];
  let totalSalesCount = 0;
  let pendingSalesCount = 0;
  let activeSalesCount = 0;
  let completedSalesCount = 0;

  if (productIds.length > 0) {
    const { data: orderItems } = await supabase
      .from('order_items')
      .select('order_id, price, quantity')
      .in('product_id', productIds);

    const orderIds = Array.from(new Set(orderItems?.map(item => item.order_id) || []));

    if (orderIds.length > 0) {
      const { data: allOrders, count } = await supabase
        .from('orders')
        .select('*', { count: 'exact' })
        .in('id', orderIds)
        .order('created_at', { ascending: false });

      if (allOrders) {
        // Kategorisasikan status pesanan secara akurat
        pendingSalesCount = allOrders.filter(o => o.status === 'pending').length;
        activeSalesCount = allOrders.filter(o => ['handed_to_courier', 'in_transit'].includes(o.status)).length;
        completedSalesCount = allOrders.filter(o => ['delivered', 'completed'].includes(o.status)).length;
        totalSalesCount = count || allOrders.length;

        salesData = allOrders
          .filter(ord => ['delivered', 'completed'].includes(ord.status))
          .map(ord => {
            const itemsInOrder = orderItems?.filter(i => i.order_id === ord.id) || [];
            const orderSubtotal = itemsInOrder.reduce((sum, item) => sum + (Number(item.price) * item.quantity), 0);
            
            return {
              ...ord,
              total: orderSubtotal,
              payment_status: ord.payment_method || 'Paid'
            };
          });
      }
    }
  }

  const totalProductsCount = vendorProducts?.length || 0;
  const pendingProductsCount = vendorProducts?.filter(p => p.status === 'pending').length || 0;
  const totalBalance = salesData.reduce((acc, curr) => acc + (Number(curr.total) || 0), 0);

  // 4. Kalkulasi Dinamis Monthly Sales
  const currentYear = new Date().getFullYear();
  const monthlyTotals = Array(12).fill(0);

  salesData.forEach(sale => {
    const saleDate = new Date(sale.created_at);
    if (saleDate.getFullYear() === currentYear) {
      const monthIdx = saleDate.getMonth();
      monthlyTotals[monthIdx] += Number(sale.total) || 0;
    }
  });

  const maxRawValue = Math.max(...monthlyTotals, 10000);
  const maxSaleValue = Math.ceil(maxRawValue / 10000) * 10000 || 90000;
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  
  const svgWidth = 700;
  const svgHeight = 220;
  const paddingX = 40;
  const paddingY = 30;
  const chartWidth = svgWidth - paddingX * 2;
  const chartHeight = svgHeight - paddingY * 2;

  const points = monthlyTotals.map((val, idx) => {
    const x = paddingX + (idx / (monthlyTotals.length - 1)) * chartWidth;
    const y = svgHeight - paddingY - (val / maxSaleValue) * chartHeight;
    return { x, y, val };
  });

  let smoothLinePath = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const xc = (points[i].x + points[i + 1].x) / 2;
    const yc = (points[i].y + points[i + 1].y) / 2;
    smoothLinePath += ` Q ${points[i].x} ${points[i].y}, ${xc} ${yc}`;
  }
  smoothLinePath += ` T ${points[points.length - 1].x} ${points[points.length - 1].y}`;

  const smoothAreaPath = `${smoothLinePath} L ${svgWidth - paddingX} ${svgHeight - paddingY} L ${paddingX} ${svgHeight - paddingY} Z`;

  // Kalkulasi Derajat CSS Conic Gradient untuk 3 Status (Pending, Active/Courier, Completed)
  const totalDonut = totalSalesCount || 1;
  const pendingDeg = (pendingSalesCount / totalDonut) * 360;
  const activeDeg = pendingDeg + (activeSalesCount / totalDonut) * 360;

  // 5. Ambil Ulasan Terbaru
  let latestReviews: any[] = [];
  if (productIds.length > 0) {
    const { data: reviewsData } = await supabase
      .from('reviews')
      .select('id, comment, rating, created_at, product_id')
      .in('product_id', productIds)
      .order('created_at', { ascending: false })
      .limit(5);
    latestReviews = reviewsData || [];
  }

  const latestSales = salesData.slice(0, 5);

  return (
    <div className="space-y-6 text-xs text-gray-800">
      {/* Key metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <h3 className="text-2xl font-semibold text-gray-900 tracking-tight">{totalSalesCount}</h3>
            <p className="text-xs text-gray-400 font-medium">Total sales</p>
          </div>
          <div className="text-gray-200">
            <ShoppingCart className="w-7 h-7" strokeWidth={1.5} />
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <h3 className="text-2xl font-semibold text-gray-900 tracking-tight">${totalBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h3>
            <p className="text-xs text-gray-400 font-medium">Balance</p>
          </div>
          <div className="text-gray-200">
            <Wallet className="w-7 h-7" strokeWidth={1.5} />
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <h3 className="text-2xl font-semibold text-gray-900 tracking-tight">{totalProductsCount}</h3>
            <p className="text-xs text-gray-400 font-medium">Products</p>
          </div>
          <div className="text-gray-200">
            <Package className="w-7 h-7" strokeWidth={1.5} />
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <h3 className="text-2xl font-semibold text-gray-900 tracking-tight">{pendingProductsCount}</h3>
            <p className="text-xs text-gray-400 font-medium">Pending products</p>
          </div>
          <div className="text-gray-200">
            <Hourglass className="w-7 h-7" strokeWidth={1.5} />
          </div>
        </div>
      </div>

      {/* Charts: Sales Breakdown & Monthly sales */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Sales Breakdown (Donut Chart dengan 3 Status: Pending, Active, Completed) */}
        <div className="lg:col-span-5 bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-gray-100">
            <h4 className="text-sm font-medium text-gray-900">Sales Breakdown</h4>
            <div className="flex items-center space-x-3 text-gray-400 text-xs font-mono">
              <button className="hover:text-gray-600 transition-colors">−</button>
              <button className="hover:text-gray-600 transition-colors">×</button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 text-[11px]">
            <div className="flex items-center space-x-1.5">
              <span className="w-2.5 h-2.5 bg-amber-400 rounded-sm inline-block"></span>
              <span className="text-gray-600 font-medium">Pending ({pendingSalesCount})</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <span className="w-2.5 h-2.5 bg-[#14b8a6] rounded-sm inline-block"></span>
              <span className="text-gray-600 font-medium">Active ({activeSalesCount})</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <span className="w-2.5 h-2.5 bg-[#60a5fa] rounded-sm inline-block"></span>
              <span className="text-gray-600 font-medium">Completed ({completedSalesCount})</span>
            </div>
          </div>

          <div className="h-64 flex items-center justify-center relative py-2">
            <div 
              className="w-48 h-48 rounded-full relative shadow-inner flex items-center justify-center"
              style={{
                background: `conic-gradient(#f59e0b 0deg ${pendingDeg}deg, #14b8a6 ${pendingDeg}deg ${activeDeg}deg, #60a5fa ${activeDeg}deg 360deg)`
              }}
            >
              <div className="w-32 h-32 bg-white rounded-full flex flex-col items-center justify-center shadow-xs">
                <span className="text-base font-bold text-gray-900">{totalSalesCount}</span>
                <span className="text-[10px] text-gray-400 font-medium">Total Orders</span>
              </div>
            </div>
          </div>
        </div>

        {/* Monthly Sales Line Chart */}
        <div className="lg:col-span-7 bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-gray-100">
            <h4 className="text-sm font-medium text-gray-900">Monthly sales</h4>
            <div className="flex items-center space-x-3 text-gray-400 text-xs font-mono">
              <button className="hover:text-gray-600 transition-colors">−</button>
              <button className="hover:text-gray-600 transition-colors">×</button>
            </div>
          </div>

          <div className="flex items-center justify-end text-[11px]">
            <div className="flex items-center space-x-2">
              <span className="w-3 h-3 border border-[#14b8a6] bg-[#14b8a6]/10 rounded-sm inline-block"></span>
              <span className="text-gray-600 font-medium">Sales ({currentYear})</span>
            </div>
          </div>

          <div className="overflow-x-auto pb-2 scrollbar-thin">
            <div className="min-w-[600px] relative pt-2">
              <div className="relative h-60 flex">
                <div className="w-16 flex flex-col justify-between text-[10px] text-gray-400 pr-3 text-right select-none pb-6">
                  <span>${maxSaleValue.toLocaleString()}</span>
                  <span>${(maxSaleValue * 0.8).toLocaleString()}</span>
                  <span>${(maxSaleValue * 0.6).toLocaleString()}</span>
                  <span>${(maxSaleValue * 0.4).toLocaleString()}</span>
                  <span>${(maxSaleValue * 0.2).toLocaleString()}</span>
                  <span>$0</span>
                </div>

                <div className="flex-1 relative border-l border-b border-gray-200">
                  <div className="absolute inset-0 flex flex-col justify-between pointer-events-none pb-6">
                    {[...Array(6)].map((_, i) => (
                      <div key={i} className="w-full border-b border-gray-100"></div>
                    ))}
                  </div>

                  <svg className="absolute inset-0 w-full h-full overflow-visible" viewBox={`0 0 ${svgWidth} ${svgHeight}`}>
                    <path d={smoothAreaPath} fill="rgba(20, 184, 166, 0.1)" />
                    <path d={smoothLinePath} fill="none" stroke="#14b8a6" strokeWidth="2.5" />
                    {points.map((p, idx) => (
                      <circle key={idx} cx={p.x} cy={p.y} r="4" fill="#ffffff" stroke="#14b8a6" strokeWidth="2.5" />
                    ))}
                  </svg>
                </div>
              </div>

              <div className="ml-16 flex justify-between text-[11px] text-gray-500 font-medium pt-2 px-2 select-none">
                {monthNames.map((m) => (
                  <span key={m}>{m}</span>
                ))}
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Latest Reviews */}
      <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-gray-100">
          <h4 className="text-sm font-medium text-gray-900">Latest reviews</h4>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-gray-100 text-gray-400 font-medium">
                <th className="pb-3 font-medium">Id</th>
                <th className="pb-3 font-medium">Comment</th>
                <th className="pb-3 font-medium">Rating</th>
                <th className="pb-3 font-medium">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {latestReviews && latestReviews.length > 0 ? (
                latestReviews.map((review: any) => (
                  <tr key={review.id} className="hover:bg-gray-50/70 transition-colors">
                    <td className="py-3 font-medium text-gray-700">#{review.id.toString().slice(0, 5)}</td>
                    <td className="py-3 text-gray-500">
                      <p className="line-clamp-2">{review.comment}</p>
                    </td>
                    <td className="py-3 text-amber-500 font-bold">{review.rating} ★</td>
                    <td className="py-3 text-gray-400">{new Date(review.created_at).toLocaleString()}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-gray-300">No data available in table</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Latest Sales */}
      <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-gray-100">
          <h4 className="text-sm font-medium text-gray-900">Latest sales (Selesai)</h4>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-gray-100 text-gray-400 font-medium">
                <th className="pb-3 font-medium">Sale ID</th>
                <th className="pb-3 font-medium">Total Amount</th>
                <th className="pb-3 font-medium">Status</th>
                <th className="pb-3 font-medium">Date</th>
                <th className="pb-3 font-medium text-right">Options</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {latestSales && latestSales.length > 0 ? (
                latestSales.map((sale: any) => (
                  <tr key={sale.id} className="hover:bg-gray-50/70 transition-colors">
                    <td className="py-3 font-medium text-teal-600">#{sale.id.toString().slice(0, 5)}</td>
                    <td className="py-3 font-bold text-gray-900">${Number(sale.total || 0).toFixed(2)}</td>
                    <td className="py-3 text-emerald-600 font-bold uppercase">{sale.status}</td>
                    <td className="py-3 text-gray-400">{new Date(sale.created_at).toLocaleString()}</td>
                    <td className="py-3 text-right">
                      <Link href={`/vendor/orders`} className="border border-teal-200 text-teal-700 hover:bg-teal-50 px-3 py-1 rounded-md font-medium text-[11px] inline-flex items-center space-x-1 transition-colors">
                        <Eye className="w-3 h-3" strokeWidth={1.5} />
                        <span>Kelola Pesanan</span>
                      </Link>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-gray-300">Belum ada data penjualan yang selesai.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}