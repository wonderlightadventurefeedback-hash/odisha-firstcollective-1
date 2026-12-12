import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  ShoppingCart,
  Heart,
  Globe,
  Store,
  Sparkles,
  X,
  User,
  ShieldCheck,
  Package,
  Layers,
  LogIn,
  LogOut,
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
  currentUser,
  currentProfile,
  onOpenAuth,
  onSignOut,
}) {
  const [showSearch, setShowSearch] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const lastScrollY = useRef(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentY = window.scrollY;
      if (currentY < 40) {
        setIsVisible(true);
      } else if (currentY > lastScrollY.current + 6) {
        setIsVisible(false);
        setShowProfileMenu(false);
      } else if (currentY < lastScrollY.current - 6) {
        setIsVisible(true);
      }
      lastScrollY.current = currentY;
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 transition-transform duration-300 ease-out ${
        isVisible ? 'translate-y-0' : '-translate-y-full'
      }`}
    >
      {/* Thin Top Utility Bar matching reference */}
      <div className="bg-[#143326] text-[#E2EFE8] text-[11px] py-1.5 px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <img
              src="/logo.jpg"
              alt="GRAMSETU AI"
              className="w-4 h-4 rounded-full object-cover bg-white p-0.5"
            />
            <span>{t.topBadge}</span>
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
              {t.sellerPortal}
            </button>
          </div>
        </div>
      </div>

      {/* Floating White Rounded-Full Pill Navbar (floats cleanly over hero with zero gap) */}
      <div className="absolute left-0 right-0 top-full px-4 pt-3 pointer-events-none">
        <div className="max-w-6xl mx-auto bg-white/95 backdrop-blur-md rounded-full border border-[#E6E1D6] px-5 py-2.5 flex items-center justify-between gap-4 pointer-events-auto">
          {/* Logo */}
          <button
            onClick={() => setActiveView('home')}
            className="flex items-center gap-2 text-left cursor-pointer shrink-0"
          >
            <img
              src="/logo.jpg"
              alt="GRAMSETU AI Logo"
              className="w-8 h-8 rounded-full object-cover bg-white border border-[#E5E0D5] p-0.5"
            />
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
                { id: 'home', label: t.home },
                { id: 'procurement', label: t.wholesale },
                { id: 'products', label: t.allProducts },
                { id: 'gallery', label: t.gallery },
                { id: 'about', label: t.about || 'About' },
                { id: 'orders', label: t.myOrders },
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
              onClick={() => setActiveView('profile')}
              className="relative p-2 rounded-full hover:bg-[#F3EFE6] text-[#1B4332] transition-colors cursor-pointer"
              title="Loved Products & Profile"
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

            {/* Login / Profile Button + Role-Specific Dashboard Menu */}
            {!currentUser ? (
              <button
                onClick={() => onOpenAuth('buyer')}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#1B4332] bg-white hover:bg-[#E8F3EC] text-[#1B4332] text-xs font-bold transition-all cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>{t.loginSignup}</span>
              </button>
            ) : (
              <div className="relative">
                <button
                  onClick={() => setShowProfileMenu((v) => !v)}
                  className="flex items-center gap-1.5 pl-1.5 pr-3 py-1 rounded-full border border-[#DCD6C8] bg-[#FAF9F5] hover:border-[#1B4332] text-[#1B4332] transition-all cursor-pointer"
                  title="Account & Profile"
                >
                  <span className="w-6 h-6 rounded-full bg-[#1B4332] text-white flex items-center justify-center text-[10px] font-bold overflow-hidden">
                    {currentProfile?.avatarUrl ? (
                      <img
                        src={currentProfile.avatarUrl}
                        alt="Avatar"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      (currentProfile?.fullName || currentUser.email || 'U')
                        .slice(0, 2)
                        .toUpperCase()
                    )}
                  </span>
                  <span className="hidden sm:inline text-xs font-bold max-w-[90px] truncate">
                    {currentProfile?.fullName || 'Profile'}
                  </span>
                </button>

                {showProfileMenu && (
                  <div className="absolute right-0 mt-2 w-60 bg-white border border-[#E5E0D5] rounded-2xl shadow-xl p-2 z-50 text-xs animate-fade-up">
                    <div className="px-3 py-2 border-b border-[#F0ECE1]">
                      <div className="font-bold text-[#1A2421] truncate">
                        {currentProfile?.fullName || currentUser.email}
                      </div>
                      <div className="text-[11px] text-[#5C6B63] truncate">
                        {currentUser.email}
                      </div>
                      <span className="inline-block mt-1 text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-[#E8F3EC] text-[#1B4332]">
                        {currentProfile?.role || 'buyer'} Profile
                      </span>
                    </div>

                    <div className="py-1 space-y-0.5">
                      <button
                        onClick={() => {
                          setActiveView('profile');
                          setShowProfileMenu(false);
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-[#F5F2EB] text-[#1A2421] font-bold cursor-pointer"
                      >
                        <User className="w-3.5 h-3.5 text-[#1B4332]" />
                        My Profile, Addresses &amp; Loved
                      </button>

                      {currentProfile?.role === 'seller' && (
                        <button
                          onClick={() => {
                            setShowProfileMenu(false);
                            onNavigateRoute('/seller');
                          }}
                          className="w-full flex items-center gap-2 px-3 py-2 rounded-xl bg-[#E8F3EC] text-[#1B4332] font-bold cursor-pointer"
                        >
                          <Store className="w-3.5 h-3.5" />
                          Open Seller Dashboard
                        </button>
                      )}

                      {currentProfile?.role === 'buyer' && (
                        <>
                          <button
                            onClick={() => {
                              setActiveView('orders');
                              setShowProfileMenu(false);
                            }}
                            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl bg-[#E8F3EC] text-[#1B4332] font-bold cursor-pointer"
                          >
                            <Package className="w-3.5 h-3.5" />
                            Buyer Dashboard (My Orders)
                          </button>
                          <button
                            onClick={() => {
                              setActiveView('procurement');
                              setShowProfileMenu(false);
                            }}
                            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-[#F5F2EB] text-[#1A2421] font-semibold cursor-pointer"
                          >
                            <Layers className="w-3.5 h-3.5 text-[#D97706]" />
                            Procurement RFQ Desk
                          </button>
                        </>
                      )}

                      {currentProfile?.role === 'admin' && (
                        <button
                          onClick={() => {
                            setShowProfileMenu(false);
                            onNavigateRoute('/admin');
                          }}
                          className="w-full flex items-center gap-2 px-3 py-2 rounded-xl bg-[#E8F3EC] text-[#1B4332] font-bold cursor-pointer"
                        >
                          <ShieldCheck className="w-3.5 h-3.5" />
                          Open Admin Panel
                        </button>
                      )}

                      <button
                        onClick={() => {
                          setShowProfileMenu(false);
                          onSignOut();
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-red-50 text-red-600 font-semibold cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
