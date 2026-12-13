import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Truck,
  Sparkles,
  Layers,
  MapPin,
  Star,
  ShoppingCart,
  Heart,
  ArrowRight,
  Users,
  Calculator,
  QrCode,
  Mic,
} from 'lucide-react';
import ProductVisual, { REAL_PHOTOS } from './ProductVisual';
import { formatINR } from '../utils/pricing';
import { groupPooledProducts } from '../utils/pooledEngine';
import FolderGalleryShowcase from './FolderGalleryShowcase';

export default function Storefront({
  t,
  activeView,
  setActiveView,
  categories,
  products,
  sellers,
  selectedCategory,
  setSelectedCategory,
  selectedState,
  setSelectedState,
  searchQuery,
  setSearchQuery,
  wishlist,
  onToggleWishlist,
  onSelectProduct,
  onQuickAdd,
  onOpenMakerPass,
  onNavigateRoute,
  heroOverlayOpacity = 35,
  heroImageUrl = '',
  siteContent = {},
}) {
  const getSeller = (sellerId) => sellers.find((s) => s.id === sellerId);

  const filteredProducts = products.filter((prod) => {
    const seller = getSeller(prod.sellerId);
    if (seller && seller.status !== 'approved') return false;
    if (selectedCategory !== 'all' && prod.categoryId !== selectedCategory) return false;
    if (selectedState !== 'all' && seller?.state !== selectedState) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = prod.title.toLowerCase().includes(q);
      const matchSeller = seller?.name.toLowerCase().includes(q) || seller?.state.toLowerCase().includes(q);
      const matchDesc = prod.description.toLowerCase().includes(q);
      if (!matchTitle && !matchSeller && !matchDesc) return false;
    }
    return true;
  });

  const defaultHeroSlides = [
    heroImageUrl || REAL_PHOTOS.artisanHero,
    '/hero/slide2.jpg',
    '/hero/slide1.jpg',
    '/hero/slide3.jpg',
  ];
  const customSlides = Array.isArray(siteContent.heroSlides) ? siteContent.heroSlides : [];
  const heroSlides = defaultHeroSlides.map((def, i) => (customSlides[i] && customSlides[i].trim() ? customSlides[i].trim() : def));
  const [heroIdx, setHeroIdx] = useState(0);

  useEffect(() => {
    if (activeView !== 'home') return undefined;
    const timer = setInterval(() => {
      setHeroIdx((prev) => (prev + 1) % heroSlides.length);
    }, 2000);
    return () => clearInterval(timer);
  }, [activeView, heroSlides.length]);

  const featuredTwo = products.slice(0, 2);
  const recentFour = products.slice(2, 6);

  return (
    <div className="space-y-12 pb-16">
      {/* 1. Hero Section — Auto-Scrolling Craft Slideshow (every 2s) + Admin-Controlled Transparency */}
      {activeView === 'home' && (
        <section className="relative bg-neutral-900 text-white pt-36 pb-36 sm:pt-48 sm:pb-48 overflow-hidden">
          {/* Full-bleed auto-scrolling craft & SHG background images */}
          {heroSlides.map((src, idx) => (
            <img
              key={`${src}-${idx}`}
              src={src}
              alt={`GRAMSETU rural craft showcase ${idx + 1}`}
              className={`absolute inset-0 z-0 w-full h-full object-cover object-center transition-opacity duration-700 ${
                idx === heroIdx ? 'opacity-100' : 'opacity-0'
              }`}
            />
          ))}
          {/* Admin-controlled transparency overlay */}
          <div
            className="absolute inset-0 z-[1] transition-opacity duration-300"
            style={{ backgroundColor: `rgba(0, 0, 0, ${heroOverlayOpacity / 100})` }}
          />

          {/* Slideshow Dot Indicators */}
          <div className="absolute bottom-14 sm:bottom-16 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
            {heroSlides.map((_, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`Show slide ${idx + 1}`}
                onClick={() => setHeroIdx(idx)}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  idx === heroIdx ? 'w-6 bg-white' : 'w-2 bg-white/50 hover:bg-white/80'
                }`}
              />
            ))}
          </div>

          <div className="relative max-w-7xl mx-auto px-2 sm:px-3 grid md:grid-cols-12 gap-8 items-center z-10">
            <div className="md:col-span-7 space-y-5">
              <h1 className="font-serif-display text-3xl sm:text-5xl font-bold leading-tight text-white drop-shadow-xs">
                {siteContent.heroTitle || t.heroTitle}
              </h1>
              <p className="text-sm text-[#E2F5EA] max-w-lg leading-relaxed">
                {siteContent.heroSubtitle || t.heroSub}
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  onClick={() => setActiveView('procurement')}
                  className="bg-white text-[#1B4332] hover:bg-[#FEF3C7] px-6 py-2.5 rounded-full text-xs font-bold shadow-md cursor-pointer btn-hover"
                >
                  {siteContent.heroCta || t.shopRetail}
                </button>
                <button
                  onClick={() => onNavigateRoute('/seller')}
                  className="bg-[#D97706] hover:bg-[#B45309] text-white px-6 py-2.5 rounded-full text-xs font-bold shadow-md cursor-pointer btn-hover"
                >
                  {t.exploreWholesale}
                </button>
              </div>
            </div>
          </div>

          {/* Smooth Wavy Bottom SVG Edge */}
          <div className="absolute bottom-0 left-0 right-0 leading-none overflow-hidden z-10">
            <svg viewBox="0 0 1440 70" className="w-full h-10 sm:h-14" preserveAspectRatio="none">
              <path
                d="M0,32 C180,72 360,0 540,32 C720,64 900,8 1080,36 C1260,64 1350,24 1440,32 L1440,70 L0,70 Z"
                fill="#FAF9F5"
              />
            </svg>
          </div>
        </section>
      )}

      {/* 2. Browse by Exclusive Category (centered like reference) */}
      {activeView === 'home' && siteContent.showCategories !== false && (
        <section className="max-w-7xl mx-auto px-2 sm:px-3 space-y-6">
          <div className="text-center space-y-1">
            <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#1B4332]">
              {siteContent.categoriesTitle || t.browseCategoriesTitle}
            </h2>
            <p className="text-xs text-[#5C6B63]">
              {t.browseCategoriesSub}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((cat) => {
              const count = products.filter((p) => p.categoryId === cat.id).length;
              return (
                <button
                  key={cat.id}
                  onClick={() => {
                    setSelectedCategory(cat.id);
                    setActiveView('products');
                  }}
                  style={{ backgroundColor: cat.bg }}
                  className="group relative rounded-3xl p-4 text-center cursor-pointer card-hover border border-black/5 overflow-hidden flex flex-col items-center justify-between"
                >
                  {/* Top floating count pill */}
                  <span className="self-end text-[10px] font-bold bg-white/90 text-[#1B4332] px-2 py-0.5 rounded-full shadow-2xs">
                    {count}+
                  </span>

                  {/* Elevated circular/rounded photo frame */}
                  <div className="w-24 h-24 my-2 rounded-2xl overflow-hidden bg-white p-1 shadow-sm group-hover:rotate-2 group-hover:scale-105 transition-all duration-300">
                    <div className="w-full h-full rounded-xl overflow-hidden">
                      <ProductVisual
                        type={cat.visualType}
                        alt={cat.name}
                      />
                    </div>
                  </div>

                  {/* Title & Hover CTA */}
                  <div className="w-full pt-1">
                    <div className="text-xs font-extrabold text-[#1A2421] group-hover:text-[#1B4332] line-clamp-1">
                      {cat.name}
                    </div>
                    <div className="text-[10px] text-[#5C6B63] mt-0.5 line-clamp-1">
                      {cat.subtitle}
                    </div>
                    <div className="mt-2 inline-flex items-center gap-1 text-[10px] font-bold text-[#1B4332] bg-white/80 group-hover:bg-[#1B4332] group-hover:text-white px-2.5 py-1 rounded-full transition-colors">
                      {t.exploreBtn} <ArrowRight className="w-3 h-3" />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* 3. Collective Highlight Split Section (mirrors "Flash Sale Bird Items" layout) */}
      {activeView === 'home' && (
        <section className="max-w-7xl mx-auto px-2 sm:px-3">
          <div className="grid lg:grid-cols-12 gap-6 items-center">
            {/* Left Showcase Photo */}
            <div className="lg:col-span-5">
              <div className="relative rounded-3xl overflow-hidden h-80 shadow-md border border-[#E5E0D5]">
                <img
                  src={REAL_PHOTOS.weaverLoom}
                  alt="Odisha Sambalpuri Handloom"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent flex flex-col justify-end p-5 text-white">
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-[#D97706] w-fit px-2.5 py-0.5 rounded-full">
                    Odisha Pilot · Sample Data
                  </span>
                  <h3 className="font-serif-display text-xl font-bold mt-1.5">
                    Sambalpuri Collective Supply
                  </h3>
                  <p className="text-xs text-white/85 mt-0.5">
                    5 weavers & SHGs pooling 1,000+ sarees together
                  </p>
                </div>
              </div>
            </div>

            {/* Right: 2 Pastel Featured Cards */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-serif-display text-2xl font-bold text-[#1B4332]">
                  {t.collectivePicksTitle}
                </h2>
                <button
                  onClick={() => setActiveView('procurement')}
                  className="text-xs font-bold text-[#B45309] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  {t.openRfqDesk} <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                {featuredTwo.map((prod, idx) => {
                  const seller = getSeller(prod.sellerId);
                  return (
                    <div
                      key={prod.id}
                      onClick={() => onSelectProduct(prod)}
                      className={`rounded-2xl p-4 border border-[#EAE5DA] cursor-pointer card-hover ${
                        idx === 0 ? 'bg-[#EFFAF3]' : 'bg-[#FEF8E8]'
                      }`}
                    >
                      <div className="h-36 rounded-xl overflow-hidden bg-white mb-3">
                        <ProductVisual type={prod.visualType} imageUrl={prod.imageUrl} alt={prod.title} />
                      </div>
                      <div className="flex items-center gap-1 text-[11px] text-[#F59E0B] font-bold">
                        <Star className="w-3.5 h-3.5 fill-[#F59E0B]" />
                        <span className="text-[#1A2421]">{prod.rating}</span>
                        <span className="text-[#5C6B63] font-normal">({prod.reviewsCount})</span>
                      </div>
                      <h4 className="font-bold text-sm text-[#1A2421] mt-1 line-clamp-1">
                        {prod.title}
                      </h4>
                      <div className="text-[11px] text-[#5C6B63] truncate">
                        {seller?.shopName} · {seller?.state}
                      </div>
                      <div className="flex items-baseline justify-between mt-2.5 pt-2 border-t border-black/5">
                        <span className="text-base font-extrabold text-[#1B4332]">
                          {formatINR(prod.retailPrice)}
                        </span>
                        <span className="text-[11px] font-bold bg-white px-2 py-0.5 rounded-full text-[#1B4332] border border-[#D8E5DC]">
                          Bulk: {formatINR(prod.wholesalePrice)} ({prod.minWholesaleQty}+)
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 4. Two Side-by-Side Promo Banners (mirrors Wholesome Nutrition & Premium Food banners) */}
      {activeView === 'home' && (
        <section className="max-w-7xl mx-auto px-2 sm:px-3">
          <div className="grid md:grid-cols-2 gap-5">
            <div className="rounded-3xl bg-[#E8F3EC] border border-[#CBE2D3] p-6 flex items-center justify-between gap-4 card-hover">
              <div className="space-y-2.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#1B4332]">
                  Collective Supply Engine
                </span>
                <h3 className="font-serif-display text-xl font-bold text-[#1B4332]">
                  Fulfil 1,000+ Unit Orders Across Multiple Weavers
                </h3>
                <button
                  onClick={() => setActiveView('procurement')}
                  className="bg-[#1B4332] text-white text-xs font-bold px-4 py-2 rounded-full cursor-pointer btn-hover"
                >
                  Open Procurement Desk
                </button>
              </div>
              <div className="w-28 h-28 rounded-2xl overflow-hidden shrink-0 shadow-sm">
                <ProductVisual type="saree" alt="Handloom Sarees" />
              </div>
            </div>

            <div className="rounded-3xl bg-[#1B4332] text-white p-6 flex items-center justify-between gap-4 card-hover">
              <div className="space-y-2.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#FDE68A]">
                  MakerPass & FairShare CostBook
                </span>
                <h3 className="font-serif-display text-xl font-bold text-white">
                  Evidence-Based Traceability & Batch Costing
                </h3>
                <button
                  onClick={() => onOpenMakerPass('MP-SAMB-001')}
                  className="bg-[#D97706] text-white text-xs font-bold px-4 py-2 rounded-full cursor-pointer btn-hover"
                >
                  View Sample MakerPass
                </button>
              </div>
              <div className="w-28 h-28 rounded-2xl overflow-hidden shrink-0 border-2 border-white/20">
                <ProductVisual type="spices" alt="Traceable rural products" />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 5. Recently Added Items Asymmetric Grid (4 products + 1 tall feature card) */}
      {activeView === 'home' && (
        <section className="max-w-7xl mx-auto px-2 sm:px-3 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-serif-display text-2xl font-bold text-[#1B4332]">
              {t.recentlyAddedTitle}
            </h2>
            <button
              onClick={() => setActiveView('products')}
              className="bg-[#D97706] text-white text-xs font-bold px-4 py-1.5 rounded-full cursor-pointer btn-hover"
            >
              {t.viewAll}
            </button>
          </div>

          <div className="grid lg:grid-cols-12 gap-5">
            <div className="lg:col-span-8 grid sm:grid-cols-2 gap-4">
              {recentFour.map((prod) => {
                const seller = getSeller(prod.sellerId);
                return (
                  <div
                    key={prod.id}
                    onClick={() => onSelectProduct(prod)}
                    className="bg-white border border-[#EAE5DA] rounded-2xl p-3.5 flex gap-3.5 items-center cursor-pointer card-hover"
                  >
                    <div className="w-24 h-24 rounded-xl overflow-hidden shrink-0 bg-[#F5F2EB]">
                      <ProductVisual type={prod.visualType} imageUrl={prod.imageUrl} alt={prod.title} />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="text-[10px] font-bold text-[#B45309] uppercase">
                        {seller?.state || 'Rural India'}
                      </div>
                      <h4 className="font-bold text-xs text-[#1A2421] line-clamp-1">
                        {prod.title}
                      </h4>
                      <div className="text-sm font-extrabold text-[#1B4332]">
                        {formatINR(prod.retailPrice)}{' '}
                        <span className="text-[11px] font-semibold text-[#5C6B63]">
                          · Bulk {formatINR(prod.wholesalePrice)}
                        </span>
                      </div>
                      <div className="flex gap-1.5 text-[10px]">
                        <span className="bg-[#E8F3EC] text-[#1B4332] px-1.5 py-0.5 rounded font-semibold">
                          Ready: {(prod.physicalStock ?? prod.stock) - (prod.reservedStock ?? 0)}
                        </span>
                        <span className="bg-[#FEF3C7] text-[#92400E] px-1.5 py-0.5 rounded font-semibold">
                          Cap: {(prod.futureCapacity ?? 0) - (prod.committedCapacity ?? 0)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Tall Green Feature Card */}
            <div className="lg:col-span-4 bg-gradient-to-b from-[#2D6A4F] to-[#1B4332] text-white rounded-3xl p-6 flex flex-col justify-between shadow-md card-hover">
              <div className="space-y-2">
                <span className="text-[10px] font-bold uppercase tracking-wider bg-white/15 px-2.5 py-1 rounded-full">
                  FairShare & MakerPass
                </span>
                <h3 className="font-serif-display text-2xl font-bold leading-snug pt-1">
                  Transparent Pricing for Artisans & Bulk Buyers
                </h3>
                <p className="text-xs text-[#D1FAE5]">
                  Every product supports both single retail purchases and automatic wholesale bulk tiers.
                </p>
              </div>
              <div className="h-32 rounded-2xl overflow-hidden my-4 border border-white/20">
                <ProductVisual type="bamboo" alt="Handcrafted Bamboo" />
              </div>
              <button
                onClick={() => setActiveView('products')}
                className="w-full bg-white text-[#1B4332] font-bold text-xs py-2.5 rounded-full cursor-pointer"
              >
                {t.exploreAllProducts}
              </button>
            </div>
          </div>
        </section>
      )}

      {/* 6. "Why Choose GRAMSETU" Wavy Full-Width Highlight Band */}
      {activeView === 'home' && siteContent.showWhyChoose !== false && (
        <section className="relative bg-gradient-to-r from-[#F59E0B] via-[#FBBF24] to-[#F59E0B] py-14 px-2 sm:px-3 overflow-hidden">
          <div className="max-w-7xl mx-auto space-y-8">
            <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-center text-[#1B4332]">
              {siteContent.whyChooseTitle || t.whyChooseTitle}
            </h2>

            <div className="grid md:grid-cols-12 gap-6 items-center">
              {/* Left 3 Pills */}
              <div className="md:col-span-4 space-y-3">
                {[
                  { icon: Layers, title: 'Collective Supply Engine', sub: 'Pool small weavers for 1,000+ orders' },
                  { icon: ShieldCheck, title: 'Atomic Stock Reservation', sub: 'Prevents overselling ready stock' },
                  { icon: Calculator, title: 'FairShare CostBook', sub: 'Clear batch cost & markup math' },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.title} className="bg-white/95 rounded-2xl p-3.5 flex items-center gap-3 shadow-sm card-hover">
                      <span className="w-9 h-9 rounded-full bg-[#E8F3EC] text-[#1B4332] flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4" />
                      </span>
                      <div>
                        <div className="text-xs font-bold text-[#1A2421]">{item.title}</div>
                        <div className="text-[11px] text-[#5C6B63]">{item.sub}</div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Center Website Logo */}
              <div className="md:col-span-4 flex justify-center">
                <div className="w-56 h-56 rounded-full overflow-hidden border-4 border-white bg-white p-8 shadow-xl flex items-center justify-center">
                  <img
                    src="/logo.jpg"
                    alt="GRAMSETU Logo"
                    className="w-full h-full object-contain"
                  />
                </div>
              </div>

              {/* Right 3 Pills */}
              <div className="md:col-span-4 space-y-3">
                {[
                  { icon: QrCode, title: 'MakerPass 2.0 Traceability', sub: 'QR identity & verification status' },
                  { icon: Mic, title: 'VoiceSetu AI (EN/HI/OR)', sub: 'Voice-drafted listings with confirm' },
                  { icon: Truck, title: 'Collective Quality & Desk', sub: 'Sample QC, sub-orders & tracking' },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.title} className="bg-white/95 rounded-2xl p-3.5 flex items-center gap-3 shadow-sm card-hover">
                      <span className="w-9 h-9 rounded-full bg-[#E8F3EC] text-[#1B4332] flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4" />
                      </span>
                      <div>
                        <div className="text-xs font-bold text-[#1A2421]">{item.title}</div>
                        <div className="text-[11px] text-[#5C6B63]">{item.sub}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 9-Step Main Innovation Workflow Banner */}
            <div className="bg-white/95 rounded-2xl p-4 shadow-sm text-center space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#1B4332]">
                Main Innovation Workflow · UTKALOOM
              </div>
              <div className="flex flex-wrap items-center justify-center gap-1.5 text-[11px] font-semibold text-[#1A2421]">
                {[
                  '1. Buyer RFQ',
                  '2. Smart Matching',
                  '3. Multiple Offers',
                  '4. Confirmed Commitments',
                  '5. Safe Reservation',
                  '6. 1 Main Order',
                  '7. N Sub-Orders',
                  '8. Collective QC',
                  '9. Coordinated Delivery',
                ].map((step, i, arr) => (
                  <React.Fragment key={step}>
                    <span className="bg-[#E8F3EC] text-[#1B4332] px-2.5 py-1 rounded-full">
                      {step}
                    </span>
                    {i < arr.length - 1 && <span className="text-[#D97706] font-bold">→</span>}
                  </React.Fragment>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 7. Filterable Product Catalog Grid (shown on Home bottom & Explore Products) */}
      {siteContent.showCatalog !== false && (
      <section className="max-w-7xl mx-auto px-2 sm:px-3 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-serif-display text-2xl font-bold text-[#1B4332]">
              {siteContent.catalogTitle || t.featuredProducts}
            </h2>
            <p className="text-xs text-[#5C6B63]">
              {t.featuredSub}
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5 items-center">
            {siteContent.showRegional !== false && (
              <select
                value={selectedState}
                onChange={(e) => setSelectedState(e.target.value)}
                className="px-3 py-1.5 rounded-full text-xs font-bold bg-white border border-[#E2DDD2] text-[#1B4332] outline-none cursor-pointer"
              >
                <option value="all">{t.allStates}</option>
                {['Odisha', 'Bihar', 'West Bengal', 'Rajasthan', 'Gujarat', 'Assam'].map((st) => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
            )}
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer transition-colors ${
                selectedCategory === 'all'
                  ? 'bg-[#1B4332] text-white'
                  : 'bg-white border border-[#E2DDD2] text-[#43524B]'
              }`}
            >
              {t.all}
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer transition-colors ${
                  selectedCategory === cat.id
                    ? 'bg-[#1B4332] text-white'
                    : 'bg-white border border-[#E2DDD2] text-[#43524B]'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="bg-white border border-[#EAE5DA] rounded-2xl p-10 text-center space-y-2">
            <p className="text-sm font-bold text-[#1B4332]">No matching rural products found</p>
            <button
              onClick={() => {
                setSelectedCategory('all');
                setSelectedState('all');
                setSearchQuery('');
              }}
              className="bg-[#1B4332] text-white text-xs font-bold px-4 py-2 rounded-full cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {groupPooledProducts(filteredProducts, sellers).map((group) => {
              const product = group.primaryProduct;
              const seller = getSeller(product.sellerId);
              const isWished = wishlist.includes(product.id);
              const availReady = group.combinedAvailable;
              const availCap = (product.futureCapacity ?? 0) - (product.committedCapacity ?? 0);

              return (
                <div
                  key={group.poolKey}
                  className="bg-white border border-[#EAE5DA] rounded-2xl overflow-hidden flex flex-col card-hover animate-fade-up"
                >
                  <div
                    onClick={() => onSelectProduct(product, group)}
                    className="relative h-44 cursor-pointer group overflow-hidden bg-[#F5F2EB]"
                  >
                    <ProductVisual
                      type={product.visualType}
                      imageUrl={product.imageUrl}
                      alt={product.title}
                      className="group-hover:scale-105 transition-transform duration-300"
                    />
                    {group.isPooled ? (
                      <span className="absolute top-3 left-3 bg-[#D97706] text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                        Pooled · {group.sellerCount} Sellers
                      </span>
                    ) : (
                      product.badge && (
                        <span className="absolute top-3 left-3 bg-[#1B4332]/90 text-[#FDE68A] text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                          {product.badge}
                        </span>
                      )
                    )}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleWishlist(product.id);
                      }}
                      className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 flex items-center justify-center shadow-xs cursor-pointer"
                    >
                      <Heart
                        className={`w-4 h-4 ${
                          isWished ? 'fill-[#D97706] text-[#D97706]' : 'text-[#5C6B63]'
                        }`}
                      />
                    </button>
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                    <div>
                      <div className="flex items-center justify-between text-[11px] text-[#5C6B63]">
                        <span className="flex items-center gap-1 truncate">
                          <MapPin className="w-3 h-3 text-[#D97706] shrink-0" />
                          {group.isPooled
                            ? `${group.sellerCount} Pooled Producers`
                            : seller
                            ? `${seller.village}, ${seller.state}`
                            : 'Rural India'}
                        </span>
                        <span className="flex items-center gap-0.5 font-bold text-[#1A2421]">
                          <Star className="w-3 h-3 fill-[#F59E0B] text-[#F59E0B]" />
                          {product.rating}
                        </span>
                      </div>

                      <h3
                        onClick={() => onSelectProduct(product, group)}
                        className="mt-1 font-bold text-sm text-[#1A2421] hover:text-[#1B4332] cursor-pointer line-clamp-1"
                      >
                        {product.title}
                      </h3>

                      <div className="flex items-center justify-between text-[11px] text-[#5C6B63] mt-0.5">
                        <span className="truncate">
                          {group.isPooled ? `Parent ID: ${group.parentProductId}` : seller?.name}
                        </span>
                        {product.makerPassId && (
                          <button
                            onClick={() => onOpenMakerPass(product.makerPassId)}
                            className="text-[10px] font-bold text-[#B45309] underline cursor-pointer shrink-0"
                          >
                            MakerPass
                          </button>
                        )}
                      </div>

                      <div className="flex gap-1.5 mt-2 text-[10px]">
                        <span className="bg-[#E8F3EC] text-[#1B4332] font-semibold px-2 py-0.5 rounded-full">
                          {group.isPooled ? `Combined Ready: ${availReady}` : `Ready: ${availReady}`}
                        </span>
                        {availCap > 0 && (
                          <span className="bg-[#FEF3C7] text-[#92400E] font-semibold px-2 py-0.5 rounded-full">
                            Cap: {availCap}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="pt-2 border-t border-[#F0ECE1] flex items-center justify-between gap-2">
                      <div>
                        <div className="text-base font-extrabold text-[#1B4332]">
                          {group.isPooled ? `From ${formatINR(group.minRetailPrice)}` : formatINR(product.retailPrice)}
                        </div>
                        <div className="text-[10px] font-semibold text-[#5C6B63]">
                          Bulk ({product.minWholesaleQty}+): {formatINR(group.minWholesalePrice)}
                        </div>
                      </div>

                      <button
                        onClick={() => onQuickAdd(product, 1, group.poolKey)}
                        className="bg-[#D97706] hover:bg-[#B45309] text-white p-2.5 rounded-full cursor-pointer btn-hover"
                        title={t.addToCart}
                      >
                        <ShoppingCart className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
      )}

      {/* 8. Interactive Vertical Folder-Tab Gallery Showcase */}
      <FolderGalleryShowcase
        products={products}
        siteContent={siteContent}
        onExplore={() => {
          setActiveView('gallery');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    </div>
  );
}
