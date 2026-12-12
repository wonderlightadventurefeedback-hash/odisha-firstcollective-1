import React, { useState } from 'react';
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Store,
  IndianRupee,
  Truck,
  Calculator,
  Mic,
  Plus,
  X,
  Layers,
  ArrowUpRight,
} from 'lucide-react';
import DashboardShell from './DashboardShell';
import { RevenueChart } from './DashboardWidgets';
import { FairShareCostBook, VoiceSetuAssistant } from './ProducerModules';
import { formatINR } from '../utils/pricing';
import ProductVisual from './ProductVisual';
import AddProductForm from './AddProductForm';

export default function SellerDashboard({
  sellers,
  activeSellerId,
  setActiveSellerId,
  products,
  categories,
  orders,
  subOrders = [],
  costBook = [],
  onSaveCostSheet,
  onAddProduct,
  onUpdateOrderStatus,
  onUpdateSubOrderStatus,
  onNavigateHome,
  onExportData,
}) {
  const approvedSellers = sellers.filter((s) => s.status === 'approved');
  const currentSeller =
    approvedSellers.find((s) => s.id === activeSellerId) ||
    approvedSellers[0] || {
      id: activeSellerId || 'SEL-DIRECT',
      name: 'Seller Account',
      shopName: 'Rural Producer Store',
      village: '',
      district: '',
      state: 'Odisha',
      story: 'Direct rural producer.',
      process: 'Handcrafted.',
    };

  const [activeSection, setActiveSection] = useState('overview');
  const [showAddModal, setShowAddModal] = useState(false);

  const sellerProducts = products.filter((p) => p.sellerId === currentSeller.id);
  const sellerOrders = orders.filter((o) => o.sellerId === currentSeller.id);
  const sellerRetailOrders = sellerOrders.filter((o) => !o.buyerType?.includes('B2B'));
  const sellerB2BOrders = sellerOrders.filter((o) => o.buyerType?.includes('B2B'));
  const sellerSubOrders = subOrders.filter((s) => s.sellerId === currentSeller.id);
  const totalBulkCount = sellerSubOrders.length + sellerB2BOrders.length;
  const totalEarnings =
    sellerOrders.reduce((sum, o) => sum + Number(o.total || 0), 0) +
    sellerSubOrders.reduce((sum, s) => sum + Number(s.lineTotal || 0), 0);

  const initials = (currentSeller.name || 'S')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const menuItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'products', label: 'All Products', icon: Package, badge: sellerProducts.length },
    { id: 'bulk-orders', label: 'Bulk Orders', icon: Layers, badge: totalBulkCount },
    { id: 'orders', label: 'Retail Orders', icon: Truck, badge: sellerRetailOrders.length },
    { id: 'costbook', label: 'FairShare CostBook', icon: Calculator },
    { id: 'voicesetu', label: 'VoiceSetu AI', icon: Mic },
    { id: 'profile', label: 'Store Profile', icon: Store },
  ];

  return (
    <DashboardShell
      panelTitle="Seller Panel"
      panelSubtitle={currentSeller.shopName}
      menuItems={menuItems}
      activeSection={activeSection}
      setActiveSection={setActiveSection}
      profileName={currentSeller.name}
      profileRole={`SELLER · ${currentSeller.state || 'Odisha'}`}
      profileInitials={initials}
      onNavigateHome={onNavigateHome}
      onExportData={onExportData}
      extraHeaderAction={
        approvedSellers.length > 1 && (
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
        )
      }
    >
      {/* Minimal Overview */}
      {activeSection === 'overview' && (
        <div className="space-y-5 animate-fade-up">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-extrabold text-slate-900">Seller Overview</h2>
              <p className="text-xs text-slate-500">
                {currentSeller.shopName} · {currentSeller.state}
              </p>
            </div>
            <button
              onClick={() => {
                setActiveSection('products');
                setShowAddModal(true);
              }}
              className="bg-[#1B4332] hover:bg-[#143326] text-white text-xs font-bold px-4 py-2 rounded-xl flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Add Product
            </button>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { icon: IndianRupee, label: 'Total Earnings', value: formatINR(totalEarnings), badge: 'Live', tint: 'from-[#D1FAE5]/70 to-white/60', iconBg: 'bg-[#1B4332] text-[#A7F3D0]' },
              { icon: Package, label: 'Products', value: sellerProducts.length, badge: 'Listed', tint: 'from-[#E0F2FE]/70 to-white/60', iconBg: 'bg-[#0F766E] text-white' },
              { icon: ShoppingBag, label: 'Retail Orders', value: sellerRetailOrders.length, badge: 'B2C', tint: 'from-[#FEF3C7]/70 to-white/60', iconBg: 'bg-[#D97706] text-white' },
              { icon: Layers, label: 'Bulk Orders', value: totalBulkCount, badge: 'B2B', tint: 'from-[#FCE7F3]/70 to-white/60', iconBg: 'bg-[#1E293B] text-white' },
            ].map((k) => {
              const Icon = k.icon;
              return (
                <div key={k.label} className={`glass-card rounded-2xl p-4 bg-gradient-to-br ${k.tint}`}>
                  <div className="flex items-center justify-between mb-3">
                    <div className={`w-9 h-9 rounded-xl ${k.iconBg} flex items-center justify-center shadow-xs`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="inline-flex items-center gap-0.5 text-[10px] font-bold bg-white/90 text-[#1B4332] px-2 py-0.5 rounded-full border border-[#D1FAE5]">
                      <ArrowUpRight className="w-3 h-3 text-emerald-600" />
                      {k.badge}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#5C6B63] font-semibold">{k.label}</div>
                  <div className="text-xl font-extrabold text-[#1A2421] mt-0.5">{k.value}</div>
                </div>
              );
            })}
          </div>

          <div className="grid lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7">
              <RevenueChart totalEarnings={totalEarnings} />
            </div>
            <div className="lg:col-span-5 bg-white border border-slate-200/80 rounded-2xl p-5 shadow-2xs space-y-3">
              <h3 className="text-sm font-bold text-slate-900">Recent Orders (Bulk &amp; Retail)</h3>
              {sellerOrders.length === 0 && sellerSubOrders.length === 0 ? (
                <p className="text-xs text-slate-500">No orders received yet.</p>
              ) : (
                <div className="space-y-2">
                  {sellerSubOrders.slice(0, 3).map((sub) => (
                    <div key={sub.id} className="p-3 rounded-xl bg-[#EFFAF3] border border-[#CBE2D3] flex justify-between items-center text-xs">
                      <div>
                        <div className="font-bold text-[#1B4332]">{sub.id} · {sub.productTitle} (Bulk)</div>
                        <div className="text-[11px] text-slate-600">{sub.qty} {sub.unit}s · {sub.status}</div>
                      </div>
                      <span className="font-extrabold text-[#1B4332]">{formatINR(sub.lineTotal)}</span>
                    </div>
                  ))}
                  {sellerOrders.slice(0, 3).map((o) => (
                    <div key={o.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex justify-between items-center text-xs">
                      <div>
                        <div className="font-bold text-slate-900">{o.id} · {o.buyerName}</div>
                        <div className="text-[11px] text-slate-500">{o.buyerType} · {o.status}</div>
                      </div>
                      <span className="font-extrabold text-[#1B4332]">{formatINR(o.total)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* All Products Page with top-right + Add Product & Centered Modal */}
      {activeSection === 'products' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5 animate-fade-up">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                All Products ({sellerProducts.length})
              </h2>
              <p className="text-xs text-slate-500">Your listed rural products and pricing tiers</p>
            </div>
            <button
              onClick={() => setShowAddModal(true)}
              className="bg-[#1B4332] hover:bg-[#143326] text-white text-xs font-bold px-4 py-2.5 rounded-xl flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Plus className="w-4 h-4" /> Add Product
            </button>
          </div>

          {sellerProducts.length === 0 ? (
            <div className="p-10 text-center bg-slate-50 rounded-2xl border border-slate-200 text-xs text-slate-500">
              No products yet. Click <strong>+ Add Product</strong> at the top right to upload your first product.
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {sellerProducts.map((p) => (
                <div key={p.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex gap-3 items-center card-hover">
                  <div className="w-16 h-16 rounded-lg overflow-hidden shrink-0 bg-white">
                    <ProductVisual type={p.visualType} imageUrl={p.imageUrl} alt={p.title} />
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
          )}
        </div>
      )}

      {/* Dedicated Seller Bulk Orders Section */}
      {activeSection === 'bulk-orders' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 animate-fade-up">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Bulk Orders Assigned to You ({totalBulkCount})
            </h2>
            <p className="text-xs text-slate-500">
              Admin-confirmed collective bulk orders and B2B wholesale orders showing your allocated units and shared delivery details.
            </p>
          </div>
          {totalBulkCount === 0 ? (
            <p className="text-xs text-slate-500 bg-slate-50 p-4 rounded-xl">
              No bulk orders assigned yet. Once Admin clicks &quot;Transfer to Seller(s)&quot; in /admin, your allocation appears here.
            </p>
          ) : (
            <div className="space-y-3">
              {sellerSubOrders.map((sub) => (
                <div key={sub.id} className="p-4 rounded-xl bg-[#EFFAF3] border border-[#CBE2D3] flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="space-y-0.5">
                    <div className="font-bold text-[#1B4332]">
                      {sub.id} (Main Order: {sub.mainOrderId}) · {sub.productTitle}
                    </div>
                    <div className="text-slate-600">
                      Your Contribution: <strong>{sub.qty} {sub.unit}s</strong> ({sub.readyQty} ready + {sub.futureQty} future) @ {formatINR(sub.ratePerUnit)}/{sub.unit}
                    </div>
                    <div className="text-slate-600">
                      Shared Delivery: <strong>{sub.deliveryLocation || 'Bhubaneswar, Odisha'}</strong> · Dispatch by: <strong>{sub.dispatchDate}</strong>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-extrabold text-[#1B4332] text-sm">{formatINR(sub.lineTotal)}</span>
                    <select
                      value={sub.status}
                      onChange={(e) => onUpdateSubOrderStatus && onUpdateSubOrderStatus(sub.id, e.target.value)}
                      className="border border-[#B7DEC6] rounded-lg px-2.5 py-1.5 bg-white font-semibold cursor-pointer"
                    >
                      {['Confirmed / Reserved', 'In Production', 'Quality Check', 'Dispatched', 'Delivered'].map((st) => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                  </div>
                </div>
              ))}

              {sellerB2BOrders.map((order) => (
                <div key={order.id} className="p-4 rounded-xl bg-[#FEF8E8] border border-[#FDE68A] flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="space-y-0.5">
                    <div className="font-bold text-[#92400E]">{order.id} · {order.buyerName} ({order.buyerType})</div>
                    <div className="text-slate-600">
                      {order.items?.map((i) => `${i.title} × ${i.qty}`).join(', ')}
                    </div>
                    {order.deliveryAddress && (
                      <div className="text-slate-600">Delivery: {order.deliveryAddress}</div>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-extrabold text-[#1B4332] text-sm">{formatINR(order.total)}</span>
                    <select
                      value={order.status}
                      onChange={(e) => onUpdateOrderStatus(order.id, e.target.value)}
                      className="border border-[#FDE68A] rounded-lg px-2.5 py-1.5 bg-white font-semibold cursor-pointer"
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

      {/* Retail Orders (B2C Only) */}
      {activeSection === 'orders' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5 animate-fade-up">
          <h2 className="text-lg font-bold text-slate-900">Retail Orders ({sellerRetailOrders.length})</h2>
          {sellerRetailOrders.length === 0 ? (
            <p className="text-xs text-slate-500">No retail orders yet for this seller.</p>
          ) : (
            <div className="space-y-3">
              {sellerRetailOrders.map((order) => (
                <div key={order.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div>
                    <div className="font-bold text-slate-900">{order.id} · {order.buyerName}</div>
                    <div className="text-slate-500">
                      {order.items?.map((i) => `${i.title} × ${i.qty}`).join(', ')}
                    </div>
                    {order.deliveryAddress && (
                      <div className="text-slate-500">Delivery: {order.deliveryAddress}</div>
                    )}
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
              reviewsCount: 0,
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

      {/* Centered Add Product Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="relative w-full max-w-3xl my-auto">
            <button
              onClick={() => setShowAddModal(false)}
              className="absolute top-4 right-4 z-10 p-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <AddProductForm
              categories={categories}
              defaultSellerId={currentSeller.id}
              onAddProduct={onAddProduct}
              onDone={() => setShowAddModal(false)}
            />
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
