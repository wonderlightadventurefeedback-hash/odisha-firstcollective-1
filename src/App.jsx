import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Storefront from './components/Storefront';
import GalleryPage from './components/GalleryPage';
import AboutPage from './components/AboutPage';
import ProfilePage from './components/ProfilePage';
import ProcurementDesk from './components/ProcurementDesk';
import ProductDetailModal from './components/ProductDetailModal';
import MakerPassModal from './components/MakerPassModal';
import CartDrawer from './components/CartDrawer';
import { EnquiryModal, OrdersView } from './components/OrdersAndEnquiry';
import SellerDashboard from './components/SellerDashboard';
import AdminDashboard from './components/AdminDashboard';
import SellerRegisterModal from './components/SellerRegisterModal';
import { AuthModal, AdminLoginGate, CompleteProfileModal } from './components/AuthPages';
import BuyerChatbot from './components/BuyerChatbot';
import { TRANSLATIONS } from './data/translations';
import { executeCollectiveReservation, matchSuppliersForRfq } from './utils/collectiveEngine';
import { executePooledCheckout } from './utils/pooledEngine';
import { INITIAL_CATEGORIES } from './data/ruralSetuData';
import {
  supabase,
  checkSupabaseTables,
  fetchTable,
  upsertRow,
  upsertRows,
  updateRowStatus,
  deleteRow,
  fetchOrCreateProfile,
  signOutUser,
} from './utils/supabaseClient';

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

  // Database-backed state (no hardcoded mock records)
  const [categories, setCategories] = usePersistentState('gs_categories_db', INITIAL_CATEGORIES);
  const [sellers, setSellers] = usePersistentState('gs_sellers_db', []);
  const [products, setProducts] = usePersistentState('gs_products_db', []);
  const [orders, setOrders] = usePersistentState('gs_orders_db', []);
  const [enquiries, setEnquiries] = usePersistentState('gs_enquiries_db', []);
  const [rfqs, setRfqs] = usePersistentState('gs_rfqs_db', []);
  const [offers, setOffers] = usePersistentState('gs_offers_db', []);
  const [mainOrders, setMainOrders] = usePersistentState('gs_main_orders_db', []);
  const [subOrders, setSubOrders] = usePersistentState('gs_sub_orders_db', []);
  const [reviews, setReviews] = usePersistentState('gs_reviews_db', []);
  const [makerPasses] = useState([]);
  const [costBook, setCostBook] = usePersistentState('gs_costbook_db', []);
  const [auditLogs, setAuditLogs] = usePersistentState('gs_audit_logs_db', []);

  const [cart, setCart] = usePersistentState('gs_cart_db', []);
  const [wishlist, setWishlist] = usePersistentState('gs_wishlist_db', []);

  const [activeSellerId, setActiveSellerId] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedState, setSelectedState] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [heroOverlayOpacity, setHeroOverlayOpacity] = usePersistentState('gs_hero_opacity', 35);
  const [heroImageUrl, setHeroImageUrl] = usePersistentState('gs_hero_image', '');
  const [siteContent, setSiteContent] = usePersistentState('gs_site_content', {});

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedPoolGroup, setSelectedPoolGroup] = useState(null);
  const [activeMakerPassId, setActiveMakerPassId] = useState(null);
  const [enquiryProduct, setEnquiryProduct] = useState(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSellerRegOpen, setIsSellerRegOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authInitialRole, setAuthInitialRole] = useState('buyer');
  const [showCompleteProfile, setShowCompleteProfile] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [currentProfile, setCurrentProfile] = useState(null);
  const [toast, setToast] = useState('');
  const [dbStatus, setDbStatus] = useState({ connected: false, tablesReady: false, reason: 'Checking...' });

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (session?.user) {
        setCurrentUser(session.user);
        const prof = await fetchOrCreateProfile(session.user);
        setCurrentProfile(prof);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        if (session?.user) {
          setCurrentUser(session.user);
          const prof = await fetchOrCreateProfile(session.user);
          setCurrentProfile(prof);
        } else {
          setCurrentUser(null);
          setCurrentProfile(null);
        }
      }
    );
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    let active = true;
    async function initSupabase() {
      const status = await checkSupabaseTables();
      if (!active) return;
      setDbStatus(status);

      if (status.tablesReady) {
        const [sbCats, sbSellers, sbProds, sbRfqs, sbOffers, sbMain, sbSubs, sbOrders, sbEnq, sbLogs, sbReviews] =
          await Promise.all([
            fetchTable('categories'),
            fetchTable('sellers'),
            fetchTable('products'),
            fetchTable('rfqs'),
            fetchTable('offers'),
            fetchTable('main_orders'),
            fetchTable('sub_orders'),
            fetchTable('orders'),
            fetchTable('enquiries'),
            fetchTable('audit_logs'),
            fetchTable('reviews'),
          ]);

        if (!active) return;
        if (sbCats) setCategories(sbCats); else upsertRows('categories', INITIAL_CATEGORIES);
        if (sbSellers) setSellers(sbSellers);
        if (sbProds) setProducts(sbProds);
        if (sbRfqs) setRfqs(sbRfqs);
        if (sbOffers) setOffers(sbOffers);
        if (sbMain) setMainOrders(sbMain);
        if (sbSubs) setSubOrders(sbSubs);
        if (sbOrders) setOrders(sbOrders);
        if (sbEnq) setEnquiries(sbEnq);
        if (sbLogs) setAuditLogs(sbLogs);
        if (sbReviews) setReviews(sbReviews);
      }
    }
    initSupabase();
    return () => { active = false; };
  }, []);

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
    const entry = {
      id: `AUD-${Math.floor(1000 + Math.random() * 9000)}`,
      timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
      actor,
      action,
    };
    setAuditLogs((prev) => [entry, ...prev]);
    upsertRow('audit_logs', entry);
  };

  const handleExportData = () => {
    const payload = { sellers, categories, products, rfqs, offers, mainOrders, subOrders, orders, reviews, auditLogs };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gramsetu-ai-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported GRAMSETU AI data!');
  };

  const handleAddToCart = (product, qty = 1, poolKey = null) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.productId === product.id);
      if (existing) {
        return prev.map((i) =>
          i.productId === product.id ? { ...i, qty: i.qty + qty, poolKey: poolKey || i.poolKey } : i
        );
      }
      return [...prev, { productId: product.id, qty, poolKey }];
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

  const handleCheckout = ({ buyerName, buyerPhone, address, paymentMethod }) => {
    const res = executePooledCheckout({
      cartItems: cart,
      products,
      sellers,
      buyerName,
      buyerPhone,
      address,
      paymentMethod,
    });
    if (res.error) {
      showToast(res.error);
      return;
    }

    setProducts(res.updatedProducts);
    upsertRows('products', res.updatedProducts);
    setOrders((prev) => [...res.childOrders, ...prev]);
    upsertRows('orders', res.childOrders);
    setAuditLogs((prev) => [...res.auditEntries, ...prev]);
    upsertRows('audit_logs', res.auditEntries);
    setCart([]);
    setActiveView('orders');
    showToast(
      `Order ${res.parentOrderId} placed across ${res.childOrders.length} seller shipment${res.childOrders.length > 1 ? 's' : ''}!`
    );
  };

  const handleSubmitReview = ({ orderId, productId, buyerName, rating, comment }) => {
    const newReview = {
      id: `REV-${Math.floor(1000 + Math.random() * 9000)}`,
      orderId,
      productId,
      buyerName,
      rating: Number(rating),
      comment,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setReviews((prev) => [newReview, ...prev]);
    upsertRow('reviews', newReview);

    if (productId) {
      setProducts((prev) =>
        prev.map((p) => {
          if (p.id === productId) {
            const count = (p.reviewsCount || 0) + 1;
            const avg = (((p.rating || 5) * (p.reviewsCount || 0)) + Number(rating)) / count;
            const updated = { ...p, reviewsCount: count, rating: Number(avg.toFixed(1)) };
            upsertRow('products', updated);
            return updated;
          }
          return p;
        })
      );
    }

    addAudit(buyerName, `Submitted ${rating}-star feedback for order ${orderId}`);
    showToast('Thank you! Your feedback has been saved.');
  };

  const handleCreateRfq = (newRfq) => {
    setRfqs((prev) => [newRfq, ...prev]);
    upsertRow('rfqs', newRfq);

    // Automatically generate initial supplier offers from matched sellers so Weighted Avg Rate is live immediately
    const matches = matchSuppliersForRfq(newRfq, products, sellers);
    let remaining = Number(newRfq.quantity || 0);
    const autoOffers = [];

    for (const m of matches) {
      if (remaining <= 0) break;
      const takeReady = Math.min(remaining, m.availableReady);
      const takeFuture = Math.min(remaining - takeReady, m.availableFuture);
      const totalTake = takeReady + takeFuture;
      if (totalTake <= 0) continue;

      autoOffers.push({
        id: `OFF-${Math.floor(100 + Math.random() * 900)}`,
        rfqId: newRfq.id,
        sellerId: m.seller.id,
        productId: m.product.id,
        readyQty: takeReady,
        futureQty: takeFuture,
        offeredQty: totalTake,
        ratePerUnit: Number(m.product.wholesalePrice || m.product.retailPrice),
        dispatchDate: newRfq.deadline,
        sampleStatus: 'Pending',
        selected: true,
        status: 'Offer Received',
        isSample: false,
      });
      remaining -= totalTake;
    }

    if (autoOffers.length > 0) {
      setOffers((prev) => [...autoOffers, ...prev]);
      upsertRows('offers', autoOffers);
    }

    addAudit(newRfq.buyerName, `Created ${newRfq.id}: ${newRfq.quantity} ${newRfq.unit}s (${autoOffers.length} matched offers)`);
    showToast(`Published ${newRfq.id} with ${autoOffers.length} matched supplier offer(s)!`);
  };

  const handleToggleOfferSelection = (offerId) => {
    setOffers((prev) =>
      prev.map((o) => {
        if (o.id === offerId) {
          const updated = { ...o, selected: !o.selected };
          upsertRow('offers', updated);
          return updated;
        }
        return o;
      })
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
    upsertRows('products', result.updatedProducts);
    setMainOrders((prev) => [result.mainOrder, ...prev]);
    upsertRow('main_orders', result.mainOrder);
    setSubOrders((prev) => [...result.subOrders, ...prev]);
    upsertRows('sub_orders', result.subOrders);
    setRfqs((prev) =>
      prev.map((r) => {
        if (r.id === rfq.id) {
          const updated = { ...r, status: 'Confirmed / Reserved' };
          upsertRow('rfqs', updated);
          return updated;
        }
        return r;
      })
    );
    setAuditLogs((prev) => [...result.auditEntries, ...prev]);
    upsertRows('audit_logs', result.auditEntries);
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
    upsertRow('offers', newOffer);
    addAudit(offerData.sellerId, `Submitted offer ${newOffer.id} for ${offerData.rfqId}`);
    showToast(`Offer ${newOffer.id} submitted for ${offerData.rfqId}!`);
  };

  const handleUpdateSubOrderQc = (subOrderId, qcStatus) => {
    setSubOrders((prev) =>
      prev.map((s) => {
        if (s.id === subOrderId) {
          const updated = { ...s, qcStatus };
          upsertRow('sub_orders', updated);
          return updated;
        }
        return s;
      })
    );
    addAudit('Collective QC', `Updated ${subOrderId} QC status to ${qcStatus}`);
    showToast(`${subOrderId}: ${qcStatus}`);
  };

  const handleUpdateSubOrderStatus = async (subOrderId, status) => {
    let targetMainId = null;
    const nextSubs = subOrders.map((s) => {
      if (s.id === subOrderId) {
        targetMainId = s.mainOrderId;
        return { ...s, status };
      }
      return s;
    });
    setSubOrders(nextSubs);
    await updateRowStatus('sub_orders', subOrderId, status);

    if (targetMainId) {
      const siblings = nextSubs.filter((s) => s.mainOrderId === targetMainId);
      const nextMainStatus = siblings.every((s) => s.status === 'Delivered')
        ? 'Delivered'
        : siblings.some((s) => s.status === 'Dispatched')
        ? 'Dispatched'
        : siblings.some((s) => s.status === 'In Production' || s.status === 'Quality Check')
        ? 'In Production'
        : 'Confirmed / Reserved';
      setMainOrders((prev) =>
        prev.map((m) => (m.id === targetMainId ? { ...m, status: nextMainStatus } : m))
      );
      await updateRowStatus('main_orders', targetMainId, nextMainStatus);
    }

    addAudit('Seller', `Updated sub-order ${subOrderId} status to ${status}`);
    showToast(`Sub-order ${subOrderId} updated to ${status}`);
  };

  const handlePlaceBulkOrder = (rfq, details = {}) => {
    const matches = matchSuppliersForRfq(rfq, products, sellers);
    let remaining = Number(rfq.quantity || 0);
    const autoOffers = [];

    for (const m of matches) {
      if (remaining <= 0) break;
      const takeReady = Math.min(remaining, m.availableReady);
      const takeFuture = Math.min(remaining - takeReady, m.availableFuture);
      const totalTake = takeReady + takeFuture;
      if (totalTake <= 0) continue;

      autoOffers.push({
        id: `OFF-${Math.floor(100 + Math.random() * 900)}`,
        rfqId: rfq.id,
        sellerId: m.seller.id,
        productId: m.product.id,
        readyQty: takeReady,
        futureQty: takeFuture,
        offeredQty: totalTake,
        ratePerUnit: Number(m.product.wholesalePrice || m.product.retailPrice),
        dispatchDate: rfq.deadline,
        sampleStatus: 'Pending',
        selected: true,
        status: 'Buyer Ordered',
        isSample: false,
      });
      remaining -= totalTake;
    }

    if (autoOffers.length > 0) {
      setOffers((prev) => [...autoOffers, ...prev]);
      upsertRows('offers', autoOffers);
    }

    const buyerName = details.buyerName || rfq.buyerName;
    setRfqs((prev) =>
      prev.map((r) => {
        if (r.id === rfq.id) {
          const updated = {
            ...r,
            buyerName,
            buyerPhone: details.buyerPhone || r.buyerPhone || '',
            deliveryLocation: details.deliveryLocation || r.deliveryLocation,
            paymentMethod: details.paymentMethod || 'Pay on Approval',
            paymentStatus: details.paymentStatus || 'Unpaid (Submit Only)',
            status: 'Pending Admin Approval',
          };
          upsertRow('rfqs', updated);
          return updated;
        }
        return r;
      })
    );
    addAudit(buyerName, `Submitted Bulk Order ${rfq.id} (${details.paymentMethod || 'Unpaid'}) — awaiting Admin approval`);
    showToast(`Bulk Order ${rfq.id} submitted! Awaiting Admin confirmation.`);
  };

  const handleCancelRfq = (rfq) => {
    setRfqs((prev) => prev.filter((r) => r.id !== rfq.id));
    deleteRow('rfqs', rfq.id);
    const linkedOffers = offers.filter((o) => o.rfqId === rfq.id);
    setOffers((prev) => prev.filter((o) => o.rfqId !== rfq.id));
    linkedOffers.forEach((o) => deleteRow('offers', o.id));
    addAudit(rfq.buyerName || 'Buyer', `Cancelled ${rfq.id} before Admin confirmation`);
    showToast(`Cancelled ${rfq.id}`);
  };

  const handleAdminApproveRfq = (rfq) => {
    setRfqs((prev) =>
      prev.map((r) => {
        if (r.id === rfq.id) {
          const updated = { ...r, status: 'Approved (Ready to Transfer)' };
          upsertRow('rfqs', updated);
          return updated;
        }
        return r;
      })
    );
    addAudit('Super Admin', `Approved Bulk Order ${rfq.id} for ${rfq.buyerName}`);
    showToast(`${rfq.id} approved! Buyer sees order placed. Click Transfer to Seller(s) next.`);
  };

  const handleAdminConfirmRfq = (rfq) => {
    let rfqOffers = offers.filter((o) => o.rfqId === rfq.id && o.selected);
    if (rfqOffers.length === 0) {
      rfqOffers = offers.filter((o) => o.rfqId === rfq.id);
    }

    if (rfqOffers.length === 0) {
      const matches = matchSuppliersForRfq(rfq, products, sellers);
      let rem = Number(rfq.quantity || 0);
      for (const m of matches) {
        if (rem <= 0) break;
        const readyTake = Math.min(rem, m.availableReady);
        const futureTake = Math.min(rem - readyTake, m.availableFuture);
        const tot = readyTake + futureTake;
        if (tot <= 0) continue;
        rfqOffers.push({
          id: `OFF-${Math.floor(100 + Math.random() * 900)}`,
          rfqId: rfq.id,
          sellerId: m.seller.id,
          productId: m.product.id,
          readyQty: readyTake,
          futureQty: futureTake,
          offeredQty: tot,
          ratePerUnit: Number(m.product.wholesalePrice || m.product.retailPrice),
          dispatchDate: rfq.deadline,
          selected: true,
          status: 'Confirmed',
        });
        rem -= tot;
      }
      if (rfqOffers.length > 0) {
        setOffers((prev) => [...rfqOffers, ...prev]);
        upsertRows('offers', rfqOffers);
      }
    }

    if (rfqOffers.length === 0) {
      showToast('No matching seller stock/capacity available for this RFQ.');
      return;
    }

    const res = executeCollectiveReservation({
      rfq,
      selectedOffers: rfqOffers,
      products,
      sellers,
    });
    if (res.error) {
      showToast(res.error);
      return;
    }

    // Attach shared deliveryLocation to every seller sub-order
    const subsWithDelivery = res.subOrders.map((s) => ({
      ...s,
      deliveryLocation: rfq.deliveryLocation,
    }));

    setProducts(res.updatedProducts);
    upsertRows('products', res.updatedProducts);
    setMainOrders((prev) => [res.mainOrder, ...prev]);
    upsertRow('main_orders', res.mainOrder);
    setSubOrders((prev) => [...subsWithDelivery, ...prev]);
    upsertRows('sub_orders', subsWithDelivery);
    setRfqs((prev) =>
      prev.map((r) => {
        if (r.id === rfq.id) {
          const updated = { ...r, status: 'Transferred to Seller(s)' };
          upsertRow('rfqs', updated);
          return updated;
        }
        return r;
      })
    );
    setAuditLogs((prev) => [...res.auditEntries, ...prev]);
    upsertRows('audit_logs', res.auditEntries);
    showToast(
      `Transferred ${rfq.id} to ${subsWithDelivery.length} seller(s) for ${rfq.deliveryLocation}!`
    );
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
    const newEnq = {
      id: `ENQ-${Math.floor(100 + Math.random() * 900)}`,
      ...enq,
      status: 'Pending Quote',
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setEnquiries((prev) => [newEnq, ...prev]);
    upsertRow('enquiries', newEnq);
    showToast('Wholesale enquiry sent to producer!');
  };

  const handleAddProduct = (newProduct) => {
    setProducts((prev) => [newProduct, ...prev]);
    upsertRow('products', newProduct);
    addAudit(newProduct.sellerId, `Published product ${newProduct.title}`);
    showToast(`Published "${newProduct.title}" to database!`);
  };

  const handleUpdateProduct = (updatedProduct) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === updatedProduct.id ? updatedProduct : p))
    );
    upsertRow('products', updatedProduct);
    addAudit('Admin', `Updated product ${updatedProduct.title}`);
    showToast(`Updated "${updatedProduct.title}"!`);
  };

  const handleDeleteProduct = (productId) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    deleteRow('products', productId);
    addAudit('Admin', `Deleted product ${productId}`);
    showToast(`Deleted product ${productId}`);
  };

  const handleDeleteOrder = (orderId) => {
    setOrders((prev) => prev.filter((o) => o.id !== orderId));
    deleteRow('orders', orderId);
    addAudit('Admin', `Deleted order ${orderId}`);
    showToast(`Deleted order ${orderId}`);
  };

  const handleUpdateOrderStatus = async (orderId, status) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status } : o))
    );
    await updateRowStatus('orders', orderId, status);
    addAudit('Producer', `Updated order ${orderId} status to ${status}`);
    showToast(
      status === 'Delivered'
        ? `Order ${orderId} Delivered! Buyer can now leave feedback.`
        : `Order ${orderId} marked as ${status}`
    );
  };

  const handleUpdateEnquiryStatus = (enqId, status) => {
    setEnquiries((prev) =>
      prev.map((e) => {
        if (e.id === enqId) {
          const updated = { ...e, status };
          upsertRow('enquiries', updated);
          return updated;
        }
        return e;
      })
    );
    showToast('Wholesale quote accepted!');
  };

  const handleRegisterSeller = (newSeller) => {
    setSellers((prev) => [newSeller, ...prev]);
    upsertRow('sellers', newSeller);
    addAudit(newSeller.name, `Applied for producer verification (${newSeller.shopName})`);
    showToast('Producer application submitted! Open /admin to approve.');
  };

  const handleApproveSeller = (sellerId) => {
    setSellers((prev) =>
      prev.map((s) => {
        if (s.id === sellerId) {
          const updated = { ...s, status: 'approved', rejectionReason: '' };
          upsertRow('sellers', updated);
          return updated;
        }
        return s;
      })
    );
    addAudit('Super Admin', `Approved producer ${sellerId}`);
    showToast('Producer approved & live!');
  };

  const handleUpdateSellerStatus = (sellerId, status, rejectionReason = '') => {
    setSellers((prev) =>
      prev.map((s) => {
        if (s.id === sellerId) {
          const updated = { ...s, status, rejectionReason };
          upsertRow('sellers', updated);
          return updated;
        }
        return s;
      })
    );
    addAudit('Super Admin', `Set seller ${sellerId} status to ${status}`);
    showToast(`Seller status updated to ${status}`);
  };

  const handleCancelSellerApproval = (sellerId) => {
    setSellers((prev) =>
      prev.map((s) => {
        if (s.id === sellerId) {
          const updated = { ...s, status: 'pending' };
          upsertRow('sellers', updated);
          return updated;
        }
        return s;
      })
    );
    addAudit('Super Admin', `Cancelled approval for producer ${sellerId}`);
    showToast('Seller approval cancelled (moved to Pending).');
  };

  const handleRejectSeller = (sellerId) => {
    setSellers((prev) => prev.filter((s) => s.id !== sellerId));
    deleteRow('sellers', sellerId);
    addAudit('Super Admin', `Rejected producer ${sellerId}`);
    showToast('Producer application removed.');
  };

  const handleAddCategory = (cat) => {
    setCategories((prev) => [...prev, cat]);
    upsertRow('categories', cat);
    addAudit('Super Admin', `Added category ${cat.name}`);
    showToast(`Category "${cat.name}" added!`);
  };

  const handleUpdateCategory = (updatedCat) => {
    setCategories((prev) =>
      prev.map((c) => (c.id === updatedCat.id ? updatedCat : c))
    );
    upsertRow('categories', updatedCat);
    addAudit('Super Admin', `Updated category ${updatedCat.name}`);
    showToast(`Category "${updatedCat.name}" updated!`);
  };

  const handleDeleteCategory = (catId) => {
    setCategories((prev) => prev.filter((c) => c.id !== catId));
    deleteRow('categories', catId);
    addAudit('Super Admin', `Deleted category ${catId}`);
    showToast('Category deleted.');
  };

  const handleAuthSuccess = async (user, role, explicitProfile) => {
    setCurrentUser(user);
    const prof = explicitProfile || (await fetchOrCreateProfile(user, role));
    setCurrentProfile(prof);

    if (prof?.role === 'seller' && prof?.shopName) {
      setSellers((prev) => {
        if (prev.some((s) => s.id === user.id)) return prev;
        const newSeller = {
          id: user.id,
          name: prof.fullName || user.email,
          mobile: prof.phone || '',
          email: user.email || '',
          entityType: prof.entityType || 'Individual',
          sellerCategory: prof.entityType || 'Artisan',
          sellingCategories: prof.sellingCategories || [],
          shopName: prof.shopName,
          village: prof.village || '',
          block: prof.block || '',
          district: prof.district || '',
          state: prof.state || 'Odisha',
          status: 'pending',
          publicConsent: true,
          isSample: false,
          rating: 0,
          joined: new Date().toISOString().slice(0, 10),
          story: 'Registered rural producer awaiting Admin verification.',
          process: 'Direct from producer.',
        };
        upsertRow('sellers', newSeller);
        return [newSeller, ...prev];
      });
      setActiveSellerId(user.id);
    }
    showToast(
      prof?.role === 'seller'
        ? 'Seller account registered — awaiting Admin approval in /admin'
        : `Signed in as ${prof?.fullName || user.email}`
    );
  };

  const handleSaveCompletedProfile = async (updatedProfile) => {
    setCurrentProfile(updatedProfile);
    await upsertRow('profiles', updatedProfile);
    try {
      localStorage.setItem(`gs_onboarded_${updatedProfile.id}`, '1');
    } catch {
      // ignore
    }
    setShowCompleteProfile(false);

    if (updatedProfile.role === 'seller') {
      setSellers((prev) => {
        const exists = prev.find((s) => s.id === updatedProfile.id);
        const sellerObj = {
          id: updatedProfile.id,
          name: updatedProfile.fullName,
          mobile: updatedProfile.phone,
          email: updatedProfile.email,
          entityType: updatedProfile.entityType || 'Individual',
          sellerCategory: updatedProfile.entityType || 'Artisan',
          sellingCategories: updatedProfile.sellingCategories || [],
          shopName: updatedProfile.shopName || updatedProfile.fullName,
          village: updatedProfile.village || '',
          block: updatedProfile.block || '',
          district: updatedProfile.district || '',
          state: updatedProfile.state || 'Odisha',
          status: exists?.status || 'pending',
          publicConsent: true,
          isSample: false,
          rating: exists?.rating || 0,
          joined: exists?.joined || new Date().toISOString().slice(0, 10),
          story: `${updatedProfile.entityType || 'Producer'} from ${updatedProfile.village || updatedProfile.district}, ${updatedProfile.state}.`,
          process: 'Direct rural producer.',
        };
        upsertRow('sellers', sellerObj);
        return exists
          ? prev.map((s) => (s.id === sellerObj.id ? sellerObj : s))
          : [sellerObj, ...prev];
      });
      setActiveSellerId(updatedProfile.id);
      showToast('Seller profile submitted for Admin approval!');
    } else {
      showToast('Buyer profile saved!');
    }
  };

  const handleSignOut = async () => {
    await signOutUser();
    setCurrentUser(null);
    setCurrentProfile(null);
    showToast('Signed out');
    if (route !== '/') navigateRoute('/');
  };

  const cartCount = cart.reduce((sum, i) => sum + i.qty, 0);
  const activeMakerPass = makerPasses.find((m) => m.id === activeMakerPassId) || null;

  if (route === '/admin') {
    if (!currentUser || currentProfile?.role !== 'admin') {
      return (
        <AdminLoginGate
          currentUser={currentUser}
          currentProfile={currentProfile}
          onAuthSuccess={handleAuthSuccess}
          onSignOut={handleSignOut}
          onNavigateHome={() => navigateRoute('/')}
        />
      );
    }

    return (
      <>
        <AdminDashboard
          sellers={sellers}
          categories={categories}
          orders={orders}
          products={products}
          enquiries={enquiries}
          rfqs={rfqs}
          offers={offers}
          mainOrders={mainOrders}
          subOrders={subOrders}
          auditLogs={auditLogs}
          dbStatus={dbStatus}
          heroOverlayOpacity={heroOverlayOpacity}
          setHeroOverlayOpacity={setHeroOverlayOpacity}
          heroImageUrl={heroImageUrl}
          setHeroImageUrl={setHeroImageUrl}
          siteContent={siteContent}
          setSiteContent={setSiteContent}
          onApproveSeller={handleApproveSeller}
          onUpdateSellerStatus={handleUpdateSellerStatus}
          onCancelSellerApproval={handleCancelSellerApproval}
          onRejectSeller={handleRejectSeller}
          onAddCategory={handleAddCategory}
          onUpdateCategory={handleUpdateCategory}
          onDeleteCategory={handleDeleteCategory}
          onAddProduct={handleAddProduct}
          onUpdateProduct={handleUpdateProduct}
          onDeleteProduct={handleDeleteProduct}
          onUpdateOrderStatus={handleUpdateOrderStatus}
          onDeleteOrder={handleDeleteOrder}
          onAdminApproveRfq={handleAdminApproveRfq}
          onAdminConfirmRfq={handleAdminConfirmRfq}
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
    if (!currentUser || (currentProfile?.role !== 'seller' && currentProfile?.role !== 'admin')) {
      return (
        <div className="min-h-screen bg-[#FAF9F5] flex flex-col items-center justify-center p-4 text-center space-y-4">
          <h2 className="font-serif-display text-2xl font-bold text-[#1B4332]">
            Seller / Producer Login Required
          </h2>
          <p className="text-xs text-[#5C6B63] max-w-md">
            Please sign in or sign up with a <strong>Seller / Producer</strong> account to access your Seller Dashboard.
          </p>
          <div className="flex gap-3">
            <button
              onClick={() => {
                setAuthInitialRole('seller');
                setAuthModalOpen(true);
              }}
              className="bg-[#1B4332] text-white text-xs font-bold px-5 py-2.5 rounded-full cursor-pointer"
            >
              Sign In / Sign Up as Seller
            </button>
            <button
              onClick={() => navigateRoute('/')}
              className="border border-[#D8D3C8] bg-white text-xs font-bold px-5 py-2.5 rounded-full cursor-pointer"
            >
              Back to Website
            </button>
          </div>
          <AuthModal
            isOpen={authModalOpen}
            initialRole={authInitialRole}
            onClose={() => setAuthModalOpen(false)}
            onAuthSuccess={handleAuthSuccess}
          />
        </div>
      );
    }

    const sellerRecord = sellers.find((s) => s.id === currentUser.id);
    if (currentProfile?.role === 'seller' && sellerRecord?.status !== 'approved') {
      return (
        <div className="min-h-screen bg-[#FAF9F5] flex flex-col items-center justify-center p-4 text-center space-y-4">
          <div className="bg-white border border-[#E5E0D5] rounded-3xl p-8 max-w-md space-y-3 shadow-sm">
            <span className="inline-block bg-amber-100 text-amber-800 text-[11px] font-bold px-3 py-1 rounded-full">
              Pending Admin Verification
            </span>
            <h2 className="font-serif-display text-2xl font-bold text-[#1B4332]">
              Awaiting Admin Approval
            </h2>
            <p className="text-xs text-[#5C6B63] leading-relaxed">
              Your seller account (<strong>{currentUser.email}</strong>) has been submitted for verification. Once an Admin approves your account in <code>/admin</code>, you can sign in and upload products.
            </p>
            <div className="flex justify-center gap-3 pt-2">
              <button
                onClick={handleSignOut}
                className="bg-[#1B4332] text-white text-xs font-bold px-5 py-2 rounded-full cursor-pointer"
              >
                Sign Out
              </button>
              <button
                onClick={() => navigateRoute('/')}
                className="border border-[#D8D3C8] bg-white text-xs font-bold px-5 py-2 rounded-full cursor-pointer"
              >
                Back to Website
              </button>
            </div>
          </div>
        </div>
      );
    }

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
          onUpdateSubOrderStatus={handleUpdateSubOrderStatus}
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
        currentUser={currentUser}
        currentProfile={currentProfile}
        onOpenAuth={(r) => {
          setAuthInitialRole(r || 'buyer');
          setAuthModalOpen(true);
        }}
        onSignOut={handleSignOut}
      />

      <main className={activeView === 'home' ? 'flex-1' : 'flex-1 pt-20'}>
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
            onSelectProduct={(prod, grp = null) => {
              setSelectedProduct(prod);
              setSelectedPoolGroup(grp);
            }}
            onQuickAdd={handleAddToCart}
            onOpenEnquiry={setEnquiryProduct}
            onOpenMakerPass={setActiveMakerPassId}
            onNavigateRoute={navigateRoute}
            heroOverlayOpacity={heroOverlayOpacity}
            heroImageUrl={heroImageUrl}
            siteContent={siteContent}
          />
        )}

        {activeView === 'gallery' && (
          <GalleryPage
            t={t}
            products={products}
            sellers={sellers}
            onSelectProduct={(prod) => {
              setSelectedProduct(prod);
              setSelectedPoolGroup(null);
            }}
          />
        )}

        {activeView === 'about' && (
          <AboutPage
            onNavigateView={setActiveView}
            onOpenSellerRegister={() => setIsSellerRegOpen(true)}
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
            currentUser={currentUser}
            currentProfile={currentProfile}
            onCreateRfq={handleCreateRfq}
            onToggleOfferSelection={handleToggleOfferSelection}
            onExecuteReservation={handleExecuteReservation}
            onPlaceBulkOrder={handlePlaceBulkOrder}
            onCancelRfq={handleCancelRfq}
            onOpenMakerPass={setActiveMakerPassId}
            onUpdateSubOrderQc={handleUpdateSubOrderQc}
          />
        )}

        {activeView === 'orders' && (
          <OrdersView
            orders={orders}
            enquiries={enquiries}
            reviews={reviews}
            onSubmitReview={handleSubmitReview}
          />
        )}

        {activeView === 'profile' && (
          <ProfilePage
            currentUser={currentUser}
            currentProfile={currentProfile}
            products={products}
            orders={orders}
            rfqs={rfqs}
            wishlist={wishlist}
            onSaveProfile={handleSaveCompletedProfile}
            onToggleWishlist={handleToggleWishlist}
            onSelectProduct={(prod) => {
              setSelectedProduct(prod);
              setSelectedPoolGroup(null);
            }}
            onQuickAdd={handleAddToCart}
            onNavigateRoute={navigateRoute}
            onSignOut={handleSignOut}
          />
        )}
      </main>

      <footer className="bg-[#1B4332] text-[#D1FAE5] py-8 px-4 mt-auto">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4 text-xs">
          <div>
            <div className="font-serif-display text-lg font-bold text-white">
              GRAMSETU · UTKALOOM
            </div>
            <p className="text-[#A7F3D0] mt-0.5">
              {siteContent.footerTagline || t.footerSub}
            </p>
          </div>
          <div className="flex flex-wrap gap-5 text-[#D1FAE5]">
            <button onClick={() => setActiveView('home')} className="hover:text-white cursor-pointer">
              {t.home}
            </button>
            <button onClick={() => setActiveView('procurement')} className="hover:text-[#FBBF24] cursor-pointer">
              {t.wholesale}
            </button>
            <button onClick={() => setActiveView('gallery')} className="hover:text-[#FBBF24] cursor-pointer">
              {t.gallery}
            </button>
            <button onClick={() => navigateRoute('/seller')} className="hover:text-[#FBBF24] font-semibold cursor-pointer">
              Producer Panel (/seller)
            </button>
          </div>
        </div>
      </footer>

      <ProductDetailModal
        product={selectedProduct}
        seller={sellers.find((s) => s.id === selectedProduct?.sellerId)}
        pooledGroup={selectedPoolGroup}
        onClose={() => {
          setSelectedProduct(null);
          setSelectedPoolGroup(null);
        }}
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
        currentProfile={currentProfile}
        currentUser={currentUser}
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
        categories={categories}
        onClose={() => setIsSellerRegOpen(false)}
        onRegister={handleRegisterSeller}
      />

      <AuthModal
        isOpen={authModalOpen}
        initialRole={authInitialRole}
        categories={categories}
        onClose={() => setAuthModalOpen(false)}
        onAuthSuccess={handleAuthSuccess}
      />

      <CompleteProfileModal
        isOpen={showCompleteProfile}
        user={currentUser}
        profile={currentProfile}
        categories={categories}
        onSaveProfile={handleSaveCompletedProfile}
        onClose={() => {
          if (currentUser?.id) {
            try {
              localStorage.setItem(`gs_onboarded_${currentUser.id}`, '1');
            } catch {
              // ignore
            }
          }
          setShowCompleteProfile(false);
        }}
      />

      <BuyerChatbot
        products={products}
        categories={categories}
        orders={orders}
        rfqs={rfqs}
        lang={lang}
        onQuickAdd={handleAddToCart}
        onOpenBulkDesk={() => setActiveView('procurement')}
      />

      {toast && (
        <div className="fixed bottom-20 right-5 z-50 bg-[#1B4332] text-white border border-[#FBBF24] px-4 py-2.5 rounded-xl shadow-lg text-xs font-bold">
          {toast}
        </div>
      )}
    </div>
  );
}
