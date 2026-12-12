import React, { useState } from 'react';
import {
  LayoutDashboard,
  Package,
  PlusCircle,
  ShoppingBag,
  MessageSquare,
  Store,
  IndianRupee,
  Truck,
  Search,
  Calendar,
  Plus,
  Calculator,
  Mic,
  Layers,
} from 'lucide-react';
import DashboardShell from './DashboardShell';
import { RevenueChart, RegionDonutChart, MiniCalendar } from './DashboardWidgets';
import { FairShareCostBook, VoiceSetuAssistant } from './ProducerModules';
import { formatINR } from '../utils/pricing';
import ProductVisual from './ProductVisual';

export default function SellerDashboard({
  sellers,
  activeSellerId,
  setActiveSellerId,
  products,
  categories,
  orders,
  enquiries,
  rfqs = [],
  subOrders = [],
  costBook = [],
  onSaveCostSheet,
  onSubmitOffer,
  onAddProduct,
  onUpdateOrderStatus,
  onUpdateEnquiryStatus,
  onNavigateHome,
  onExportData,
}) {
  const approvedSellers = sellers.filter((s) => s.status === 'approved');
  const currentSeller =
    approvedSellers.find((s) => s.id === activeSellerId) || approvedSellers[0];

  const [activeSection, setActiveSection] = useState('overview');
  const [searchTerm, setSearchTerm] = useState('');

  // Add Product form state
  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState(categories[0]?.id || 'handicrafts');
  const [unit, setUnit] = useState('piece');
  const [stock, setStock] = useState(150);
  const [retailPrice, setRetailPrice] = useState(350);
  const [wholesalePrice, setWholesalePrice] = useState(240);
  const [minWholesaleQty, setMinWholesaleQty] = useState(20);
  const [superBulkPrice, setSuperBulkPrice] = useState(210);
  const [description, setDescription] = useState('');

  if (!currentSeller) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-slate-500">
        No approved sellers available.
      </div>
    );
  }

  const sellerProducts = products.filter((p) => p.sellerId === currentSeller.id);
  const sellerOrders = orders.filter((o) => o.sellerId === currentSeller.id);
  const sellerEnquiries = enquiries.filter((e) => e.sellerId === currentSeller.id);
  const totalEarnings = sellerOrders.reduce((sum, o) => sum + o.total, 0);

  const initials = currentSeller.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const sellerSubOrders = subOrders.filter((s) => s.sellerId === currentSeller.id);

  const menuItems = [
    { id: 'overview', label: 'Seller Overview', icon: LayoutDashboard },
    { id: 'rfqs', label: 'Buyer RFQs & Offers', icon: Layers, badge: rfqs.length },
    { id: 'suborders', label: 'Collective Sub-Orders', icon: ShoppingBag, badge: sellerSubOrders.length },
    { id: 'products', label: 'My Products & Tiers', icon: Package, badge: sellerProducts.length },
    { id: 'add-product', label: 'Add New Product', icon: PlusCircle },
    { id: 'costbook', label: 'FairShare CostBook', icon: Calculator },
    { id: 'voicesetu', label: 'VoiceSetu AI', icon: Mic },
    { id: 'orders', label: 'Retail/B2B Orders', icon: Truck, badge: sellerOrders.length },
    { id: 'enquiries', label: 'Wholesale Enquiries', icon: MessageSquare, badge: sellerEnquiries.length },
    { id: 'profile', label: 'Store Profile', icon: Store },
  ];

  const handleCreateProduct = (e) => {
    e.preventDefault();
    const cat = categories.find((c) => c.id === categoryId);
    const retail = Number(retailPrice);
    const wholesale = Number(wholesalePrice);
    const minBulk = Number(minWholesaleQty);
    const superBulk = Number(superBulkPrice);

    onAddProduct({
      id: `PROD-${Math.floor(100 + Math.random() * 900)}`,
      title,
      categoryId,
      sellerId: currentSeller.id,
      retailPrice: retail,
      wholesalePrice: wholesale,
      minWholesaleQty: minBulk,
      stock: Number(stock),
      unit,
      badge: 'NEW',
      rating: 5.0,
      reviewsCount: 1,
      visualType: cat?.visualType || 'bamboo',
      description:
        description ||
        `Direct from ${currentSeller.village}, ${currentSeller.state}. Crafted by ${currentSeller.name}.`,
      pricingTiers: [
        { minQty: 1, maxQty: Math.max(1, Math.floor(minBulk / 2) - 1), price: retail, label: 'Retail' },
        {
          minQty: Math.max(2, Math.floor(minBulk / 2)),
          maxQty: minBulk - 1,
          price: Math.round((retail + wholesale) / 2),
          label: 'Small Pack',
        },
        { minQty: minBulk, maxQty: minBulk * 2 + 9, price: wholesale, label: 'Wholesale' },
        { minQty: minBulk * 2 + 10, maxQty: null, price: superBulk, label: 'Super Bulk' },
      ],
    });
    setTitle('');
    setDescription('');
    setActiveSection('products');
  };

  const shippedCount = sellerOrders.filter((o) => o.status === 'Shipped' || o.status === 'Delivered').length;
  const packedCount = sellerOrders.filter((o) => o.status === 'Packed').length;
  const pendingCount = sellerOrders.filter((o) => o.status === 'Pending').length;
  const totalOrd = Math.max(sellerOrders.length, 1);

  return (
    <DashboardShell
      panelTitle="Seller Panel"
      panelSubtitle={currentSeller.shopName}
      menuItems={menuItems}
      activeSection={activeSection}
      setActiveSection={setActiveSection}
      profileName={currentSeller.name}
      profileRole={`SELLER · ${currentSeller.state}`}
      profileInitials={initials}
      onNavigateHome={onNavigateHome}
      onExportData={onExportData}
      extraHeaderAction={
        <select
          value={currentSeller.id}
          onChange={(e) => setActiveSellerId(e.target.value)}
          className="text-xs border border-slate-200 rounded-xl px-2.5 py-1.5 bg-slate-50 font-semibold outline-none cursor-pointer"
        >
          {approvedSellers.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name} ({s.state})
            </option>
          ))}
        </select>
      }
    >
      {activeSection === 'overview' && (
        <div className="space-y-5 animate-fade-up">
          {/* Subheader */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-extrabold text-slate-900">Seller Dashboard</h2>
              <p className="text-xs text-slate-500">
                {currentSeller.shopName} · {currentSeller.village}, {currentSeller.district}, {currentSeller.state}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-3 py-1.5">
                <Search className="w-3.5 h-3.5 text-slate-400" />
                <input
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search orders..."
                  className="text-xs outline-none w-36"
                />
              </div>
              <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-700">
                <Calendar className="w-3.5 h-3.5 text-slate-500" />
                <span>12-12-2026</span>
                <span className="bg-[#1B4332] text-white text-[10px] px-1.5 py-0.5 rounded-md">
                  Today
                </span>
              </div>
            </div>
          </div>

          <div className="grid xl:grid-cols-12 gap-5">
            <div className="xl:col-span-9 space-y-5">
              {/* Row 1: 4 KPI Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  {
                    icon: ShoppingBag,
                    pill: `${sellerOrders.length} Total`,
                    label: 'Orders Received',
                    value: sellerOrders.length,
                    sub: `${shippedCount} shipped · ${packedCount} packed`,
                  },
                  {
                    icon: Package,
                    pill: 'Live',
                    label: 'My Products',
                    value: sellerProducts.length,
                    sub: 'Dual-priced listings',
                  },
                  {
                    icon: IndianRupee,
                    pill: 'Verified',
                    label: 'Total Earnings',
                    value: formatINR(totalEarnings),
                    sub: 'Direct B2B + B2C payout',
                  },
                  {
                    icon: MessageSquare,
                    pill: `${sellerEnquiries.length} Open`,
                    label: 'Bulk Enquiries',
                    value: sellerEnquiries.length,
                    sub: 'Custom wholesale quotes',
                  },
                ].map((card) => {
                  const Icon = card.icon;
                  return (
                    <div
                      key={card.label}
                      className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-2xs card-hover"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <span className="w-8 h-8 rounded-xl bg-slate-900 text-white flex items-center justify-center">
                          <Icon className="w-4 h-4" />
                        </span>
                        <span className="text-[10px] font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full">
                          {card.pill}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 font-medium">{card.label}</div>
                      <div className="text-xl font-extrabold text-slate-900 mt-0.5">{card.value}</div>
                      <div className="text-[10px] text-slate-400 mt-1">{card.sub}</div>
                    </div>
                  );
                })}
              </div>

              {/* Row 2: Charts */}
              <div className="grid md:grid-cols-2 gap-4">
                <RevenueChart totalEarnings={totalEarnings} />
                <RegionDonutChart title="Buyer Demand by State" />
              </div>

              {/* Row 3: Order Fulfillment Bar */}
              <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-2xs card-hover space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-bold text-slate-900">
                    Order Fulfillment Status ({sellerOrders.length} orders)
                  </div>
                  <div className="flex items-center gap-4 text-[11px] font-semibold">
                    <span className="text-emerald-700">Shipped {shippedCount}</span>
                    <span className="text-amber-700">Packed {packedCount}</span>
                    <span className="text-slate-500">Pending {pendingCount}</span>
                  </div>
                </div>
                <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden flex">
                  <div className="bg-emerald-500 h-full" style={{ width: `${(shippedCount / totalOrd) * 100}%` }} />
                  <div className="bg-amber-500 h-full" style={{ width: `${(packedCount / totalOrd) * 100}%` }} />
                  <div className="bg-slate-400 h-full" style={{ width: `${(pendingCount / totalOrd) * 100}%` }} />
                </div>
              </div>
            </div>

            {/* Right Column: Calendar + Quick Actions */}
            <div className="xl:col-span-3 space-y-5">
              <MiniCalendar />

              <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-2xs card-hover space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-slate-900">Quick Actions</h3>
                  <button
                    onClick={() => setActiveSection('add-product')}
                    className="w-6 h-6 rounded-lg bg-[#1B4332] text-white flex items-center justify-center cursor-pointer"
                    title="Add Product"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
                <button
                  onClick={() => setActiveSection('add-product')}
                  className="w-full bg-[#1B4332] hover:bg-[#143326] text-white text-xs font-bold py-2.5 rounded-xl cursor-pointer transition-colors"
                >
                  + Add Dual-Priced Product
                </button>
                <div className="space-y-2 pt-1">
                  {sellerOrders.slice(0, 3).map((o) => (
                    <div key={o.id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs flex justify-between">
                      <div className="min-w-0">
                        <div className="font-bold text-slate-900 truncate">{o.buyerName}</div>
                        <div className="text-[10px] text-slate-500">{o.id} · {o.status}</div>
                      </div>
                      <span className="font-extrabold text-[#1B4332]">{formatINR(o.total)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeSection === 'products' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 animate-fade-up">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">My Products & Pricing Tiers</h2>
            <button
              onClick={() => setActiveSection('add-product')}
              className="bg-[#1B4332] text-white text-xs font-bold px-4 py-2 rounded-xl cursor-pointer"
            >
              + Add Product
            </button>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {sellerProducts.map((p) => (
              <div key={p.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex gap-3">
                <div className="w-16 h-16 rounded-lg overflow-hidden shrink-0">
                  <ProductVisual type={p.visualType} />
                </div>
                <div className="min-w-0 text-xs space-y-1">
                  <div className="font-bold text-slate-900 truncate">{p.title}</div>
                  <div className="text-slate-500">Stock: {p.stock} {p.unit}s</div>
                  <div className="flex gap-1.5 flex-wrap">
                    <span className="bg-white border border-slate-200 px-2 py-0.5 rounded font-semibold">
                      Retail {formatINR(p.retailPrice)}
                    </span>
                    <span className="bg-[#E8F3EC] text-[#1B4332] px-2 py-0.5 rounded font-bold">
                      Bulk {formatINR(p.wholesalePrice)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeSection === 'add-product' && (
        <form
          onSubmit={handleCreateProduct}
          className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 max-w-3xl animate-fade-up"
        >
          <h2 className="text-lg font-bold text-slate-900">
            Add Product with Automatic Dual Pricing
          </h2>
          <div className="grid sm:grid-cols-2 gap-4 text-xs">
            <div className="sm:col-span-2">
              <label className="font-semibold text-slate-700">Product Name</label>
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Handwoven Cane Serving Tray"
                className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-[#1B4332]"
              />
            </div>
            <div>
              <label className="font-semibold text-slate-700">Category</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl bg-white"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="font-semibold text-slate-700">Unit</label>
                <input
                  required
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700">Stock</label>
                <input
                  type="number"
                  required
                  min={1}
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>
            </div>
            <div>
              <label className="font-semibold text-slate-700">Retail Price (₹)</label>
              <input
                type="number"
                required
                min={1}
                value={retailPrice}
                onChange={(e) => setRetailPrice(e.target.value)}
                className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl font-bold"
              />
            </div>
            <div>
              <label className="font-semibold text-slate-700">Wholesale Price (₹)</label>
              <input
                type="number"
                required
                min={1}
                value={wholesalePrice}
                onChange={(e) => setWholesalePrice(e.target.value)}
                className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl font-bold text-[#1B4332]"
              />
            </div>
            <div>
              <label className="font-semibold text-slate-700">Min Wholesale Qty</label>
              <input
                type="number"
                required
                min={2}
                value={minWholesaleQty}
                onChange={(e) => setMinWholesaleQty(e.target.value)}
                className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="font-semibold text-slate-700">Super Bulk Price (₹)</label>
              <input
                type="number"
                required
                min={1}
                value={superBulkPrice}
                onChange={(e) => setSuperBulkPrice(e.target.value)}
                className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="font-semibold text-slate-700">Description</label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Craft materials, dimensions, and bulk packaging details..."
                className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl"
              />
            </div>
          </div>
          <button
            type="submit"
            className="bg-[#1B4332] hover:bg-[#143326] text-white font-bold text-xs px-6 py-2.5 rounded-xl cursor-pointer"
          >
            Publish Product to Storefront
          </button>
        </form>
      )}

      {activeSection === 'orders' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 animate-fade-up">
          <h2 className="text-lg font-bold text-slate-900">Incoming Orders & Delivery</h2>
          {sellerOrders.length === 0 ? (
            <p className="text-xs text-slate-500">No orders yet for this seller.</p>
          ) : (
            <div className="space-y-3">
              {sellerOrders.map((order) => (
                <div key={order.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div>
                    <div className="font-bold text-slate-900">{order.id} · {order.buyerName}</div>
                    <div className="text-slate-500">
                      {order.items.map((i) => `${i.title} × ${i.qty}`).join(', ')}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-extrabold text-[#1B4332]">{formatINR(order.total)}</span>
                    <select
                      value={order.status}
                      onChange={(e) => onUpdateOrderStatus(order.id, e.target.value)}
                      className="border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white font-semibold cursor-pointer"
                    >
                      {['Pending', 'Packed', 'Shipped', 'Delivered'].map((st) => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeSection === 'enquiries' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 animate-fade-up">
          <h2 className="text-lg font-bold text-slate-900">Wholesale Bulk Enquiries</h2>
          {sellerEnquiries.length === 0 ? (
            <p className="text-xs text-slate-500">No wholesale enquiries yet.</p>
          ) : (
            <div className="space-y-3">
              {sellerEnquiries.map((enq) => (
                <div key={enq.id} className="p-4 rounded-xl bg-amber-50/50 border border-amber-200 text-xs space-y-1.5">
                  <div className="flex justify-between font-bold">
                    <span>{enq.buyerName} · {enq.requestedQty} pcs</span>
                    <span>Target: {formatINR(enq.targetPrice)}/pc</span>
                  </div>
                  <p className="text-slate-600">{enq.message}</p>
                  <button
                    onClick={() => onUpdateEnquiryStatus(enq.id, 'Quote Accepted')}
                    className="bg-[#1B4332] text-white font-bold px-3 py-1.5 rounded-lg cursor-pointer"
                  >
                    {enq.status === 'Quote Accepted' ? 'Quote Accepted ✓' : 'Accept & Send Quote'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeSection === 'costbook' && (
        <FairShareCostBook costBook={costBook} onSaveCostSheet={onSaveCostSheet} />
      )}

      {activeSection === 'voicesetu' && (
        <VoiceSetuAssistant
          onDraftToProduct={(draft) => {
            onAddProduct({
              id: `PROD-${Math.floor(100 + Math.random() * 900)}`,
              title: draft.title,
              categoryId: 'handloom',
              sellerId: currentSeller.id,
              retailPrice: draft.retailPrice,
              wholesalePrice: draft.wholesalePrice,
              minWholesaleQty: 20,
              physicalStock: draft.physicalStock,
              reservedStock: 0,
              futureCapacity: 40,
              committedCapacity: 0,
              stock: draft.physicalStock,
              unit: 'piece',
              badge: 'VOICESETU DRAFT',
              rating: 5.0,
              reviewsCount: 1,
              visualType: 'saree',
              description: `Confirmed via VoiceSetu AI by ${currentSeller.name}.`,
              pricingTiers: [
                { minQty: 1, maxQty: 19, price: draft.retailPrice, label: 'Retail' },
                { minQty: 20, maxQty: null, price: draft.wholesalePrice, label: 'Wholesale' },
              ],
            });
            setActiveSection('products');
          }}
        />
      )}

      {activeSection === 'rfqs' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 animate-fade-up">
          <h2 className="text-lg font-bold text-slate-900">Open Buyer Requirements (RFQs)</h2>
          <div className="space-y-3">
            {rfqs.map((r) => (
              <div key={r.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap justify-between items-center gap-3 text-xs">
                <div>
                  <div className="font-bold text-slate-900">{r.id} · {r.title}</div>
                  <div className="text-slate-500">
                    Need {r.quantity} {r.unit}s · Target {formatINR(r.targetPrice)}/{r.unit} · {r.deliveryLocation}
                  </div>
                </div>
                {sellerProducts[0] && onSubmitOffer && (
                  <button
                    onClick={() =>
                      onSubmitOffer({
                        rfqId: r.id,
                        sellerId: currentSeller.id,
                        productId: sellerProducts[0].id,
                        readyQty: Math.min(25, sellerProducts[0].physicalStock ?? sellerProducts[0].stock),
                        futureQty: 25,
                        offeredQty: Math.min(25, sellerProducts[0].physicalStock ?? sellerProducts[0].stock) + 25,
                        ratePerUnit: sellerProducts[0].wholesalePrice,
                        dispatchDate: r.deadline,
                      })
                    }
                    className="bg-[#1B4332] text-white font-bold px-3.5 py-2 rounded-xl cursor-pointer"
                  >
                    Submit Offer ({formatINR(sellerProducts[0].wholesalePrice)}/{sellerProducts[0].unit})
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {activeSection === 'suborders' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 animate-fade-up">
          <h2 className="text-lg font-bold text-slate-900">Collective Supplier Sub-Orders</h2>
          {sellerSubOrders.length === 0 ? (
            <p className="text-xs text-slate-500">
              No collective sub-orders assigned yet. Confirm the 1,000-saree RFQ in the Procurement Desk to generate sub-orders.
            </p>
          ) : (
            <div className="space-y-3">
              {sellerSubOrders.map((sub) => (
                <div key={sub.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex justify-between items-center text-xs">
                  <div>
                    <div className="font-bold text-slate-900">{sub.id} (Main: {sub.mainOrderId})</div>
                    <div className="text-slate-500">
                      {sub.productTitle} · {sub.qty} {sub.unit}s ({sub.readyQty} ready + {sub.futureQty} future)
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-extrabold text-[#1B4332]">{formatINR(sub.lineTotal)}</div>
                    <div className="text-[11px] text-slate-600">{sub.status}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeSection === 'profile' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3 max-w-xl animate-fade-up text-xs">
          <h2 className="text-lg font-bold text-slate-900">Store Profile</h2>
          <div><strong>Shop Name:</strong> {currentSeller.shopName}</div>
          <div><strong>Artisan / Owner:</strong> {currentSeller.name}</div>
          <div><strong>Location:</strong> {currentSeller.village}, {currentSeller.district}, {currentSeller.state}</div>
          <div><strong>Story:</strong> {currentSeller.story}</div>
          <div><strong>Craft Process:</strong> {currentSeller.process}</div>
        </div>
      )}
    </DashboardShell>
  );
}
