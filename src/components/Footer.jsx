import React, { useState } from 'react';
import { Globe, Share2, Mail, Phone, MapPin, Check } from 'lucide-react';

const HERITAGE_MONUMENTS = [
  { src: '/heritage/jagannath.jpg', name: 'Shree Jagannath Mandir, Puri' },
  { src: '/heritage/konark.jpg', name: 'Konark Sun Temple, Odisha' },
  { src: '/heritage/tajmahal.jpg', name: 'Taj Mahal, Agra' },
  { src: '/heritage/lalqila.jpg', name: 'Lal Qila (Red Fort), Delhi' },
  { src: '/heritage/konarkwheel.jpg', name: 'Konark Chakra, Odisha' },
  { src: '/heritage/puri_gate.jpg', name: 'Puri Temple Gate, Odisha' },
];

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
    <footer className="bg-[#FAF6F0] border-t border-[#EAE2D6] text-[#43524B] mt-auto pt-6 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-5">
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

        <div className="text-center text-[10px] font-medium text-[#6B7A72] pb-2">
          © {new Date().getFullYear()} GRAMSETU · UTKALOOM. All Rights Reserved.
        </div>
      </div>

      {/* Real Heritage Monuments Strip (Taj Mahal, Lal Qila, Shree Jagannath Mandir, Konark, Puri Gate) */}
      <div className="grid grid-cols-3 sm:grid-cols-6 w-full h-20 sm:h-24 overflow-hidden border-t border-[#E2D6C5]">
        {HERITAGE_MONUMENTS.map((m) => (
          <div key={m.src} className="relative overflow-hidden group">
            <img
              src={m.src}
              alt={m.name}
              title={m.name}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent px-1.5 py-1">
              <div className="text-[9px] font-semibold text-white truncate text-center">
                {m.name}
              </div>
            </div>
          </div>
        ))}
      </div>
    </footer>
  );
}
