import React, { useState } from 'react';
import {
  Search,
  ShoppingCart,
  Heart,
  Globe,
  Store,
  Sparkles,
  X,
} from 'lucide-react';

export default function Header({
  t,
  lang,
  setLang,
  activeView,
  setActiveView,
  searchQuery,
  setSearchQuery,
  cartCount,
  wishlistCount,
  onOpenCart,
  onOpenSellerRegister,
  onNavigateRoute,
}) {
  const [showSearch, setShowSearch] = useState(false);

  return (
    <header className="sticky top-0 z-40">
      {/* Thin Top Utility Bar matching reference */}
      <div className="bg-[#143326] text-[#E2EFE8] text-[11px] py-1.5 px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-4">
            <span>Odisha-First Collective Supply</span>
            <span className="hidden sm:inline text-[#A7F3D0]">·</span>
            <button
              onClick={onOpenSellerRegister}
              className="hidden sm:inline hover:text-[#FBBF24] transition-colors cursor-pointer"
            >
              {t.becomeSeller}
            </button>
          </div>

          <div className="hidden md:block font-medium text-[#FDE68A]">
            {t.freeShipping}
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 bg-[#1B4332] px-2 py-0.5 rounded-full border border-[#2D6A4F]">
              <Globe className="w-3 h-3 text-[#A7F3D0]" />
              {['en', 'hi', 'or'].map((code) => (
                <button
                  key={code}
                  onClick={() => setLang(code)}
                  className={`px-1.5 py-0.2 rounded text-[10px] font-bold cursor-pointer transition-colors ${
                    lang === code
                      ? 'bg-[#D97706] text-white'
                      : 'text-[#D1FAE5] hover:text-white'
                  }`}
                >
                  {code === 'en' ? 'EN' : code === 'hi' ? 'हिं' : 'ଓ'}
                </button>
              ))}
            </div>
            <button
              onClick={() => onNavigateRoute('/seller')}
              className="hover:text-[#FBBF24] font-semibold flex items-center gap-1 cursor-pointer"
            >
              <Store className="w-3 h-3" />
              Seller Portal
            </button>
          </div>
        </div>
      </div>

      {/* Floating White Rounded-Full Pill Navbar */}
      <div className="bg-gradient-to-b from-[#1B4332] to-[#1B4332]/0 px-4 pt-3 pb-2 pointer-events-none">
        <div className="max-w-6xl mx-auto bg-white/95 backdrop-blur-md rounded-full shadow-[0_8px_28px_-6px_rgba(27,67,50,0.18)] border border-[#E6E1D6] px-5 py-2.5 flex items-center justify-between gap-4 pointer-events-auto">
          {/* Logo */}
          <button
            onClick={() => setActiveView('home')}
            className="flex items-center gap-2 text-left cursor-pointer shrink-0"
          >
            <span className="w-8 h-8 rounded-full bg-[#1B4332] flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-[#FBBF24]" />
            </span>
            <span className="font-serif-display text-lg font-bold text-[#1B4332] tracking-tight">
              GRAMSETU <span className="text-[#D97706]">AI</span>
            </span>
          </button>

          {/* Center Nav Links or Inline Search */}
          {showSearch ? (
            <div className="flex-1 flex items-center gap-2 max-w-md bg-[#FAF9F5] border border-[#DCD6C8] rounded-full px-3.5 py-1.5">
              <Search className="w-3.5 h-3.5 text-[#5C6B63]" />
              <input
                autoFocus
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (activeView !== 'products' && activeView !== 'home') {
                    setActiveView('products');
                  }
                }}
                placeholder={t.searchPlaceholder}
                className="flex-1 text-xs bg-transparent outline-none text-[#1A2421]"
              />
              <button
                onClick={() => {
                  setShowSearch(false);
                  setSearchQuery('');
                }}
                className="text-[#5C6B63] hover:text-[#1A2421] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-[#43524B]">
              {[
                { id: 'home', label: 'Home' },
                { id: 'procurement', label: 'Procurement RFQ' },
                { id: 'products', label: 'Explore Products' },
                { id: 'orders', label: 'Orders' },
              ].map((item) => {
                const active = activeView === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveView(item.id)}
                    className={`cursor-pointer transition-colors ${
                      active
                        ? 'text-[#1B4332] font-bold'
                        : 'hover:text-[#1B4332]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>
          )}

          {/* Right Icon Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setShowSearch((v) => !v)}
              className="p-2 rounded-full hover:bg-[#F3EFE6] text-[#1B4332] transition-colors cursor-pointer"
              title="Search"
            >
              <Search className="w-4 h-4" />
            </button>

            <button
              onClick={() => setActiveView('products')}
              className="relative p-2 rounded-full hover:bg-[#F3EFE6] text-[#1B4332] transition-colors cursor-pointer"
              title={t.wishlist}
            >
              <Heart className="w-4 h-4" />
              {wishlistCount > 0 && (
                <span className="absolute top-0.5 right-0.5 bg-[#D97706] text-white text-[9px] font-bold w-3.5 h-3.5 rounded-full flex items-center justify-center">
                  {wishlistCount}
                </span>
              )}
            </button>

            <button
              onClick={onOpenCart}
              className="relative flex items-center gap-1.5 bg-[#1B4332] hover:bg-[#143326] text-white px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer btn-hover"
            >
              <ShoppingCart className="w-3.5 h-3.5 text-[#FBBF24]" />
              <span>{cartCount}</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
