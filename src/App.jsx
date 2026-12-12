import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Storefront from './components/Storefront';
import ProcurementDesk from './components/ProcurementDesk';
import ProductDetailModal from './components/ProductDetailModal';
import MakerPassModal from './components/MakerPassModal';
import CartDrawer from './components/CartDrawer';
import { EnquiryModal, OrdersView } from './components/OrdersAndEnquiry';
import SellerDashboard from './components/SellerDashboard';
import AdminDashboard from './components/AdminDashboard';
import SellerRegisterModal from './components/SellerRegisterModal';
import { TRANSLATIONS } from './data/translations';
import { executeCollectiveReservation } from './utils/collectiveEngine';
import {
  INITIAL_CATEGORIES,
  INITIAL_SELLERS,
  INITIAL_PRODUCTS,
  INITIAL_ORDERS,
  INITIAL_ENQUIRIES,
  INITIAL_RFQS,
  INITIAL_OFFERS,
  INITIAL_MAKERPASS,
  INITIAL_COSTBOOK,
  INITIAL_AUDIT_LOGS,
} from './data/ruralSetuData';

function usePersistentState(key, defaultValue) {
  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : defaultValue;
    } catch {
      return defaultValue;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [key, state]);

  return [state, setState];
}

function getRouteFromPath() {
  const path = window.location.pathname.toLowerCase().replace(/\/+$/, '');
  if (path === '/admin') return '/admin';
  if (path === '/seller') return '/seller';
  return '/';
}

export default function App() {
  const [route, setRoute] = useState(getRouteFromPath);
  const [lang, setLang] = useState('en');
  const [activeView, setActiveView] = useState('home');

  const [categories, setCategories] = usePersistentState('gs_categories', INITIAL_CATEGORIES);
  const [sellers, setSellers] = usePersistentState('gs_sellers', INITIAL_SELLERS);
  const [products, setProducts] = usePersistentState('gs_products', INITIAL_PRODUCTS);
  const [orders, setOrders] = usePersistentState('gs_orders', INITIAL_ORDERS);
  const [enquiries, setEnquiries] = usePersistentState('gs_enquiries', INITIAL_ENQUIRIES);
  const [rfqs, setRfqs] = usePersistentState('gs_rfqs', INITIAL_RFQS);
  const [offers, setOffers] = usePersistentState('gs_offers', INITIAL_OFFERS);
  const [mainOrders, setMainOrders] = usePersistentState('gs_main_orders', []);
  const [subOrders, setSubOrders] = usePersistentState('gs_sub_orders', []);
  const [makerPasses] = usePersistentState('gs_makerpasses', INITIAL_MAKERPASS);
  const [costBook, setCostBook] = usePersistentState('gs_costbook', INITIAL_COSTBOOK);
  const [auditLogs, setAuditLogs] = usePersistentState('gs_audit_logs', INITIAL_AUDIT_LOGS);

  const [cart, setCart] = usePersistentState('gs_cart', []);
  const [wishlist, setWishlist] = usePersistentState('gs_wishlist', ['PROD-SAMB-1', 'PROD-001']);

  const [activeSellerId, setActiveSellerId] = useState('SEL-OD1');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedState, setSelectedState] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [activeMakerPassId, setActiveMakerPassId] = useState(null);
  const [enquiryProduct, setEnquiryProduct] = useState(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSellerRegOpen, setIsSellerRegOpen] = useState(false);
  const [toast, setToast] = useState('');

  useEffect(() => {
    const onPopState = () => setRoute(getRouteFromPath());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigateRoute = (targetPath) => {
    window.history.pushState({}, '', targetPath);
    setRoute(targetPath);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3400);
  };

  const addAudit = (actor, action) => {
    setAuditLogs((prev) => [
      {
        id: `AUD-${Math.floor(1000 + Math.random() * 9000)}`,
        timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
        actor,
        action,
      },
      ...prev,
    ]);
  };

  const handleExportData = () => {
    const payload = { sellers, categories, products, rfqs, offers, mainOrders, subOrders, orders, auditLogs };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gramsetu-ai-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported GRAMSETU AI data!');
  };

  const handleAddToCart = (product, qty = 1) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.productId === product.id);
      if (existing) {
        return prev.map((i) =>
          i.productId === product.id ? { ...i, qty: i.qty + qty } : i
        );
      }
      return [...prev, { productId: product.id, qty }];
    });
    showToast(`Added ${qty} × ${product.title} to cart`);
  };

  const handleUpdateCartQty = (productId, qty) => {
    if (qty < 1) {
      setCart((prev) => prev.filter((i) => i.productId !== productId));
      return;
    }
    setCart((prev) =>
      prev.map((i) => (i.productId === productId ? { ...i, qty } : i))
    );
  };

  const handleRemoveCartItem = (productId) => {
    setCart((prev) => prev.filter((i) => i.productId !== productId));
  };

  const handleCheckout = ({ buyerName, paymentMethod, sellerGroups }) => {
    const newOrders = sellerGroups.map((group) => {
      const hasWholesale = group.items.some((i) => i.summary.isWholesale);
      return {
        id: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
        buyerName,
        buyerType: hasWholesale ? 'B2B Wholesale' : 'B2C Retail',
        createdAt: new Date().toISOString().slice(0, 10),
        sellerId: group.seller?.id || 'SEL-101',
        sellerName: group.seller?.shopName || 'Rural Seller',
        items: group.items.map((i) => ({
          productId: i.product.id,
          title: i.product.title,
          qty: i.summary.qty,
          unitPrice: i.summary.unitPrice,
          lineTotal: i.summary.totalPrice,
        })),
        total: group.subtotal,
        paymentMethod,
        status: 'Pending',
      };
    });

    setOrders((prev) => [...newOrders, ...prev]);
    setCart([]);
    setActiveView('orders');
    addAudit(buyerName, `Placed ${newOrders.length} checkout order(s)`);
    showToast(
      `Placed ${newOrders.length} seller-specific order${newOrders.length > 1 ? 's' : ''}!`
    );
  };

  // Collective Supply Engine handlers
  const handleCreateRfq = (newRfq) => {
    setRfqs((prev) => [newRfq, ...prev]);
    addAudit(newRfq.buyerName, `Created ${newRfq.id}: ${newRfq.quantity} ${newRfq.unit}s`);
    showToast(`Published ${newRfq.id} — matched eligible producers!`);
  };

  const handleToggleOfferSelection = (offerId) => {
    setOffers((prev) =>
      prev.map((o) => (o.id === offerId ? { ...o, selected: !o.selected } : o))
    );
  };

  const handleExecuteReservation = (rfq, selectedOffers) => {
    const result = executeCollectiveReservation({
      rfq,
      selectedOffers,
      products,
      sellers,
    });
    if (result.error) {
      showToast(result.error);
      return;
    }
    setProducts(result.updatedProducts);
    setMainOrders((prev) => [result.mainOrder, ...prev]);
    setSubOrders((prev) => [...result.subOrders, ...prev]);
    setRfqs((prev) =>
      prev.map((r) => (r.id === rfq.id ? { ...r, status: 'Confirmed / Reserved' } : r))
    );
    setAuditLogs((prev) => [...result.auditEntries, ...prev]);
    showToast(
      `Created ${result.mainOrder.id} with ${result.subOrders.length} supplier sub-orders!`
    );
  };

  const handleSubmitOffer = (offerData) => {
    const newOffer = {
      id: `OFF-${Math.floor(100 + Math.random() * 900)}`,
      ...offerData,
      sampleStatus: 'Pending',
      selected: false,
      status: 'Offer Received',
    };
    setOffers((prev) => [newOffer, ...prev]);
    addAudit(offerData.sellerId, `Submitted offer ${newOffer.id} for ${offerData.rfqId}`);
    showToast(`Offer ${newOffer.id} submitted for ${offerData.rfqId}!`);
  };

  const handleSaveCostSheet = (sheet) => {
    setCostBook((prev) => [sheet, ...prev]);
    addAudit('Producer CostBook', `Saved cost sheet for ${sheet.productName}`);
    showToast('FairShare CostBook sheet saved!');
  };

  const handleToggleWishlist = (productId) => {
    setWishlist((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  const handleSubmitEnquiry = (enq) => {
    setEnquiries((prev) => [
      {
        id: `ENQ-${Math.floor(100 + Math.random() * 900)}`,
        ...enq,
        status: 'Pending Quote',
        createdAt: new Date().toISOString().slice(0, 10),
      },
      ...prev,
    ]);
    showToast('Wholesale enquiry sent to producer!');
  };

  const handleAddProduct = (newProduct) => {
    setProducts((prev) => [newProduct, ...prev]);
    addAudit(newProduct.sellerId, `Published product ${newProduct.title}`);
    showToast(`Published "${newProduct.title}" to GRAMSETU AI!`);
  };

  const handleUpdateOrderStatus = (orderId, status) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status } : o))
    );
    addAudit('Producer', `Updated order ${orderId} status to ${status}`);
    showToast(`Order ${orderId} marked as ${status}`);
  };

  const handleUpdateEnquiryStatus = (enqId, status) => {
    setEnquiries((prev) =>
      prev.map((e) => (e.id === enqId ? { ...e, status } : e))
    );
    showToast('Wholesale quote accepted!');
  };

  const handleRegisterSeller = (newSeller) => {
    setSellers((prev) => [newSeller, ...prev]);
    addAudit(newSeller.name, `Applied for producer verification (${newSeller.shopName})`);
    showToast('Producer application submitted! Open /admin to approve.');
  };

  const handleApproveSeller = (sellerId) => {
    setSellers((prev) =>
      prev.map((s) => (s.id === sellerId ? { ...s, status: 'approved' } : s))
    );
    addAudit('Super Admin', `Approved producer ${sellerId}`);
    showToast('Producer approved & live on GRAMSETU AI!');
  };

  const handleRejectSeller = (sellerId) => {
    setSellers((prev) => prev.filter((s) => s.id !== sellerId));
    addAudit('Super Admin', `Rejected producer ${sellerId}`);
    showToast('Producer application removed.');
  };

  const handleAddCategory = (cat) => {
    setCategories((prev) => [...prev, cat]);
    addAudit('Super Admin', `Added category ${cat.name}`);
    showToast(`Category "${cat.name}" added!`);
  };

  const cartCount = cart.reduce((sum, i) => sum + i.qty, 0);
  const activeMakerPass = makerPasses.find((m) => m.id === activeMakerPassId) || null;

  if (route === '/admin') {
    return (
      <>
        <AdminDashboard
          sellers={sellers}
          categories={categories}
          orders={orders}
          products={products}
          enquiries={enquiries}
          auditLogs={auditLogs}
          onApproveSeller={handleApproveSeller}
          onRejectSeller={handleRejectSeller}
          onAddCategory={handleAddCategory}
          onNavigateHome={() => navigateRoute('/')}
          onExportData={handleExportData}
        />
        {toast && (
          <div className="fixed bottom-5 right-5 z-50 bg-[#1B4332] text-white border border-[#FBBF24] px-4 py-2.5 rounded-xl shadow-lg text-xs font-bold">
            {toast}
          </div>
        )}
      </>
    );
  }

  if (route === '/seller') {
    return (
      <>
        <SellerDashboard
          sellers={sellers}
          activeSellerId={activeSellerId}
          setActiveSellerId={setActiveSellerId}
          products={products}
          categories={categories}
          orders={orders}
          enquiries={enquiries}
          rfqs={rfqs}
          subOrders={subOrders}
          costBook={costBook}
          onSaveCostSheet={handleSaveCostSheet}
          onSubmitOffer={handleSubmitOffer}
          onAddProduct={handleAddProduct}
          onUpdateOrderStatus={handleUpdateOrderStatus}
          onUpdateEnquiryStatus={handleUpdateEnquiryStatus}
          onNavigateHome={() => navigateRoute('/')}
          onExportData={handleExportData}
        />
        {toast && (
          <div className="fixed bottom-5 right-5 z-50 bg-[#1B4332] text-white border border-[#FBBF24] px-4 py-2.5 rounded-xl shadow-lg text-xs font-bold">
            {toast}
          </div>
        )}
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F5]">
      <Header
        t={t}
        lang={lang}
        setLang={setLang}
        activeView={activeView}
        setActiveView={setActiveView}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
        categories={categories}
        cartCount={cartCount}
        wishlistCount={wishlist.length}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenSellerRegister={() => setIsSellerRegOpen(true)}
        onNavigateRoute={navigateRoute}
      />

      <main className="flex-1">
        {(activeView === 'home' || activeView === 'products' || activeView === 'wholesale') && (
          <Storefront
            t={t}
            activeView={activeView}
            setActiveView={setActiveView}
            categories={categories}
            products={products}
            sellers={sellers}
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
            selectedState={selectedState}
            setSelectedState={setSelectedState}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            wishlist={wishlist}
            onToggleWishlist={handleToggleWishlist}
            onSelectProduct={setSelectedProduct}
            onQuickAdd={handleAddToCart}
            onOpenEnquiry={setEnquiryProduct}
            onOpenMakerPass={setActiveMakerPassId}
            onNavigateRoute={navigateRoute}
          />
        )}

        {activeView === 'procurement' && (
          <ProcurementDesk
            rfqs={rfqs}
            offers={offers}
            products={products}
            sellers={sellers}
            categories={categories}
            mainOrders={mainOrders}
            subOrders={subOrders}
            onCreateRfq={handleCreateRfq}
            onToggleOfferSelection={handleToggleOfferSelection}
            onExecuteReservation={handleExecuteReservation}
            onOpenMakerPass={setActiveMakerPassId}
          />
        )}

        {activeView === 'orders' && (
          <OrdersView orders={orders} enquiries={enquiries} />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-[#1B4332] text-[#D1FAE5] py-8 px-4 mt-auto">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4 text-xs">
          <div>
            <div className="font-serif-display text-lg font-bold text-white">
              GRAMSETU <span className="text-[#FBBF24]">AI</span> · UTKALOOM
            </div>
            <p className="text-[#A7F3D0] mt-0.5">
              Gaon to Growth — Turning fragmented rural capacity into organised collective supply.
            </p>
          </div>
          <div className="flex flex-wrap gap-5 text-[#D1FAE5]">
            <button onClick={() => setActiveView('home')} className="hover:text-white cursor-pointer">
              Home
            </button>
            <button onClick={() => setActiveView('procurement')} className="hover:text-[#FBBF24] cursor-pointer">
              Procurement Desk
            </button>
            <button onClick={() => navigateRoute('/seller')} className="hover:text-[#FBBF24] font-semibold cursor-pointer">
              Producer Panel (/seller)
            </button>
            <button onClick={() => navigateRoute('/admin')} className="hover:text-[#FBBF24] font-semibold cursor-pointer">
              Admin Panel (/admin)
            </button>
          </div>
        </div>
      </footer>

      <ProductDetailModal
        product={selectedProduct}
        seller={sellers.find((s) => s.id === selectedProduct?.sellerId)}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
        onOpenEnquiry={setEnquiryProduct}
      />

      <MakerPassModal
        makerPass={activeMakerPass}
        onClose={() => setActiveMakerPassId(null)}
      />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        products={products}
        sellers={sellers}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onCheckout={handleCheckout}
      />

      <EnquiryModal
        product={enquiryProduct}
        onClose={() => setEnquiryProduct(null)}
        onSubmit={handleSubmitEnquiry}
      />

      <SellerRegisterModal
        isOpen={isSellerRegOpen}
        onClose={() => setIsSellerRegOpen(false)}
        onRegister={handleRegisterSeller}
      />

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#1B4332] text-white border border-[#FBBF24] px-4 py-2.5 rounded-xl shadow-lg text-xs font-bold">
          {toast}
        </div>
      )}
    </div>
  );
}
