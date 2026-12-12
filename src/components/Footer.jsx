import React, { useState } from 'react';
import { Globe, Share2, Mail, Phone, MapPin, Check } from 'lucide-react';

export default function Footer({
  tagline,
  onNavigateView,
  onNavigateRoute,
  onOpenSellerRegister,
  onShowToast,
}) {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
    if (onShowToast) {
      onShowToast('Subscribed to GRAMSETU updates!');
    }
    setTimeout(() => setSubscribed(false), 4000);
  };

  return (
    <footer className="relative bg-[#FDF6E7] border-t border-[#EAE0C8] text-[#2F3D36] mt-auto pt-8 pb-8 overflow-hidden">
      {/* Full Village Background Image (trees, palms & huts clearly visible behind footer) */}
      <img
        src="/footer-village.jpg"
        alt="Rural Village Heritage — Gaon to Growth"
        className="pointer-events-none absolute inset-0 w-full h-full object-cover object-bottom opacity-90"
      />
      {/* Subtle transparent cream wash for text readability without hiding the artwork */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#FDF6E7]/85 via-[#FDF6E7]/55 to-[#FDF6E7]/10" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 space-y-5">
        {/* Top Row: Brand Info (Left) + Newsletter (Right) */}
        <div className="grid md:grid-cols-12 gap-5 items-center pb-4 border-b border-[#EAE2D6]">
          <div className="md:col-span-6 space-y-1.5">
            <div className="flex items-center gap-2.5">
              <img
                src="/logo.jpg"
                alt="GRAMSETU Logo"
                className="w-9 h-9 rounded-full object-cover bg-white border border-[#D8CBB8] shadow-xs"
              />
              <span className="font-serif-display text-2xl font-bold tracking-tight text-[#8B3A2B]">
                gramsetu
              </span>
            </div>
            <p className="text-[11px] leading-relaxed text-[#5C6B63] max-w-md">
              {tagline ||
                'GRAMSETU connects rural weavers, artisans, farmers, and women SHGs directly with retail and wholesale buyers across India.'}
            </p>
          </div>

          <div className="md:col-span-5 md:col-start-8 space-y-1.5">
            <h4 className="font-serif-display text-xs font-bold text-[#1A2421]">Newsletter</h4>
            <form onSubmit={handleSubscribe} className="flex">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter email address"
                className="flex-1 bg-white border border-[#DFD6C7] border-r-0 px-3 py-1.5 text-xs outline-none focus:border-[#8B3A2B]"
              />
              <button
                type="submit"
                className="bg-[#8B3A2B] hover:bg-[#6F2D21] text-white text-xs font-bold px-4 py-1.5 cursor-pointer transition-colors flex items-center gap-1"
              >
                {subscribed ? (
                  <>
                    <Check className="w-3.5 h-3.5" /> Joined
                  </>
                ) : (
                  'Submit'
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Middle Row: 4 Compact Columns */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-5 pb-4 border-b border-[#EAE2D6] text-[11px]">
          <div className="space-y-1.5">
            <h4 className="font-serif-display text-xs font-bold text-[#1A2421]">Quick Links</h4>
            <ul className="space-y-1 text-[#5C6B63]">
              <li><button onClick={() => onNavigateView('home')} className="hover:text-[#8B3A2B] cursor-pointer">Home</button></li>
              <li><button onClick={() => onNavigateView('all-products')} className="hover:text-[#8B3A2B] cursor-pointer">Shop Products</button></li>
              <li><button onClick={() => onNavigateView('gallery')} className="hover:text-[#8B3A2B] cursor-pointer">Craft Gallery</button></li>
              <li><button onClick={() => onNavigateView('about')} className="hover:text-[#8B3A2B] cursor-pointer">About Us</button></li>
            </ul>
          </div>

          <div className="space-y-1.5">
            <h4 className="font-serif-display text-xs font-bold text-[#1A2421]">Customer Care</h4>
            <ul className="space-y-1 text-[#5C6B63]">
              <li><button onClick={() => onNavigateView('procurement')} className="hover:text-[#8B3A2B] cursor-pointer">Bulk RFQ &amp; Wholesale</button></li>
              <li><button onClick={() => onNavigateView('orders')} className="hover:text-[#8B3A2B] cursor-pointer">Track Your Order</button></li>
              <li><button onClick={() => onNavigateView('about')} className="hover:text-[#8B3A2B] cursor-pointer">Shipping &amp; Delivery</button></li>
            </ul>
          </div>

          <div className="space-y-1.5">
            <h4 className="font-serif-display text-xs font-bold text-[#1A2421]">Company Links</h4>
            <ul className="space-y-1 text-[#5C6B63]">
              <li>
                <button
                  onClick={() => (onOpenSellerRegister ? onOpenSellerRegister() : onNavigateRoute('/seller'))}
                  className="hover:text-[#8B3A2B] cursor-pointer"
                >
                  Become a Seller
                </button>
              </li>
              <li><button onClick={() => onNavigateRoute('/seller')} className="hover:text-[#8B3A2B] cursor-pointer">Producer Portal (/seller)</button></li>
              <li><button onClick={() => onNavigateView('about')} className="hover:text-[#8B3A2B] cursor-pointer">Privacy &amp; Terms</button></li>
            </ul>
          </div>

          <div className="space-y-1.5">
            <h4 className="font-serif-display text-xs font-bold text-[#1A2421]">Connect With Us</h4>
            <div className="space-y-1 text-[#5C6B63]">
              <div className="flex items-center gap-1.5"><Mail className="w-3 h-3 text-[#8B3A2B]" /> support@gramsetu.in</div>
              <div className="flex items-center gap-1.5"><Phone className="w-3 h-3 text-[#8B3A2B]" /> +91 98765 43210</div>
              <div className="flex items-center gap-1.5"><MapPin className="w-3 h-3 text-[#8B3A2B]" /> Bhubaneswar, Odisha</div>
            </div>
            <div className="flex items-center gap-2 pt-1">
              {[
                { label: 'Website', Icon: Globe },
                { label: 'Share', Icon: Share2 },
                { label: 'Email', Icon: Mail },
              ].map(({ label, Icon }) => (
                <button
                  key={label}
                  type="button"
                  aria-label={label}
                  className="w-7 h-7 rounded-full bg-white border border-[#EAE2D6] flex items-center justify-center text-[#8B3A2B] hover:bg-[#8B3A2B] hover:text-white transition-colors cursor-pointer"
                >
                  <Icon className="w-3.5 h-3.5" />
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="text-center text-[10px] font-semibold text-[#3D4A43] pb-1">
          © {new Date().getFullYear()} GRAMSETU · UTKALOOM. All Rights Reserved.
        </div>
      </div>
    </footer>
  );
}
