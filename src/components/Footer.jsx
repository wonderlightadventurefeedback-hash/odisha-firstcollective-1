import React, { useState } from 'react';
import { Globe, Instagram, Mail, Phone, MapPin, Check } from 'lucide-react';

function HeritageSkyline() {
  return (
    <svg
      viewBox="0 0 1440 160"
      className="w-full h-24 sm:h-32 md:h-36 block select-none"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
    >
      {/* Distant soft hills / clouds */}
      <path
        d="M0,160 L0,120 Q180,82 360,118 T760,112 T1160,118 T1440,104 L1440,160 Z"
        fill="#EFE6D8"
      />

      {/* Left: Konark-style spire / temple tower */}
      <g fill="#C97B4B" opacity="0.95">
        <rect x="42" y="102" width="44" height="58" rx="2" />
        <path d="M38,102 L64,34 L90,102 Z" />
        <path d="M46,84 L82,84 M49,68 L79,68 M54,52 L74,52" stroke="#FAF6F0" strokeWidth="2" />
        <circle cx="64" cy="27" r="5" fill="#9A3B26" />
        <rect x="57" y="128" width="14" height="32" rx="7" fill="#FAF6F0" />
      </g>

      {/* Low arched pavilion */}
      <g fill="#D8B38A">
        <rect x="115" y="108" width="88" height="52" />
        <path d="M110,108 Q159,68 208,108 Z" fill="#8B5A3C" />
        <rect x="142" y="124" width="34" height="36" rx="17" fill="#FAF6F0" />
      </g>

      {/* Odisha Jagannath-style Deula temple (subtle light background silhouette) */}
      <g fill="#DED4C5">
        <rect x="245" y="112" width="160" height="48" />
        <path d="M275,112 Q285,55 305,28 Q325,55 335,112 Z" />
        <path d="M335,112 Q345,76 360,60 Q375,76 385,112 Z" />
        <rect x="295" y="126" width="20" height="34" rx="10" fill="#FAF6F0" />
        <rect x="352" y="132" width="16" height="28" rx="8" fill="#FAF6F0" />
        <circle cx="305" cy="22" r="4" />
      </g>

      {/* Center: Grand Gate / Archway (sandstone) */}
      <g fill="#D4A373">
        <rect x="468" y="64" width="114" height="96" />
        <rect x="456" y="54" width="138" height="14" fill="#B57B4C" />
        <rect x="476" y="42" width="98" height="12" fill="#8B5A3C" />
        <path d="M500,160 L500,108 Q525,76 550,108 L550,160 Z" fill="#FAF6F0" />
      </g>

      {/* Soft distant dome monument */}
      <g fill="#E3DDD2">
        <rect x="640" y="102" width="150" height="58" />
        <path d="M675,102 Q715,38 755,102 Z" />
        <rect x="703" y="120" width="24" height="40" rx="12" fill="#FAF6F0" />
        <rect x="630" y="68" width="10" height="92" />
        <rect x="790" y="68" width="10" height="92" />
      </g>

      {/* Konark Chakra Wheel emblem */}
      <g transform="translate(888, 118)">
        <circle cx="0" cy="0" r="36" fill="none" stroke="#9A3B26" strokeWidth="5" />
        <circle cx="0" cy="0" r="10" fill="#9A3B26" />
        {Array.from({ length: 12 }).map((_, i) => {
          const angle = (i * 30 * Math.PI) / 180;
          return (
            <line
              key={i}
              x1="0"
              y1="0"
              x2={Math.cos(angle) * 34}
              y2={Math.sin(angle) * 34}
              stroke="#C97B4B"
              strokeWidth="2.5"
            />
          );
        })}
      </g>

      {/* Warm Terracotta Palace / Rural Collective Facade */}
      <g fill="#C97B4B">
        <rect x="972" y="92" width="146" height="68" />
        <rect x="964" y="84" width="162" height="10" fill="#9A3B26" />
        <circle cx="998" cy="76" r="11" fill="#B55A3C" />
        <circle cx="1045" cy="70" r="15" fill="#9A3B26" />
        <circle cx="1092" cy="76" r="11" fill="#B55A3C" />
        <rect x="1030" y="114" width="30" height="46" rx="15" fill="#FAF6F0" />
        <rect x="988" y="122" width="18" height="38" rx="9" fill="#FAF6F0" />
        <rect x="1084" y="122" width="18" height="38" rx="9" fill="#FAF6F0" />
      </g>

      {/* Right: Red Fort-style battlement & forest green accents */}
      <g fill="#9A3B26">
        <rect x="1158" y="88" width="242" height="72" />
        <rect x="1150" y="80" width="258" height="10" fill="#7D2D1B" />
        <rect x="1175" y="48" width="14" height="40" />
        <circle cx="1182" cy="44" r="9" />
        <rect x="1365" y="48" width="14" height="40" />
        <circle cx="1372" cy="44" r="9" />
        <path d="M1240,160 L1240,118 Q1279,88 1318,118 L1318,160 Z" fill="#FAF6F0" />
        <rect x="1196" y="124" width="18" height="36" rx="9" fill="#FAF6F0" />
        <rect x="1340" y="124" width="18" height="36" rx="9" fill="#FAF6F0" />
      </g>

      {/* Small Rural Forest Green Trees */}
      <g fill="#1B4332">
        <circle cx="222" cy="134" r="13" />
        <circle cx="428" cy="136" r="15" />
        <circle cx="614" cy="138" r="12" />
        <circle cx="826" cy="136" r="14" />
        <circle cx="1138" cy="134" r="14" />
        <circle cx="1418" cy="132" r="16" />
      </g>

      {/* Ground strip */}
      <rect x="0" y="154" width="1440" height="6" fill="#9A3B26" opacity="0.85" />
    </svg>
  );
}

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
    <footer className="bg-[#FAF6F0] border-t border-[#EAE2D6] text-[#43524B] mt-auto pt-12 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
        {/* Top Row: Brand Info (Left) + Newsletter (Right) */}
        <div className="grid md:grid-cols-12 gap-8 items-start pb-8 border-b border-[#EAE2D6]">
          <div className="md:col-span-6 space-y-3">
            <div className="flex items-center gap-3">
              <img
                src="/logo.jpg"
                alt="GRAMSETU Logo"
                className="w-11 h-11 rounded-full object-cover bg-white border border-[#D8CBB8] shadow-xs"
              />
              <span className="font-serif-display text-3xl font-bold tracking-tight text-[#8B3A2B]">
                gramsetu
              </span>
            </div>
            <p className="text-xs leading-relaxed text-[#5C6B63] max-w-md">
              {tagline ||
                "GRAMSETU is where rural tradition meets collective commerce. We connect weavers, artisans, farmers, and women SHGs directly with retail and wholesale buyers across India."}
            </p>
          </div>

          <div className="md:col-span-5 md:col-start-8 space-y-2.5">
            <h4 className="font-serif-display text-sm font-bold text-[#1A2421]">Newsletter</h4>
            <form onSubmit={handleSubscribe} className="flex">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter email address"
                className="flex-1 bg-white border border-[#DFD6C7] border-r-0 px-3.5 py-2.5 text-xs outline-none focus:border-[#8B3A2B]"
              />
              <button
                type="submit"
                className="bg-[#8B3A2B] hover:bg-[#6F2D21] text-white text-xs font-bold px-5 py-2.5 cursor-pointer transition-colors flex items-center gap-1.5"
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
            <p className="text-[11px] text-[#6B7A72] leading-relaxed">
              Stay connected with Odisha&apos;s rural craft clusters. Get updates on new collections, collective bulk deals, and artisan stories.
            </p>
          </div>
        </div>

        {/* Middle Row: 4 Navigation Columns */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 pb-8 border-b border-[#EAE2D6] text-xs">
          <div className="space-y-2.5">
            <h4 className="font-serif-display text-sm font-bold text-[#1A2421]">Quick Links</h4>
            <ul className="space-y-2 text-[#5C6B63]">
              <li>
                <button onClick={() => onNavigateView('home')} className="hover:text-[#8B3A2B] cursor-pointer">
                  Home
                </button>
              </li>
              <li>
                <button onClick={() => onNavigateView('all-products')} className="hover:text-[#8B3A2B] cursor-pointer">
                  Shop Products
                </button>
              </li>
              <li>
                <button onClick={() => onNavigateView('gallery')} className="hover:text-[#8B3A2B] cursor-pointer">
                  Craft Gallery
                </button>
              </li>
              <li>
                <button onClick={() => onNavigateView('about')} className="hover:text-[#8B3A2B] cursor-pointer">
                  About Us
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h4 className="font-serif-display text-sm font-bold text-[#1A2421]">Customer Care</h4>
            <ul className="space-y-2 text-[#5C6B63]">
              <li>
                <button onClick={() => onNavigateView('procurement')} className="hover:text-[#8B3A2B] cursor-pointer">
                  Bulk RFQ &amp; Wholesale
                </button>
              </li>
              <li>
                <button onClick={() => onNavigateView('orders')} className="hover:text-[#8B3A2B] cursor-pointer">
                  Track Your Order
                </button>
              </li>
              <li>
                <button onClick={() => onNavigateView('about')} className="hover:text-[#8B3A2B] cursor-pointer">
                  Shipping &amp; Delivery
                </button>
              </li>
              <li>
                <button onClick={() => onNavigateView('about')} className="hover:text-[#8B3A2B] cursor-pointer">
                  Collective Quality Guide
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h4 className="font-serif-display text-sm font-bold text-[#1A2421]">Company Links</h4>
            <ul className="space-y-2 text-[#5C6B63]">
              <li>
                <button
                  onClick={() => (onOpenSellerRegister ? onOpenSellerRegister() : onNavigateRoute('/seller'))}
                  className="hover:text-[#8B3A2B] cursor-pointer"
                >
                  Become a Seller
                </button>
              </li>
              <li>
                <button onClick={() => onNavigateRoute('/seller')} className="hover:text-[#8B3A2B] cursor-pointer">
                  Producer Portal (/seller)
                </button>
              </li>
              <li>
                <button onClick={() => onNavigateView('about')} className="hover:text-[#8B3A2B] cursor-pointer">
                  Privacy Policy
                </button>
              </li>
              <li>
                <button onClick={() => onNavigateView('about')} className="hover:text-[#8B3A2B] cursor-pointer">
                  Terms &amp; Conditions
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h4 className="font-serif-display text-sm font-bold text-[#1A2421]">Connect With Us</h4>
            <div className="space-y-1.5 text-[#5C6B63]">
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#8B3A2B]" />
                <span>support@gramsetu.in</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-[#8B3A2B]" />
                <span>+91 98765 43210</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#8B3A2B]" />
                <span>Bhubaneswar, Odisha</span>
              </div>
            </div>
            <div className="flex items-center gap-2.5 pt-1.5">
              {[
                { label: 'Website', Icon: Globe },
                { label: 'Instagram', Icon: Instagram },
                { label: 'Email', Icon: Mail },
              ].map(({ label, Icon }) => (
                <button
                  key={label}
                  type="button"
                  aria-label={label}
                  className="w-9 h-9 rounded-full bg-white border border-[#EAE2D6] shadow-2xs flex items-center justify-center text-[#8B3A2B] hover:bg-[#8B3A2B] hover:text-white transition-colors cursor-pointer"
                >
                  <Icon className="w-4 h-4" />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="text-center text-[11px] font-medium text-[#6B7A72] pb-2">
          © {new Date().getFullYear()} GRAMSETU · UTKALOOM. All Rights Reserved.
        </div>
      </div>

      {/* Bottom Illustrated Heritage Skyline */}
      <HeritageSkyline />
    </footer>
  );
}
