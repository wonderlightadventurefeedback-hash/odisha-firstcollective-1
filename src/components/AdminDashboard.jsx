import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import {
  LayoutDashboard,
  UserCheck,
  FolderKanban,
  Package,
  ShoppingBag,
  MessageSquare,
  IndianRupee,
  Users,
  Search,
  Calendar,
  Check,
  X,
  Plus,
  History,
  Pencil,
  Trash2,
  Sliders,
  Layers,
  Send,
  Eye,
  ArrowUpRight,
  Upload,
} from 'lucide-react';
import DashboardShell from './DashboardShell';
import { RevenueChart, RegionDonutChart, MiniCalendar } from './DashboardWidgets';
import { ARCHIVE_FOLDERS } from './FolderGalleryShowcase';
import { uploadProductImage } from '../utils/supabaseClient';
import { formatINR } from '../utils/pricing';
import { groupPooledProducts } from '../utils/pooledEngine';
import { matchSuppliersForRfq } from '../utils/collectiveEngine';
import ProductVisual from './ProductVisual';
import AddProductForm from './AddProductForm';

export default function AdminDashboard({
  sellers,
  categories,
  orders,
  products,
  enquiries,
  rfqs = [],
  offers = [],
  mainOrders = [],
  subOrders = [],
  auditLogs = [],
  dbStatus,
  heroOverlayOpacity = 35,
  setHeroOverlayOpacity,
  heroImageUrl = '',
  setHeroImageUrl,
  siteContent = {},
  setSiteContent,
  onApproveSeller,
  onUpdateSellerStatus,
  onCancelSellerApproval,
  onRejectSeller,
  onAddCategory,
  onUpdateCategory,
  onDeleteCategory,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onUpdateOrderStatus,
  onDeleteOrder,
  onAdminApproveRfq,
  onAdminConfirmRfq,
  onNavigateHome,
  onExportData,
}) {
  const [activeSection, setActiveSection] = useState('overview');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showCatModal, setShowCatModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [editingCategory, setEditingCategory] = useState(null);
  const [productCatFilter, setProductCatFilter] = useState('all');
  const [catName, setCatName] = useState('');
  const [catSub, setCatSub] = useState('');
  const [sellerCatFilter, setSellerCatFilter] = useState('All');
  const [rejectReasons, setRejectReasons] = useState({});
  const [expandedBulkId, setExpandedBulkId] = useState(null);
  const [fullViewOrder, setFullViewOrder] = useState(null);

  const pendingSellers = sellers.filter((s) => s.status === 'pending');
  const approvedSellers = sellers.filter((s) => s.status === 'approved');
  const gmv =
    orders.reduce((sum, o) => sum + Number(o.total || 0), 0) +
    mainOrders.reduce((sum, m) => sum + Number(m.totalValue || 0), 0);
  const totalOrdersAll = orders.length + mainOrders.length;
  const avgProductPrice =
    products.length > 0
      ? Math.round(products.reduce((s, p) => s + p.retailPrice, 0) / products.length)
      : 0;

  const pendingRfqsCount = rfqs.filter(
    (r) => r.status !== 'Transferred to Seller(s)' && r.status !== 'Confirmed & Sent to Sellers' && r.status !== 'Confirmed / Reserved'
  ).length;

  const menuItems = [
    { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
    { id: 'rfqs', label: 'Bulk Orders & RFQs', icon: Layers, badge: pendingRfqsCount },
    { id: 'approvals', label: 'Seller Approvals', icon: UserCheck, badge: pendingSellers.length },
    { id: 'categories', label: 'Manage Categories', icon: FolderKanban },
    { id: 'products', label: 'All Products', icon: Package },
    { id: 'pooled', label: 'Pooled Inventory', icon: Layers },
    { id: 'orders', label: 'Orders & Shipments', icon: ShoppingBag },
    { id: 'enquiries', label: 'Wholesale Enquiries', icon: MessageSquare, badge: enquiries.length + pendingRfqsCount },
    { id: 'settings', label: 'Hero & Site Settings', icon: Sliders },
    { id: 'audit', label: 'Audit Logs', icon: History, badge: auditLogs.length },
  ];

  const handleAddCat = (e) => {
    e.preventDefault();
    if (!catName.trim()) return;
    if (editingCategory && onUpdateCategory) {
      onUpdateCategory({
        ...editingCategory,
        name: catName.trim(),
        subtitle: catSub.trim() || editingCategory.subtitle,
      });
      setEditingCategory(null);
    } else {
      onAddCategory({
        id: catName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        name: catName.trim(),
        subtitle: catSub.trim() || 'Rural artisan products',
        accent: '#1B4332',
        bg: '#E8F3EC',
        visualType: 'bamboo',
      });
    }
    setCatName('');
    setCatSub('');
    setShowCatModal(false);
  };

  const filteredOrders = orders.filter((o) => {
    if (statusFilter !== 'All Status' && o.status !== statusFilter) return false;
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      return (
        o.id.toLowerCase().includes(q) ||
        o.buyerName.toLowerCase().includes(q) ||
        o.sellerName.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const shippedCount =
    orders.filter((o) => o.status === 'Shipped' || o.status === 'Delivered').length +
    subOrders.filter((s) => s.status === 'Dispatched' || s.status === 'Delivered').length;
  const packedCount =
    orders.filter((o) => o.status === 'Packed').length +
    subOrders.filter((s) => s.status === 'In Production' || s.status === 'Quality Check').length;
  const pendingCount =
    orders.filter((o) => o.status === 'Pending').length +
    subOrders.filter((s) => s.status === 'Confirmed / Reserved').length;
  const totalOrd = Math.max(orders.length + subOrders.length, 1);

  const buildRfqViewData = (r) => {
    const rfqOffers = offers.filter((o) => o.rfqId === r.id);
    const matches = matchSuppliersForRfq(r, products, sellers);
    const linkedMain = mainOrders.find((m) => m.rfqId === r.id);
    const linkedSubs = linkedMain
      ? subOrders.filter((s) => s.mainOrderId === linkedMain.id)
      : [];
    const isTransferred =
      r.status === 'Transferred to Seller(s)' ||
      r.status === 'Confirmed & Sent to Sellers' ||
      r.status === 'Confirmed / Reserved';
    const isApproved = r.status === 'Approved (Ready to Transfer)';

    const contribList =
      linkedSubs.length > 0
        ? linkedSubs.map((sub) => {
            const sel = sellers.find((s) => s.id === sub.sellerId);
            const prod = products.find((p) => p.id === sub.productId);
            return {
              key: sub.id,
              sub,
              seller:
                sel || {
                  id: sub.sellerId,
                  shopName: sub.sellerName || 'Verified Producer',
                  name: sub.sellerName || 'Producer',
                  state: 'Odisha',
                },
              product: prod,
              readyQty: Number(sub.readyQty || 0),
              futureQty: Number(sub.futureQty || 0),
              qty: Number(sub.qty || 0),
              rate: Number(sub.ratePerUnit || 0),
              total: Number(sub.lineTotal || 0),
            };
          })
        : rfqOffers.filter((o) => Number(o.offeredQty || 0) > 0).length > 0
        ? rfqOffers
            .filter((o) => Number(o.offeredQty || 0) > 0)
            .map((o) => {
              const sel = sellers.find((s) => s.id === o.sellerId);
              const prod = products.find((p) => p.id === o.productId);
              return {
                key: o.id,
                seller: sel,
                product: prod,
                readyQty: o.readyQty,
                futureQty: o.futureQty,
                qty: o.offeredQty,
                rate: o.ratePerUnit,
                total: o.offeredQty * o.ratePerUnit,
              };
            })
        : (() => {
            let rem = Number(r.quantity || 0);
            return matches.map((m) => {
              const rTake = Math.min(rem, m.availableReady);
              const fTake = Math.min(Math.max(0, rem - rTake), m.availableFuture);
              const qty = rTake + fTake;
              rem = Math.max(0, rem - qty);
              const rate = Number(m.product.wholesalePrice || m.product.retailPrice);
              return {
                key: m.product.id,
                seller: m.seller,
                product: m.product,
                readyQty: rTake,
                futureQty: fTake,
                qty,
                availableReady: m.availableReady,
                availableFuture: m.availableFuture,
                rate,
                total: qty * rate,
              };
            });
          })();

    const sellerStatuses = linkedSubs.map((s) => s.status);
    const sellerStatusSummary =
      linkedSubs.length === 0
        ? 'Awaiting Transfer'
        : sellerStatuses.every((st) => st === 'Delivered')
        ? 'All Delivered'
        : sellerStatuses.some((st) => st === 'Dispatched')
        ? 'Dispatched'
        : sellerStatuses.some((st) => st === 'In Production' || st === 'Quality Check')
        ? 'In Production'
        : linkedSubs[0].status;
    const adminStatusLabel = isTransferred
      ? 'Transferred'
      : isApproved
      ? 'Approved'
      : 'Pending Approval';

    return {
      rfq: r,
      mainOrder: linkedMain,
      subOrders: linkedSubs,
      contribList,
      isApproved,
      isTransferred,
      adminStatusLabel,
      sellerStatusSummary,
    };
  };

  return (
    <DashboardShell
      panelTitle="Admin Panel"
      panelSubtitle="RuralSetu Admin"
      menuItems={menuItems}
      activeSection={activeSection}
      setActiveSection={setActiveSection}
      profileName="Super Admin"
      profileRole="SUPERADMIN"
      profileInitials="SA"
      onNavigateHome={onNavigateHome}
      onExportData={onExportData}
      extraHeaderAction={
        dbStatus && (
          <span
            className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold ${
              dbStatus.tablesReady
                ? 'bg-[#E8F3EC] text-[#1B4332]'
                : 'bg-amber-50 text-amber-800 border border-amber-200'
            }`}
            title={dbStatus.reason}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                dbStatus.tablesReady ? 'bg-emerald-500' : 'bg-amber-500'
              }`}
            />
            {dbStatus.tablesReady ? 'Supabase Live' : 'Supabase: Run schema.sql'}
          </span>
        )
      }
    >
      {activeSection === 'overview' && (
        <div className="space-y-5 animate-fade-up">
          {/* Subheader Bar matching reference */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-extrabold text-slate-900">Dashboard</h2>
              <p className="text-xs text-slate-500">
                Live overview of rural sellers, B2B + B2C orders, earnings & wholesale enquiries
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-3 py-1.5">
                <Search className="w-3.5 h-3.5 text-slate-400" />
                <input
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search orders, sellers..."
                  className="text-xs outline-none w-36 sm:w-44"
                />
              </div>
              <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-700">
                <Calendar className="w-3.5 h-3.5 text-slate-500" />
                <span>12-12-2026</span>
                <span className="bg-[#1B4332] text-white text-[10px] px-1.5 py-0.5 rounded-md">
                  Today
                </span>
              </div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-700 outline-none cursor-pointer"
              >
                {['All Status', 'Pending', 'Packed', 'Shipped', 'Delivered'].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Main Grid: Left 8/9 cols + Right 3/4 cols */}
          <div className="grid xl:grid-cols-12 gap-5">
            <div className="xl:col-span-9 space-y-5">
              {/* Row 1: 4 Top KPI Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  {
                    icon: ShoppingBag,
                    pill: `${totalOrdersAll} Total`,
                    label: 'Total Orders (Retail + Bulk)',
                    value: totalOrdersAll,
                    sub: `${orders.length} retail · ${mainOrders.length} bulk main`,
                    tint: 'from-[#D1FAE5]/70 to-white/60',
                    iconBg: 'bg-[#1B4332] text-[#A7F3D0]',
                  },
                  {
                    icon: Users,
                    pill: `${approvedSellers.length} Live`,
                    label: 'Verified Sellers',
                    value: approvedSellers.length,
                    sub: 'Rural SHGs & artisans',
                    tint: 'from-[#E0F2FE]/70 to-white/60',
                    iconBg: 'bg-[#0F766E] text-white',
                  },
                  {
                    icon: IndianRupee,
                    pill: `${totalOrdersAll} Txns`,
                    label: 'Total GMV',
                    value: formatINR(gmv),
                    sub: `Avg order: ${formatINR(Math.round(gmv / Math.max(totalOrdersAll, 1)))}`,
                    tint: 'from-[#FEF3C7]/70 to-white/60',
                    iconBg: 'bg-[#D97706] text-white',
                  },
                  {
                    icon: MessageSquare,
                    pill: `${pendingSellers.length + enquiries.length + pendingRfqsCount} Open`,
                    label: 'Pending Queue',
                    value: pendingSellers.length + enquiries.length + pendingRfqsCount,
                    sub: `${pendingSellers.length} seller · ${pendingRfqsCount} bulk rfq`,
                    tint: 'from-[#FCE7F3]/70 to-white/60',
                    iconBg: 'bg-[#1E293B] text-white',
                  },
                ].map((card) => {
                  const Icon = card.icon;
                  return (
                    <div
                      key={card.label}
                      className={`glass-card rounded-2xl p-4 bg-gradient-to-br ${card.tint}`}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <span className={`w-9 h-9 rounded-xl ${card.iconBg} flex items-center justify-center shadow-xs`}>
                          <Icon className="w-4 h-4" />
                        </span>
                        <span className="inline-flex items-center gap-0.5 text-[10px] font-bold bg-white/90 text-[#1B4332] px-2 py-0.5 rounded-full border border-[#D1FAE5]">
                          <ArrowUpRight className="w-3 h-3 text-emerald-600" />
                          {card.pill}
                        </span>
                      </div>
                      <div className="text-[11px] text-[#5C6B63] font-semibold">{card.label}</div>
                      <div className="text-xl font-extrabold text-[#1A2421] mt-0.5">{card.value}</div>
                      <div className="text-[10px] text-[#64748B] mt-1">{card.sub}</div>
                    </div>
                  );
                })}
              </div>

              {/* Row 2: 3 Progress / Snapshot Cards */}
              <div className="grid md:grid-cols-3 gap-4">
                <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-2xs card-hover space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      B2B Wholesale Share
                    </span>
                    <span className="text-[10px] font-bold bg-[#E8F3EC] text-[#1B4332] px-2 py-0.5 rounded-full">
                      Active
                    </span>
                  </div>
                  <div className="text-lg font-extrabold text-slate-900">{formatINR(gmv)}</div>
                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-[#1B4332] rounded-full" style={{ width: '78%' }} />
                  </div>
                  <div className="text-[10px] text-slate-400">
                    B2B bulk + B2C retail settlements
                  </div>
                </div>

                <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-2xs card-hover space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Seller Verification
                    </span>
                    <span className="text-[10px] font-bold bg-[#FEF3C7] text-[#92400E] px-2 py-0.5 rounded-full">
                      {Math.round((approvedSellers.length / Math.max(sellers.length, 1)) * 100)}% Done
                    </span>
                  </div>
                  <div className="text-lg font-extrabold text-slate-900">
                    {approvedSellers.length} / {sellers.length}
                  </div>
                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#D97706] rounded-full"
                      style={{
                        width: `${Math.round((approvedSellers.length / Math.max(sellers.length, 1)) * 100)}%`,
                      }}
                    />
                  </div>
                  <div className="text-[10px] text-slate-400">
                    {pendingSellers.length} awaiting admin approval
                  </div>
                </div>

                <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-2xs card-hover space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Catalog Snapshot
                    </span>
                    <span className="text-[10px] font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full">
                      {products.length} Products
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between">
                    <span className="text-lg font-extrabold text-slate-900">
                      {formatINR(avgProductPrice)}
                    </span>
                    <span className="text-[11px] text-slate-500">Avg Retail</span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] pt-1">
                    <span className="text-slate-400">Top Region:</span>
                    <span className="font-bold text-[#1B4332]">Odisha</span>
                  </div>
                </div>
              </div>

              {/* Row 3: Charts */}
              <div className="grid md:grid-cols-2 gap-4">
                <RevenueChart totalEarnings={gmv} />
                <RegionDonutChart title="Top Rural Regions" />
              </div>

              {/* Row 4: Order Breakdown Bar */}
              <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-2xs card-hover space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="w-8 h-8 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
                      <ShoppingBag className="w-4 h-4" />
                    </span>
                    <div>
                      <div className="text-[11px] text-slate-500">Total Orders</div>
                      <div className="text-base font-extrabold text-slate-900">{orders.length}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-[11px] font-semibold">
                    <span className="flex items-center gap-1.5 text-emerald-700">
                      <span className="w-2 h-2 rounded-full bg-emerald-500" /> Shipped {shippedCount}
                    </span>
                    <span className="flex items-center gap-1.5 text-amber-700">
                      <span className="w-2 h-2 rounded-full bg-amber-500" /> Packed {packedCount}
                    </span>
                    <span className="flex items-center gap-1.5 text-slate-600">
                      <span className="w-2 h-2 rounded-full bg-slate-400" /> Pending {pendingCount}
                    </span>
                  </div>
                </div>
                <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden flex">
                  <div
                    className="bg-emerald-500 h-full"
                    style={{ width: `${(shippedCount / totalOrd) * 100}%` }}
                  />
                  <div
                    className="bg-amber-500 h-full"
                    style={{ width: `${(packedCount / totalOrd) * 100}%` }}
                  />
                  <div
                    className="bg-slate-400 h-full"
                    style={{ width: `${(pendingCount / totalOrd) * 100}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Right Column: Calendar + Recent Activity / Pending Approvals */}
            <div className="xl:col-span-3 space-y-5">
              <MiniCalendar />

              <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-2xs card-hover space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-slate-900">
                    Recent Orders & Queue
                  </h3>
                  <button
                    onClick={() => setActiveSection('approvals')}
                    className="w-6 h-6 rounded-lg bg-[#1B4332] text-white flex items-center justify-center cursor-pointer"
                    title="Review Approvals"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="space-y-2.5">
                  {pendingSellers.map((s) => (
                    <div
                      key={s.id}
                      className="p-2.5 rounded-xl bg-amber-50/70 border border-amber-200/80 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-900 truncate">{s.shopName}</div>
                        <div className="text-[10px] text-amber-800">Pending Approval · {s.state}</div>
                      </div>
                      <button
                        onClick={() => onApproveSeller(s.id)}
                        className="text-[10px] font-bold bg-[#1B4332] text-white px-2 py-1 rounded-lg cursor-pointer shrink-0"
                      >
                        Approve
                      </button>
                    </div>
                  ))}

                  {filteredOrders.slice(0, 4).map((o) => (
                    <div
                      key={o.id}
                      className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-900 truncate">{o.buyerName}</div>
                        <div className="text-[10px] text-slate-500">
                          {o.id} · {o.createdAt}
                        </div>
                      </div>
                      <span className="text-xs font-extrabold text-[#1B4332] shrink-0">
                        {formatINR(o.total)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* 3. Book / Folder Archive Showcase Pages Editor */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="font-bold text-[#1B4332]">
                3. Book / Folder Archive Showcase Pages (5 Files — Edit Text &amp; Images)
              </div>
              <div className="space-y-3">
                {ARCHIVE_FOLDERS.map((folder, idx) => {
                  const ov = (siteContent.folderPages && siteContent.folderPages[folder.id]) || {};
                  const updateFolder = (field, val) => {
                    if (!setSiteContent) return;
                    setSiteContent((prev) => ({
                      ...prev,
                      folderPages: {
                        ...(prev.folderPages || {}),
                        [folder.id]: {
                          ...((prev.folderPages && prev.folderPages[folder.id]) || {}),
                          [field]: val,
                        },
                      },
                    }));
                  };
                  return (
                    <div key={folder.id} className="bg-white border border-slate-200 rounded-xl p-3 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#1B4332]">
                          File 0{idx + 1} · {folder.tabLabel}
                        </span>
                        <img
                          src={ov.image || folder.image}
                          alt={ov.title || folder.title}
                          className="w-10 h-10 rounded-lg object-cover border border-slate-200"
                        />
                      </div>
                      <div className="grid sm:grid-cols-2 gap-2">
                        <input
                          value={ov.title ?? ''}
                          onChange={(e) => updateFolder('title', e.target.value)}
                          placeholder={folder.title}
                          className="px-3 py-1.5 border border-slate-200 rounded-lg"
                        />
                        <input
                          value={ov.region ?? ''}
                          onChange={(e) => updateFolder('region', e.target.value)}
                          placeholder={folder.region}
                          className="px-3 py-1.5 border border-slate-200 rounded-lg"
                        />
                      </div>
                      <input
                        value={ov.summary ?? ''}
                        onChange={(e) => updateFolder('summary', e.target.value)}
                        placeholder={folder.summary}
                        className="w-full px-3 py-1.5 border border-slate-200 rounded-lg"
                      />
                      <div className="flex items-center gap-2">
                        <input
                          value={ov.image ?? ''}
                          onChange={(e) => updateFolder('image', e.target.value)}
                          placeholder={`Default image: ${folder.image}`}
                          className="flex-1 px-3 py-1.5 border border-slate-200 rounded-lg"
                        />
                        <label className="px-3 py-1.5 rounded-lg bg-[#1B4332] hover:bg-[#143326] text-white text-[11px] font-bold cursor-pointer flex items-center gap-1 shrink-0">
                          <Upload className="w-3.5 h-3.5" /> Upload Photo
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              const url = await uploadProductImage(file);
                              if (url) updateFolder('image', url);
                            }}
                          />
                        </label>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeSection === 'rfqs' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5 animate-fade-up">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Buyer Bulk RFQs &amp; Collective Distribution ({rfqs.length + mainOrders.filter((m) => !rfqs.some((r) => r.id === m.rfqId)).length})
            </h2>
            <p className="text-xs text-slate-500">
              Review buyer bulk orders, approve them, and transfer separate seller sub-orders with the same delivery location &amp; deadline.
            </p>
          </div>

          {rfqs.length === 0 && mainOrders.length === 0 ? (
            <p className="text-xs text-slate-500 bg-slate-50 p-4 rounded-xl">
              No buyer Bulk RFQs or Bulk Orders submitted yet. Create one in Procurement RFQ on the main website.
            </p>
          ) : (
            <div className="space-y-4">
              {rfqs.map((r) => {
                const rfqOffers = offers.filter((o) => o.rfqId === r.id);
                const matches = matchSuppliersForRfq(r, products, sellers);
                const linkedMain = mainOrders.find((m) => m.rfqId === r.id);
                const linkedSubs = linkedMain
                  ? subOrders.filter((s) => s.mainOrderId === linkedMain.id)
                  : [];
                const isTransferred =
                  r.status === 'Transferred to Seller(s)' ||
                  r.status === 'Confirmed & Sent to Sellers' ||
                  r.status === 'Confirmed / Reserved';
                const isApproved = r.status === 'Approved (Ready to Transfer)';
                const isExpanded = expandedBulkId === r.id;

                // Compute seller contribution breakdown: prefer actual sub-orders if transferred, else offers, else matched sellers
                const contribList =
                  linkedSubs.length > 0
                    ? linkedSubs.map((sub) => {
                        const sel = sellers.find((s) => s.id === sub.sellerId);
                        const prod = products.find((p) => p.id === sub.productId);
                        return {
                          key: sub.id,
                          sub,
                          seller: sel || { id: sub.sellerId, shopName: sub.sellerName || 'Verified Producer', name: sub.sellerName || 'Producer', state: 'Odisha' },
                          product: prod,
                          readyQty: Number(sub.readyQty || 0),
                          futureQty: Number(sub.futureQty || 0),
                          qty: Number(sub.qty || 0),
                          rate: Number(sub.ratePerUnit || 0),
                          total: Number(sub.lineTotal || 0),
                        };
                      })
                    : rfqOffers.filter((o) => Number(o.offeredQty || 0) > 0).length > 0
                    ? rfqOffers
                        .filter((o) => Number(o.offeredQty || 0) > 0)
                        .map((o) => {
                          const sel = sellers.find((s) => s.id === o.sellerId);
                          const prod = products.find((p) => p.id === o.productId);
                          return {
                            key: o.id,
                            seller: sel,
                            product: prod,
                            readyQty: o.readyQty,
                            futureQty: o.futureQty,
                            qty: o.offeredQty,
                            rate: o.ratePerUnit,
                            total: o.offeredQty * o.ratePerUnit,
                          };
                        })
                    : (() => {
                        let rem = Number(r.quantity || 0);
                        return matches
                          .map((m) => {
                            const rTake = Math.min(rem, m.availableReady);
                            const fTake = Math.min(Math.max(0, rem - rTake), m.availableFuture);
                            const qty = rTake + fTake;
                            rem = Math.max(0, rem - qty);
                            const rate = Number(m.product.wholesalePrice || m.product.retailPrice);
                            return {
                              key: m.product.id,
                              seller: m.seller,
                              product: m.product,
                              readyQty: rTake,
                              futureQty: fTake,
                              qty,
                              rate,
                              total: qty * rate,
                            };
                          })
                          .filter((c) => c.qty > 0);
                      })();

                const sellerStatuses = linkedSubs.map((s) => s.status);
                const sellerStatusSummary =
                  linkedSubs.length === 0
                    ? 'Awaiting Transfer'
                    : sellerStatuses.every((st) => st === 'Delivered')
                    ? 'All Delivered'
                    : sellerStatuses.some((st) => st === 'Dispatched')
                    ? 'Dispatched'
                    : sellerStatuses.some((st) => st === 'In Production' || st === 'Quality Check')
                    ? 'In Production'
                    : linkedSubs[0].status;
                const adminStatusLabel = isTransferred
                  ? 'Transferred'
                  : isApproved
                  ? 'Approved'
                  : 'Pending Approval';

                return (
                  <div
                    key={r.id}
                    className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 text-xs transition-all"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-sm text-[#1B4332]">{r.id} · {r.title}</span>
                          <span className="text-[10px] font-semibold text-slate-500">
                            ({contribList.length} Seller(s))
                          </span>
                        </div>
                        <div className="text-slate-600">
                          Buyer: <strong>{r.buyerName}</strong> {r.buyerPhone ? `(${r.buyerPhone})` : ''} · Qty: <strong>{r.quantity} {r.unit}s</strong> · Target: <strong>{formatINR(r.targetPrice)}/{r.unit}</strong>
                        </div>
                        <div className="text-slate-600">
                          Delivery: <strong>{r.deliveryLocation}</strong> · Deadline: <strong>{r.deadline}</strong>
                        </div>
                      </div>

                      {/* Right Side: Admin Status + Seller Status + Full View + Action Buttons */}
                      <div className="flex flex-col items-end gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                              isTransferred || isApproved
                                ? 'bg-[#E8F3EC] text-[#1B4332]'
                                : 'bg-[#FEF3C7] text-[#92400E]'
                            }`}
                          >
                            Admin: {adminStatusLabel}
                          </span>
                          <span
                            className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                              linkedSubs.length > 0
                                ? 'bg-[#1B4332] text-white'
                                : 'bg-slate-200 text-slate-600'
                            }`}
                          >
                            Seller: {sellerStatusSummary}
                          </span>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <button
                            onClick={() =>
                              setFullViewOrder({
                                rfq: r,
                                mainOrder: linkedMain,
                                subOrders: linkedSubs,
                                contribList,
                                adminStatusLabel,
                                sellerStatusSummary,
                              })
                            }
                            className="bg-white border border-slate-300 hover:border-[#1B4332] text-slate-800 font-bold px-3 py-1.5 rounded-xl flex items-center gap-1.5 cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5 text-[#1B4332]" /> Full View
                          </button>

                          {onAdminApproveRfq && !isApproved && !isTransferred && (
                            <button
                              onClick={() => onAdminApproveRfq(r)}
                              className="bg-[#D97706] hover:bg-[#B45309] text-white font-bold px-3 py-1.5 rounded-xl flex items-center gap-1 cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" /> Confirm Buyer Order
                            </button>
                          )}

                          {onAdminConfirmRfq && isApproved && !isTransferred && (
                            <button
                              onClick={() => onAdminConfirmRfq(r)}
                              className="bg-[#1B4332] hover:bg-[#143326] text-white font-bold px-3 py-1.5 rounded-xl flex items-center gap-1 cursor-pointer"
                            >
                              <Send className="w-3.5 h-3.5" /> Transfer to Seller(s)
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    {linkedSubs.length > 0 && (
                      <div className="pt-2 border-t border-slate-200 text-[11px] font-semibold text-[#1B4332]">
                        Sent to {linkedSubs.length} Seller(s) · Main Order {linkedMain?.id} · Click <strong>Full View</strong> for complete breakdown.
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Also display existing Main Orders whose RFQ row wasn't saved earlier */}
              {mainOrders
                .filter((m) => !rfqs.some((r) => r.id === m.rfqId))
                .map((mo) => {
                  const linkedSubs = subOrders.filter((s) => s.mainOrderId === mo.id);
                  const sellerStat = linkedSubs[0]?.status || 'Confirmed / Reserved';
                  const mappedContribs = linkedSubs.map((sub) => ({
                    key: sub.id,
                    seller: sellers.find((s) => s.id === sub.sellerId),
                    readyQty: sub.readyQty,
                    futureQty: sub.futureQty,
                    qty: sub.qty,
                    rate: sub.ratePerUnit,
                    total: sub.lineTotal,
                    status: sub.status,
                  }));

                  return (
                    <div key={mo.id} className="p-4 rounded-2xl bg-[#EFFAF3] border border-[#CBE2D3] space-y-3 text-xs">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <span className="font-bold text-sm text-[#1B4332]">
                            {mo.id} ({mo.rfqId}) · {mo.title}
                          </span>
                          <div className="text-slate-600 mt-0.5">
                            Buyer: <strong>{mo.buyerName}</strong> · Confirmed: <strong>{mo.confirmedQty} {mo.unit}s</strong> · Total: <strong>{formatINR(mo.totalValue)}</strong>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-2">
                          <div className="flex flex-wrap gap-1.5">
                            <span className="bg-[#E8F3EC] text-[#1B4332] font-bold px-2.5 py-1 rounded-full text-[10px]">
                              Admin: Transferred
                            </span>
                            <span className="bg-[#1B4332] text-white font-bold px-2.5 py-1 rounded-full text-[10px]">
                              Seller: {sellerStat}
                            </span>
                          </div>
                          <button
                            onClick={() =>
                              setFullViewOrder({
                                rfq: {
                                  id: mo.rfqId,
                                  title: mo.title,
                                  buyerName: mo.buyerName,
                                  quantity: mo.requestedQty,
                                  unit: mo.unit,
                                  targetPrice: mo.weightedAvgRate,
                                  deliveryLocation: linkedSubs[0]?.deliveryLocation || 'Bhubaneswar, Odisha',
                                  deadline: linkedSubs[0]?.dispatchDate || '-',
                                  status: mo.status,
                                },
                                mainOrder: mo,
                                subOrders: linkedSubs,
                                contribList: mappedContribs,
                                adminStatusLabel: 'Transferred',
                                sellerStatusSummary: sellerStat,
                              })
                            }
                            className="bg-white border border-slate-300 hover:border-[#1B4332] text-slate-800 font-bold px-3 py-1.5 rounded-xl flex items-center gap-1.5 cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5 text-[#1B4332]" /> Full View
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>
          )}

          {fullViewOrder && null}
        </div>
      )}

      {activeSection === 'approvals' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5 animate-fade-up">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Seller Verification & Approvals</h2>
              <p className="text-xs text-slate-500">
                Review Weaver, Farmer, Artisan & SHG Mahila applications
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {['All', 'Weaver', 'Farmer', 'Artisan', 'SHG Mahila'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSellerCatFilter(cat)}
                  className={`px-3 py-1 rounded-full text-xs font-bold cursor-pointer ${
                    sellerCatFilter === cat
                      ? 'bg-[#1B4332] text-white'
                      : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {sellers
            .filter((s) => s.status !== 'approved')
            .filter((s) => sellerCatFilter === 'All' || s.sellerCategory === sellerCatFilter)
            .length === 0 ? (
            <p className="text-xs text-slate-500 bg-slate-50 p-4 rounded-xl">
              No pending or review seller applications in this category.
            </p>
          ) : (
            <div className="space-y-3">
              {sellers
                .filter((s) => s.status !== 'approved')
                .filter((s) => sellerCatFilter === 'All' || s.sellerCategory === sellerCatFilter)
                .map((s) => (
                  <div key={s.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3 text-xs">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-slate-900">{s.shopName}</span>
                          {s.sellerCategory && (
                            <span className="bg-[#E8F3EC] text-[#1B4332] px-2 py-0.5 rounded-full text-[10px] font-bold">
                              {s.sellerCategory}
                            </span>
                          )}
                          <span className="bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase">
                            {s.status}
                          </span>
                        </div>
                        <div className="text-slate-600">
                          {s.name} {s.mobile ? `· ${s.mobile}` : ''} {s.email ? `· ${s.email}` : ''}
                        </div>
                        <div className="text-slate-500">
                          {s.village}{s.block ? `, ${s.block}` : ''}, {s.district}, {s.state}
                        </div>
                        {s.primaryType && (
                          <div className="text-slate-700">
                            <strong>Details:</strong> {s.primaryType} · {s.productsList} ({s.experienceOrArea})
                          </div>
                        )}
                        <p className="text-slate-600">{s.story}</p>
                        {s.rejectionReason && (
                          <p className="text-red-700 font-semibold">
                            Reason: {s.rejectionReason}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        <button
                          onClick={() => onApproveSeller(s.id)}
                          className="bg-[#1B4332] text-white font-bold px-3 py-1.5 rounded-lg flex items-center gap-1 cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" /> Approve
                        </button>
                        {onUpdateSellerStatus && (
                          <>
                            <button
                              onClick={() => onUpdateSellerStatus(s.id, 'under_review')}
                              className="bg-blue-50 text-blue-700 font-bold px-2.5 py-1.5 rounded-lg cursor-pointer"
                            >
                              Under Review
                            </button>
                            <button
                              onClick={() => onUpdateSellerStatus(s.id, 'more_info_required')}
                              className="bg-amber-50 text-amber-800 font-bold px-2.5 py-1.5 rounded-lg cursor-pointer"
                            >
                              Request Info
                            </button>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Reject with mandatory reason */}
                    <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-200">
                      <input
                        value={rejectReasons[s.id] || ''}
                        onChange={(e) =>
                          setRejectReasons((r) => ({ ...r, [s.id]: e.target.value }))
                        }
                        placeholder="Mandatory rejection / suspension reason..."
                        className="flex-1 min-w-[200px] px-3 py-1.5 bg-white border border-slate-200 rounded-lg outline-none"
                      />
                      <button
                        onClick={() => {
                          const reason = (rejectReasons[s.id] || '').trim();
                          if (!reason) return alert('Please enter a rejection reason first.');
                          if (onUpdateSellerStatus) {
                            onUpdateSellerStatus(s.id, 'rejected', reason);
                          } else {
                            onRejectSeller(s.id);
                          }
                        }}
                        className="bg-red-50 hover:bg-red-100 text-red-700 font-bold px-3 py-1.5 rounded-lg flex items-center gap-1 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" /> Reject with Reason
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          )}

          <h3 className="text-sm font-bold text-slate-900 pt-4 border-t border-slate-100">
            Verified Rural Sellers ({approvedSellers.length})
          </h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {approvedSellers.map((s) => (
              <div key={s.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-bold text-slate-900 truncate">{s.shopName}</div>
                  <div className="text-slate-500 truncate">{s.name} · {s.state}</div>
                </div>
                <div className="flex gap-1.5 shrink-0">
                  {onCancelSellerApproval && (
                    <button
                      onClick={() => onCancelSellerApproval(s.id)}
                      className="text-[11px] font-bold bg-amber-50 hover:bg-amber-100 text-amber-800 px-2.5 py-1 rounded-lg cursor-pointer"
                      title="Revoke approval back to pending"
                    >
                      Cancel Approval
                    </button>
                  )}
                  <button
                    onClick={() => onRejectSeller(s.id)}
                    className="p-1.5 rounded-lg bg-white border border-slate-200 hover:border-red-500 text-red-600 cursor-pointer"
                    title="Delete Seller"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeSection === 'categories' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5 w-full animate-fade-up">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Manage Marketplace Categories ({categories.length})
              </h2>
              <p className="text-xs text-slate-500">
                Click + Add Category to create a new category or edit existing ones
              </p>
            </div>
            <button
              onClick={() => {
                setEditingCategory(null);
                setCatName('');
                setCatSub('');
                setShowCatModal(true);
              }}
              className="bg-[#1B4332] hover:bg-[#143326] text-white text-xs font-bold px-4 py-2.5 rounded-xl flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Plus className="w-4 h-4" /> Add Category
            </button>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {categories.map((c) => (
              <div key={c.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs flex items-center justify-between gap-2 card-hover">
                <div className="min-w-0">
                  <div className="font-bold text-sm text-[#1B4332] truncate">{c.name}</div>
                  <div className="text-slate-500 mt-0.5 truncate">{c.subtitle}</div>
                </div>
                <div className="flex gap-1.5 shrink-0">
                  <button
                    onClick={() => {
                      setEditingCategory(c);
                      setCatName(c.name);
                      setCatSub(c.subtitle || '');
                      setShowCatModal(true);
                    }}
                    className="p-1.5 rounded-lg bg-white border border-slate-200 hover:border-[#1B4332] text-[#1B4332] cursor-pointer"
                    title="Edit Category"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => onDeleteCategory && onDeleteCategory(c.id)}
                    className="p-1.5 rounded-lg bg-white border border-slate-200 hover:border-red-500 text-red-600 cursor-pointer"
                    title="Delete Category"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {showCatModal && (
            <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
              <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl relative animate-fade-up">
                <button
                  onClick={() => {
                    setShowCatModal(false);
                    setEditingCategory(null);
                  }}
                  className="absolute top-4 right-4 p-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
                <h3 className="text-base font-bold text-slate-900">
                  {editingCategory ? `Edit Category (${editingCategory.name})` : 'Add New Category'}
                </h3>
                <form onSubmit={handleAddCat} className="space-y-3 text-xs">
                  <div>
                    <label className="font-semibold text-slate-700">Category Name</label>
                    <input
                      required
                      value={catName}
                      onChange={(e) => setCatName(e.target.value)}
                      placeholder="e.g., Tribal Metalwork"
                      className="w-full mt-1 px-3.5 py-2.5 border border-slate-200 rounded-xl outline-none focus:border-[#1B4332]"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-700">Subcategories / Description</label>
                    <input
                      value={catSub}
                      onChange={(e) => setCatSub(e.target.value)}
                      placeholder="e.g., Dhokra, brassware"
                      className="w-full mt-1 px-3.5 py-2.5 border border-slate-200 rounded-xl outline-none focus:border-[#1B4332]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full bg-[#1B4332] hover:bg-[#143326] text-white font-bold py-2.5 rounded-xl cursor-pointer"
                  >
                    {editingCategory ? 'Update Category' : 'Create Category'}
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {activeSection === 'products' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5 animate-fade-up">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                All Marketplace Products ({products.filter((p) => productCatFilter === 'all' || p.categoryId === productCatFilter).length})
              </h2>
              <p className="text-xs text-slate-500">Filter by category or add, edit, and delete products</p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <select
                value={productCatFilter}
                onChange={(e) => setProductCatFilter(e.target.value)}
                className="text-xs border border-slate-200 rounded-xl px-3 py-2.5 bg-slate-50 font-semibold text-slate-700 outline-none cursor-pointer"
              >
                <option value="all">All Categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
              <button
                onClick={() => {
                  setEditingProduct(null);
                  setShowAddModal(true);
                }}
                className="bg-[#1B4332] hover:bg-[#143326] text-white text-xs font-bold px-4 py-2.5 rounded-xl flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <Plus className="w-4 h-4" /> Add Product
              </button>
            </div>
          </div>

          {products.filter((p) => productCatFilter === 'all' || p.categoryId === productCatFilter).length === 0 ? (
            <div className="p-10 text-center bg-slate-50 rounded-2xl border border-slate-200 text-xs text-slate-500">
              No products found in this category.
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {products
                .filter((p) => productCatFilter === 'all' || p.categoryId === productCatFilter)
                .map((p) => (
                <div key={p.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex gap-3 items-center justify-between card-hover">
                  <div className="flex gap-3 items-center min-w-0">
                    <div className="w-16 h-16 rounded-lg overflow-hidden shrink-0 bg-white">
                      <ProductVisual type={p.visualType} imageUrl={p.imageUrl} alt={p.title} />
                    </div>
                    <div className="min-w-0 text-xs">
                      <div className="font-bold text-slate-900 truncate">{p.title}</div>
                      <div className="text-slate-500">
                        Retail {formatINR(p.retailPrice)} · Bulk {formatINR(p.wholesalePrice)}
                      </div>
                      <div className="text-[11px] text-[#1B4332] font-semibold">Stock: {p.stock}</div>
                    </div>
                  </div>
                  <div className="flex flex-col gap-1.5 shrink-0">
                    <button
                      onClick={() => {
                        setEditingProduct(p);
                        setShowAddModal(true);
                      }}
                      className="p-1.5 rounded-lg bg-white border border-slate-200 hover:border-[#1B4332] text-[#1B4332] cursor-pointer"
                      title="Edit Product"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onDeleteProduct && onDeleteProduct(p.id)}
                      className="p-1.5 rounded-lg bg-white border border-slate-200 hover:border-red-500 text-red-600 cursor-pointer"
                      title="Delete Product"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {showAddModal && (
            <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
              <div className="relative w-full max-w-3xl my-auto">
                <button
                  onClick={() => {
                    setShowAddModal(false);
                    setEditingProduct(null);
                  }}
                  className="absolute top-4 right-4 z-10 p-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
                <AddProductForm
                  categories={categories}
                  sellers={approvedSellers}
                  allowSellerSelect={true}
                  initialProduct={editingProduct}
                  onAddProduct={(prod) => {
                    if (editingProduct && onUpdateProduct) onUpdateProduct(prod);
                    else onAddProduct(prod);
                  }}
                  onDone={() => {
                    setShowAddModal(false);
                    setEditingProduct(null);
                  }}
                />
              </div>
            </div>
          )}
        </div>
      )}

      {activeSection === 'pooled' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 animate-fade-up">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Pooled Multi-Seller Inventory Monitor</h2>
            <p className="text-xs text-slate-500">
              Standardized products grouped by Parent ID, category, unit & grade across opted-in sellers
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {groupPooledProducts(products, sellers).map((grp) => (
              <div key={grp.poolKey} className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs flex flex-col justify-between space-y-3 card-hover">
                <div className="space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-bold text-sm text-slate-900 line-clamp-1">
                      {grp.primaryProduct.title}
                    </span>
                    <span className="text-[10px] font-bold bg-[#E8F3EC] text-[#1B4332] px-2 py-0.5 rounded-full shrink-0">
                      {grp.isPooled ? `${grp.sellerCount} Sellers` : 'Single'}
                    </span>
                  </div>
                  <div className="text-[11px] font-extrabold text-[#1B4332]">
                    Combined Available: {grp.combinedAvailable} {grp.primaryProduct.unit}s
                  </div>
                </div>
                <div className="space-y-1.5 pt-2 border-t border-slate-200/80">
                  {grp.listings.map((l) => (
                    <div key={l.id} className="bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 flex justify-between gap-2 text-[11px]">
                      <span className="truncate font-semibold text-slate-700">
                        {l.seller?.shopName || l.sellerId}
                      </span>
                      <span className="text-[#1B4332] font-bold shrink-0">
                        {l.availableStock} · {formatINR(l.retailPrice)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeSection === 'orders' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 animate-fade-up">
          <h2 className="text-lg font-bold text-slate-900">All Orders & Transactions ({orders.length})</h2>
          {orders.length === 0 ? (
            <p className="text-xs text-slate-500">No orders in database yet.</p>
          ) : (
            <div className="space-y-2.5">
              {orders.map((o) => (
                <div key={o.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap justify-between items-center gap-3 text-xs">
                  <div>
                    <div className="font-bold text-slate-900">
                      {o.id} · {o.buyerName} <span className="text-slate-400">({o.buyerType})</span>
                    </div>
                    <div className="text-slate-500">Seller: {o.sellerName} · {o.createdAt}</div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-extrabold text-[#1B4332] text-sm">{formatINR(o.total)}</span>
                    <select
                      value={o.status}
                      onChange={(e) => onUpdateOrderStatus && onUpdateOrderStatus(o.id, e.target.value)}
                      className="border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white font-semibold cursor-pointer"
                    >
                      {['Pending', 'Packed', 'Shipped', 'Delivered', 'Cancelled'].map((st) => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                    <button
                      onClick={() => onDeleteOrder && onDeleteOrder(o.id)}
                      className="p-1.5 rounded-lg bg-white border border-slate-200 hover:border-red-500 text-red-600 cursor-pointer"
                      title="Delete Order"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeSection === 'enquiries' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5 animate-fade-up">
          <h2 className="text-lg font-bold text-slate-900">
            Wholesale Bulk Enquiries &amp; Buyer RFQs ({enquiries.length + rfqs.length})
          </h2>

          {rfqs.length > 0 && (
            <div className="space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-[#1B4332]">
                Buyer Bulk RFQs ({rfqs.length})
              </div>
              {rfqs.map((r) => {
                const viewData = buildRfqViewData(r);
                const { isApproved, isTransferred, contribList } = viewData;
                return (
                  <div key={r.id} className="p-4 rounded-xl bg-[#EFFAF3] border border-[#CBE2D3] flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div>
                      <div className="font-bold text-[#1B4332]">
                        {r.id} · {r.title}{' '}
                        <span className="text-[10px] font-semibold text-slate-500">
                          ({contribList.length} Seller(s))
                        </span>
                      </div>
                      <div className="text-slate-600">
                        Buyer: {r.buyerName} · Qty: <strong>{r.quantity} {r.unit}s</strong> · Target: <strong>{formatINR(r.targetPrice)}/{r.unit}</strong> · Delivery: {r.deliveryLocation} ({r.deadline})
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        onClick={() => setFullViewOrder(viewData)}
                        className="bg-white border border-slate-300 hover:border-[#1B4332] text-slate-800 font-bold px-3 py-1.5 rounded-xl flex items-center gap-1.5 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5 text-[#1B4332]" /> View More
                      </button>

                      {isApproved || isTransferred ? (
                        <span className="bg-[#1B4332] text-white font-bold px-3 py-1 rounded-full text-[11px]">
                          Confirmed · Ready in Bulk Orders ✓
                        </span>
                      ) : (
                        onAdminApproveRfq && (
                          <button
                            onClick={() => onAdminApproveRfq(r)}
                            className="bg-[#D97706] hover:bg-[#B45309] text-white font-bold px-3.5 py-2 rounded-xl flex items-center gap-1.5 cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" /> Confirm Enquiry (Move to Bulk Orders)
                          </button>
                        )
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {enquiries.length === 0 && rfqs.length === 0 ? (
            <p className="text-xs text-slate-500">No wholesale enquiries or RFQs yet.</p>
          ) : (
            enquiries.length > 0 && (
              <div className="space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Direct Product Enquiries ({enquiries.length})
                </div>
                {enquiries.map((e) => (
                  <div key={e.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                    <div className="flex justify-between font-bold">
                      <span>{e.productTitle} — {e.buyerName}</span>
                      <span className="text-[#B45309]">{e.status}</span>
                    </div>
                    <div className="text-slate-600">
                      Qty: {e.requestedQty} · Target: {formatINR(e.targetPrice)}/unit
                    </div>
                    <p className="text-slate-500 italic">“{e.message}”</p>
                  </div>
                ))}
              </div>
            )
          )}
        </div>
      )}

      {activeSection === 'settings' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6 max-w-4xl animate-fade-up">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Public Storefront &amp; Hero Settings</h2>
              <p className="text-xs text-slate-500">
                Edit all public website sections, headings, visibility toggles, and hero background
              </p>
            </div>
            {setSiteContent && (
              <button
                type="button"
                onClick={() => setSiteContent({})}
                className="px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-600 cursor-pointer"
              >
                Reset All Text to Default
              </button>
            )}
          </div>

          <div className="space-y-4 text-xs">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="font-bold text-[#1B4332]">1. Hero Section</div>
              <div>
                <div className="flex justify-between font-bold text-slate-800 mb-1">
                  <span>Hero Image Dark Overlay Transparency</span>
                  <span className="text-[#1B4332]">{heroOverlayOpacity}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={85}
                  value={heroOverlayOpacity}
                  onChange={(e) => setHeroOverlayOpacity && setHeroOverlayOpacity(Number(e.target.value))}
                  className="w-full accent-[#1B4332] cursor-pointer"
                />
                <div className="flex justify-between text-[11px] text-slate-400">
                  <span>0% (Pure Image)</span>
                  <span>40% (Balanced)</span>
                  <span>85% (Darker Contrast)</span>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-800 block mb-1.5">
                  Hero Slideshow Images (Auto-scrolls every 2s · Paste URL or Upload)
                </label>
                <div className="grid sm:grid-cols-2 gap-2.5">
                  {[0, 1, 2, 3].map((slideIdx) => {
                    const currentVal =
                      (Array.isArray(siteContent.heroSlides) && siteContent.heroSlides[slideIdx]) ||
                      (slideIdx === 0 ? heroImageUrl : '');
                    return (
                      <div key={slideIdx} className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl p-2">
                        <span className="text-[10px] font-extrabold text-[#1B4332] bg-[#E8F3EC] px-2 py-1 rounded-lg shrink-0">
                          Slide {slideIdx + 1}
                        </span>
                        <input
                          value={currentVal}
                          onChange={(e) => {
                            const val = e.target.value;
                            if (slideIdx === 0 && setHeroImageUrl) setHeroImageUrl(val);
                            if (setSiteContent) {
                              setSiteContent((prev) => {
                                const arr = Array.isArray(prev.heroSlides) ? [...prev.heroSlides] : ['', '', '', ''];
                                arr[slideIdx] = val;
                                return { ...prev, heroSlides: arr };
                              });
                            }
                          }}
                          placeholder={`Default Slide ${slideIdx + 1} image`}
                          className="flex-1 min-w-0 text-[11px] outline-none"
                        />
                        <label className="px-2 py-1 rounded-lg bg-[#1B4332] hover:bg-[#143326] text-white text-[10px] font-bold cursor-pointer flex items-center gap-1 shrink-0">
                          <Upload className="w-3 h-3" /> Upload
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              const url = await uploadProductImage(file);
                              if (url && setSiteContent) {
                                if (slideIdx === 0 && setHeroImageUrl) setHeroImageUrl(url);
                                setSiteContent((prev) => {
                                  const arr = Array.isArray(prev.heroSlides) ? [...prev.heroSlides] : ['', '', '', ''];
                                  arr[slideIdx] = url;
                                  return { ...prev, heroSlides: arr };
                                });
                              }
                            }}
                          />
                        </label>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Hero Headline</label>
                  <input
                    value={siteContent.heroTitle || ''}
                    onChange={(e) => setSiteContent && setSiteContent((prev) => ({ ...prev, heroTitle: e.target.value }))}
                    placeholder="Default translated headline"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Hero Button Text</label>
                  <input
                    value={siteContent.heroCta || ''}
                    onChange={(e) => setSiteContent && setSiteContent((prev) => ({ ...prev, heroCta: e.target.value }))}
                    placeholder="e.g., Explore Products"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white"
                  />
                </div>
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Hero Subtitle</label>
                <input
                  value={siteContent.heroSubtitle || ''}
                  onChange={(e) => setSiteContent && setSiteContent((prev) => ({ ...prev, heroSubtitle: e.target.value }))}
                  placeholder="Default translated subtitle"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white"
                />
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="font-bold text-[#1B4332]">2. Public Sections Text &amp; Visibility</div>
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Categories Section Title</label>
                  <input
                    value={siteContent.categoriesTitle || ''}
                    onChange={(e) => setSiteContent && setSiteContent((prev) => ({ ...prev, categoriesTitle: e.target.value }))}
                    placeholder="Browse by Exclusive Category"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Why Choose Section Title</label>
                  <input
                    value={siteContent.whyChooseTitle || ''}
                    onChange={(e) => setSiteContent && setSiteContent((prev) => ({ ...prev, whyChooseTitle: e.target.value }))}
                    placeholder="Why Choose GRAMSETU"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Catalogue / Featured Title</label>
                  <input
                    value={siteContent.catalogTitle || ''}
                    onChange={(e) => setSiteContent && setSiteContent((prev) => ({ ...prev, catalogTitle: e.target.value }))}
                    placeholder="All Rural Products & Collective Stock"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Footer Tagline</label>
                  <input
                    value={siteContent.footerTagline || ''}
                    onChange={(e) => setSiteContent && setSiteContent((prev) => ({ ...prev, footerTagline: e.target.value }))}
                    placeholder="Gaon to Growth · Collective Rural Commerce"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-1">
                {[
                  { key: 'showCategories', label: 'Show Categories Section' },
                  { key: 'showWhyChoose', label: 'Show Why Choose Section' },
                  { key: 'showCatalog', label: 'Show Product Catalogue' },
                  { key: 'showRegional', label: 'Show Regional States Filter' },
                  { key: 'showFolderGallery', label: 'Show Book / Folder Showcase' },
                ].map((toggle) => {
                  const checked = siteContent[toggle.key] !== false;
                  return (
                    <label key={toggle.key} className="inline-flex items-center gap-2 bg-white border border-slate-200 px-3 py-1.5 rounded-xl cursor-pointer font-semibold text-slate-700">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) =>
                          setSiteContent &&
                          setSiteContent((prev) => ({ ...prev, [toggle.key]: e.target.checked }))
                        }
                        className="accent-[#1B4332]"
                      />
                      {toggle.label}
                    </label>
                  );
                })}
              </div>
            </div>

            {/* 3. Book / Folder Archive Showcase Pages Editor */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="font-bold text-[#1B4332]">
                3. Book / Folder Archive Showcase Pages (5 Files — Edit Text &amp; Images)
              </div>
              <div className="space-y-3">
                {ARCHIVE_FOLDERS.map((folder, idx) => {
                  const ov = (siteContent.folderPages && siteContent.folderPages[folder.id]) || {};
                  const updateFolder = (field, val) => {
                    if (!setSiteContent) return;
                    setSiteContent((prev) => ({
                      ...prev,
                      folderPages: {
                        ...(prev.folderPages || {}),
                        [folder.id]: {
                          ...((prev.folderPages && prev.folderPages[folder.id]) || {}),
                          [field]: val,
                        },
                      },
                    }));
                  };
                  return (
                    <div key={folder.id} className="bg-white border border-slate-200 rounded-xl p-3 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#1B4332]">
                          File 0{idx + 1} · {folder.tabLabel}
                        </span>
                        <img
                          src={ov.image || folder.image}
                          alt={ov.title || folder.title}
                          className="w-10 h-10 rounded-lg object-cover border border-slate-200"
                        />
                      </div>
                      <div className="grid sm:grid-cols-2 gap-2">
                        <input
                          value={ov.title ?? ''}
                          onChange={(e) => updateFolder('title', e.target.value)}
                          placeholder={folder.title}
                          className="px-3 py-1.5 border border-slate-200 rounded-lg"
                        />
                        <input
                          value={ov.region ?? ''}
                          onChange={(e) => updateFolder('region', e.target.value)}
                          placeholder={folder.region}
                          className="px-3 py-1.5 border border-slate-200 rounded-lg"
                        />
                      </div>
                      <input
                        value={ov.summary ?? ''}
                        onChange={(e) => updateFolder('summary', e.target.value)}
                        placeholder={folder.summary}
                        className="w-full px-3 py-1.5 border border-slate-200 rounded-lg"
                      />
                      <div className="flex items-center gap-2">
                        <input
                          value={ov.image ?? ''}
                          onChange={(e) => updateFolder('image', e.target.value)}
                          placeholder={`Default image: ${folder.image}`}
                          className="flex-1 px-3 py-1.5 border border-slate-200 rounded-lg"
                        />
                        <label className="px-3 py-1.5 rounded-lg bg-[#1B4332] hover:bg-[#143326] text-white text-[11px] font-bold cursor-pointer flex items-center gap-1 shrink-0">
                          <Upload className="w-3.5 h-3.5" /> Upload Photo
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              const url = await uploadProductImage(file);
                              if (url) updateFolder('image', url);
                            }}
                          />
                        </label>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeSection === 'audit' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 animate-fade-up">
          <h2 className="text-lg font-bold text-slate-900">Platform Audit Logs ({auditLogs.length})</h2>
          <div className="space-y-2">
            {auditLogs.map((log) => (
              <div key={log.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs flex flex-wrap justify-between gap-2">
                <div>
                  <span className="font-bold text-[#1B4332]">{log.id}</span> ·{' '}
                  <span className="font-semibold text-slate-800">{log.actor}</span>: {log.action}
                </div>
                <span className="text-slate-400">{log.timestamp}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Full View Bulk Order / Enquiry Modal (portaled to document.body so it works from both Bulk Orders & Wholesale Enquiries) */}
      {fullViewOrder &&
        createPortal(
          <div
            onClick={() => setFullViewOrder(null)}
            className="fixed inset-0 z-[100] bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-white border border-slate-200 rounded-3xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl animate-fade-up"
            >
              <div className="bg-[#1B4332] text-white px-6 py-4 flex items-center justify-between shrink-0">
                <div>
                  <div className="text-[11px] font-bold text-[#FDE68A] uppercase tracking-wider">
                    Full Bulk Order Details · {fullViewOrder.rfq.id}
                  </div>
                  <h3 className="text-lg font-bold">{fullViewOrder.rfq.title}</h3>
                </div>
                <button
                  onClick={() => setFullViewOrder(null)}
                  className="p-1.5 rounded-full hover:bg-white/10 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-5 text-xs flex-1 overflow-y-auto">
                {/* Statuses + Order Info Grid */}
                <div className="grid sm:grid-cols-2 gap-4 bg-slate-50 border border-slate-200 rounded-2xl p-4">
                  <div className="space-y-1.5">
                    <div className="font-bold text-[#1B4332]">Buyer &amp; Delivery Details</div>
                    <div><strong>Buyer:</strong> {fullViewOrder.rfq.buyerName} {fullViewOrder.rfq.buyerPhone ? `(${fullViewOrder.rfq.buyerPhone})` : ''}</div>
                    <div><strong>Delivery Address:</strong> {fullViewOrder.rfq.deliveryLocation}</div>
                    <div><strong>Deadline:</strong> {fullViewOrder.rfq.deadline}</div>
                    {fullViewOrder.rfq.paymentMethod && (
                      <div>
                        <strong>Payment:</strong> {fullViewOrder.rfq.paymentMethod} ({fullViewOrder.rfq.paymentStatus || 'Unpaid'})
                      </div>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <div className="font-bold text-[#1B4332]">Order &amp; Status Summary</div>
                    <div><strong>Requested Qty:</strong> {fullViewOrder.rfq.quantity} {fullViewOrder.rfq.unit}s</div>
                    <div><strong>Target / Avg Rate:</strong> {formatINR(fullViewOrder.rfq.targetPrice)} / {fullViewOrder.rfq.unit}</div>
                    {fullViewOrder.mainOrder && (
                      <div><strong>Main Order:</strong> {fullViewOrder.mainOrder.id} · Total {formatINR(fullViewOrder.mainOrder.totalValue)}</div>
                    )}
                    <div className="flex flex-wrap gap-2 pt-1">
                      <span className="bg-[#E8F3EC] text-[#1B4332] font-bold px-2.5 py-1 rounded-full">
                        Admin: {fullViewOrder.adminStatusLabel}
                      </span>
                      <span className="bg-[#1B4332] text-white font-bold px-2.5 py-1 rounded-full">
                        Seller: {fullViewOrder.sellerStatusSummary}
                      </span>
                    </div>
                  </div>
                </div>

                {/* All Participating Sellers & Their Contributions */}
                <div className="space-y-2.5">
                  <div className="font-bold text-sm text-slate-900">
                    Participating Sellers ({fullViewOrder.contribList.length}) &amp; Unit Contributions
                  </div>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {fullViewOrder.contribList.map((c) => {
                      const sub = c.sub || fullViewOrder.subOrders.find((s) => s.sellerId === c.seller?.id);
                      return (
                        <div key={c.key} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                          <div className="flex justify-between items-start gap-2">
                            <div className="font-bold text-slate-900">{c.seller?.shopName || sub?.sellerName || 'Producer'}</div>
                            <span className="bg-[#1B4332] text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                              {c.qty > 0 ? `${c.qty} ${fullViewOrder.rfq.unit}s` : `Available: ${(c.availableReady || 0) + (c.availableFuture || 0)}`}
                            </span>
                          </div>
                          <div className="text-slate-600">
                            Owner: <strong>{c.seller?.name || 'Verified'}</strong> {c.seller?.mobile ? `· ${c.seller.mobile}` : ''}
                          </div>
                          <div className="text-slate-500">
                            {c.seller?.village ? `${c.seller.village}, ` : ''}{c.seller?.district}, {c.seller?.state}
                          </div>
                          <div className="pt-1.5 border-t border-slate-200 flex justify-between items-center">
                            <span>Ready: {c.readyQty} · Future: {c.futureQty}</span>
                            <span className="font-extrabold text-[#1B4332]">
                              {formatINR(c.total)} ({formatINR(c.rate)}/{fullViewOrder.rfq.unit})
                            </span>
                          </div>
                          {sub && (
                            <div className="text-[11px] font-bold text-[#B45309]">
                              Sub-Order {sub.id} Status: {sub.status} · QC: {sub.qcStatus}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </DashboardShell>
  );
}
