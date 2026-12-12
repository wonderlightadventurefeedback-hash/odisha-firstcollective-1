import React, { useState } from 'react';
import {
  X,
  Mail,
  Lock,
  User,
  Store,
  ShieldCheck,
  Loader2,
  ArrowLeft,
  Phone,
  MapPin,
  Eye,
  EyeOff,
} from 'lucide-react';
import {
  signInWithEmail,
  signUpWithEmail,
  signInWithGoogle,
} from '../utils/supabaseClient';

function GoogleIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

/**
 * 3D-shaded wireframe sphere SVG inspired by the reference login animation.
 */
function GridSphere({ className = '', idPrefix = 'sphere' }) {
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden="true">
      <defs>
        <radialGradient id={`${idPrefix}-grad`} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#6EE7B7" stopOpacity="0.85" />
          <stop offset="45%" stopColor="#2D6A4F" stopOpacity="0.92" />
          <stop offset="100%" stopColor="#0D281D" stopOpacity="0.98" />
        </radialGradient>
      </defs>
      <circle cx="100" cy="100" r="96" fill={`url(#${idPrefix}-grad)`} />
      <ellipse
        cx="100"
        cy="100"
        rx="42"
        ry="96"
        fill="none"
        stroke="rgba(255,255,255,0.22)"
        strokeWidth="1.5"
      />
      <ellipse
        cx="100"
        cy="100"
        rx="76"
        ry="96"
        fill="none"
        stroke="rgba(255,255,255,0.16)"
        strokeWidth="1.2"
      />
      <ellipse
        cx="100"
        cy="100"
        rx="96"
        ry="38"
        fill="none"
        stroke="rgba(255,255,255,0.22)"
        strokeWidth="1.5"
      />
      <ellipse
        cx="100"
        cy="100"
        rx="96"
        ry="72"
        fill="none"
        stroke="rgba(255,255,255,0.14)"
        strokeWidth="1.2"
      />
    </svg>
  );
}

/**
 * Curved left brand panel shared by AuthModal and AdminLoginGate.
 */
function BrandLeftPanel({ headline, kicker, description, badgeText }) {
  return (
    <div className="relative md:col-span-5 bg-gradient-to-br from-[#1B4332] via-[#22543D] to-[#123023] text-white p-7 sm:p-8 flex flex-col justify-between overflow-hidden min-h-[220px] md:min-h-[540px]">
      {/* Curved white wave on right edge (desktop) */}
      <svg
        viewBox="0 0 80 600"
        preserveAspectRatio="none"
        className="hidden md:block absolute top-0 right-0 h-full w-12 text-white pointer-events-none z-10"
        aria-hidden="true"
      >
        <path
          d="M80,0 L80,600 L18,600 C56,430 62,180 18,0 Z"
          fill="currentColor"
        />
      </svg>

      {/* Floating 3D Grid Spheres */}
      <GridSphere
        idPrefix="sph-main"
        className="w-40 h-40 sm:w-48 sm:h-48 absolute -bottom-10 right-6 md:right-10 drop-shadow-[0_24px_35px_rgba(0,0,0,0.4)] animate-float-slow pointer-events-none"
      />
      <GridSphere
        idPrefix="sph-left"
        className="w-36 h-36 sm:w-44 sm:h-44 absolute -bottom-16 -left-12 opacity-90 drop-shadow-[0_18px_28px_rgba(0,0,0,0.35)] animate-float-reverse pointer-events-none"
      />
      <GridSphere
        idPrefix="sph-top"
        className="w-16 h-16 absolute top-14 right-10 opacity-45 animate-float-reverse pointer-events-none hidden md:block"
      />

      {/* Top Logo */}
      <div className="relative z-20 flex items-center gap-2.5">
        <img
          src="/logo.jpg"
          alt="GRAMSETU"
          className="w-9 h-9 rounded-full object-cover border-2 border-white/80 shadow-md bg-white"
        />
        <div>
          <div className="font-serif-display text-base font-extrabold tracking-tight leading-none">
            GRAMSETU
          </div>
          <div className="text-[10px] text-[#A7F3D0] tracking-wider uppercase mt-0.5">
            Gaon to Growth
          </div>
        </div>
      </div>

      {/* Center Welcome Copy */}
      <div className="relative z-20 my-6 md:my-auto pr-4">
        {badgeText && (
          <span className="inline-block text-[10px] font-bold uppercase tracking-widest bg-white/15 border border-white/20 text-[#FDE68A] px-2.5 py-1 rounded-full mb-3">
            {badgeText}
          </span>
        )}
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight uppercase leading-tight">
          {headline}
        </h2>
        <p className="text-[11px] font-bold tracking-widest uppercase text-[#A7F3D0] mt-2">
          {kicker}
        </p>
        <p className="text-xs text-white/80 leading-relaxed mt-3 max-w-xs">
          {description}
        </p>
      </div>

      <div className="relative z-20 hidden md:block text-[10px] text-white/60">
        Direct Rural Commerce · B2C &amp; Collective B2B
      </div>
    </div>
  );
}

const ENTITY_TYPES = [
  'Individual',
  'Shop / Trader',
  'SHG (Self-Help Group)',
  'Weaver',
  'Farmer',
  'Artisan',
];

export function AuthModal({
  isOpen,
  initialRole = 'buyer',
  categories = [],
  onClose,
  onAuthSuccess,
}) {
  const [role, setRole] = useState(initialRole);
  const [mode, setMode] = useState('login'); // 'login' | 'signup'
  const [signupStep, setSignupStep] = useState(1);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [entityType, setEntityType] = useState('Individual');
  const [sellingCategories, setSellingCategories] = useState([]);
  const [shopName, setShopName] = useState('');
  const [village, setVillage] = useState('');
  const [block, setBlock] = useState('');
  const [district, setDistrict] = useState('');
  const [state, setState] = useState('Odisha');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  if (!isOpen) return null;

  const toggleCategory = (catId) => {
    setSellingCategories((prev) =>
      prev.includes(catId) ? prev.filter((id) => id !== catId) : [...prev, catId]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setLoading(true);

    if (mode === 'login') {
      const { data, error: err } = await signInWithEmail(email, password);
      setLoading(false);
      if (err) {
        setError(err.message);
        return;
      }
      if (data?.user) {
        onAuthSuccess(data.user, role);
        onClose();
      }
    } else {
      const { data, error: err, profile } = await signUpWithEmail({
        email,
        password,
        fullName,
        phone,
        role,
        entityType,
        sellingCategories,
        shopName,
        village,
        block,
        district,
        state,
      });
      setLoading(false);
      if (err) {
        setError(err.message);
        return;
      }
      if (data?.user) {
        if (!data.session) {
          setInfo('Check your email to confirm your account, then sign in.');
        } else {
          onAuthSuccess(data.user, role, profile);
          onClose();
        }
      }
    }
  };

  const handleGoogle = async () => {
    setError('');
    setLoading(true);
    const { error: err } = await signInWithGoogle(
      role,
      role === 'seller' ? '/seller' : '/'
    );
    if (err) {
      setLoading(false);
      setError(err.message);
    }
  };

  const animKey = `${mode}-${role}-${signupStep}`;

  return (
    <div className="fixed inset-0 z-50 bg-[#0F261C]/65 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div className="bg-white border border-[#E2DDD2] rounded-[28px] max-w-4xl w-full overflow-hidden shadow-[0_30px_70px_-15px_rgba(15,38,28,0.45)] my-auto grid md:grid-cols-12 animate-fade-up relative">
        {/* Left Curved Brand Panel */}
        <BrandLeftPanel
          headline={mode === 'login' ? 'Welcome Back' : 'Join Gramsetu'}
          kicker={
            role === 'seller'
              ? 'Producer & SHG Collective Portal'
              : 'Direct Rural Marketplace'
          }
          description={
            mode === 'login'
              ? 'Sign in to manage orders, collective bulk RFQs, and direct artisan connections in one place.'
              : 'Create your account to buy retail/wholesale or register as a verified rural producer.'
          }
          badgeText={role === 'seller' ? 'Seller / Producer' : 'Buyer Account'}
        />

        {/* Right Form Panel */}
        <div className="md:col-span-7 bg-white p-6 sm:p-8 flex flex-col justify-center relative">
          <button
            onClick={onClose}
            aria-label="Close modal"
            className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-[#1B4332] hover:bg-[#F4F5F7] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="max-w-md w-full mx-auto space-y-4">
            {/* Heading */}
            <div>
              <h3 className="text-2xl font-extrabold text-[#1A2421] tracking-tight">
                {mode === 'login' ? 'Sign in' : 'Create account'}
              </h3>
              <p className="text-xs text-[#5C6B63] mt-0.5">
                {mode === 'login'
                  ? 'Use your email or Google account to continue'
                  : 'Separate Buyer & Producer (Seller) profiles'}
              </p>
            </div>

            {/* Role Switcher: Buyer vs Seller */}
            <div className="grid grid-cols-2 gap-1.5 bg-[#F4F5F7] p-1 rounded-xl">
              {[
                { id: 'buyer', label: 'Buyer Account', icon: User },
                { id: 'seller', label: 'Seller / Producer', icon: Store },
              ].map((item) => {
                const Icon = item.icon;
                const active = role === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setRole(item.id);
                      setSignupStep(1);
                    }}
                    className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      active
                        ? 'bg-[#1B4332] text-white shadow-xs'
                        : 'text-[#43524B] hover:text-[#1B4332]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {item.label}
                  </button>
                );
              })}
            </div>

            {/* Login / Sign Up Tabs */}
            <div className="flex border-b border-[#EAE5DA] text-xs font-bold">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setSignupStep(1);
                }}
                className={`flex-1 pb-2.5 border-b-2 transition-colors cursor-pointer ${
                  mode === 'login'
                    ? 'border-[#D97706] text-[#1B4332]'
                    : 'border-transparent text-[#8C9992] hover:text-[#43524B]'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setSignupStep(1);
                }}
                className={`flex-1 pb-2.5 border-b-2 transition-colors cursor-pointer ${
                  mode === 'signup'
                    ? 'border-[#D97706] text-[#1B4332]'
                    : 'border-transparent text-[#8C9992] hover:text-[#43524B]'
                }`}
              >
                Sign Up
              </button>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-xs p-3 rounded-xl animate-auth-row">
                {error}
              </div>
            )}
            {info && (
              <div className="bg-[#E8F3EC] border border-[#B7DEC6] text-[#1B4332] text-xs p-3 rounded-xl animate-auth-row">
                {info}
              </div>
            )}

            <form
              key={animKey}
              onSubmit={(e) => {
                const maxSteps = role === 'seller' ? 3 : 2;
                if (mode === 'signup' && signupStep < maxSteps) {
                  e.preventDefault();
                  setSignupStep((s) => s + 1);
                  return;
                }
                handleSubmit(e);
              }}
              className="space-y-3 text-xs"
            >
              {mode === 'signup' && (
                <div
                  style={{ animationDelay: '0ms' }}
                  className="animate-auth-row flex items-center justify-between text-[11px] font-bold text-[#1B4332] bg-[#E8F3EC] px-3 py-1.5 rounded-xl"
                >
                  <span>
                    Step {signupStep} of {role === 'seller' ? 3 : 2}
                  </span>
                  <span>
                    {role === 'buyer'
                      ? signupStep === 1
                        ? 'Personal Details'
                        : 'Account Credentials'
                      : signupStep === 1
                      ? 'Business / Seller Type'
                      : signupStep === 2
                      ? 'Categories & Location'
                      : 'Contact & Credentials'}
                  </span>
                </div>
              )}

              {/* BUYER SIGNUP: Step 1 -> Name & Phone */}
              {mode === 'signup' && role === 'buyer' && signupStep === 1 && (
                <div className="space-y-3">
                  <div
                    style={{ animationDelay: '40ms' }}
                    className="animate-auth-row bg-[#F4F5F7] rounded-xl px-3.5 py-2.5 border border-transparent focus-within:border-[#1B4332] focus-within:bg-white transition-all"
                  >
                    <label className="block text-[10px] font-semibold text-[#64748B]">
                      Full Name
                    </label>
                    <div className="flex items-center gap-2 mt-0.5">
                      <User className="w-3.5 h-3.5 text-[#8C9992] shrink-0" />
                      <input
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Your full name"
                        className="w-full bg-transparent outline-none text-[#1A2421] font-medium"
                      />
                    </div>
                  </div>
                  <div
                    style={{ animationDelay: '90ms' }}
                    className="animate-auth-row bg-[#F4F5F7] rounded-xl px-3.5 py-2.5 border border-transparent focus-within:border-[#1B4332] focus-within:bg-white transition-all"
                  >
                    <label className="block text-[10px] font-semibold text-[#64748B]">
                      Mobile Number
                    </label>
                    <div className="flex items-center gap-2 mt-0.5">
                      <Phone className="w-3.5 h-3.5 text-[#8C9992] shrink-0" />
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="w-full bg-transparent outline-none text-[#1A2421] font-medium"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* SELLER SIGNUP: Step 1 -> Entity Type & Shop Name */}
              {mode === 'signup' && role === 'seller' && signupStep === 1 && (
                <div className="space-y-3">
                  <div
                    style={{ animationDelay: '40ms' }}
                    className="animate-auth-row bg-[#F4F5F7] rounded-xl px-3.5 py-2.5 border border-transparent focus-within:border-[#1B4332] focus-within:bg-white transition-all"
                  >
                    <label className="block text-[10px] font-semibold text-[#64748B]">
                      Seller / Business Type
                    </label>
                    <select
                      value={entityType}
                      onChange={(e) => setEntityType(e.target.value)}
                      className="w-full mt-0.5 bg-transparent outline-none text-[#1A2421] font-semibold"
                    >
                      {ENTITY_TYPES.map((et) => (
                        <option key={et} value={et}>
                          {et}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div
                    style={{ animationDelay: '90ms' }}
                    className="animate-auth-row bg-[#F4F5F7] rounded-xl px-3.5 py-2.5 border border-transparent focus-within:border-[#1B4332] focus-within:bg-white transition-all"
                  >
                    <label className="block text-[10px] font-semibold text-[#64748B]">
                      Shop / SHG / Farm Name
                    </label>
                    <div className="flex items-center gap-2 mt-0.5">
                      <Store className="w-3.5 h-3.5 text-[#8C9992] shrink-0" />
                      <input
                        required
                        value={shopName}
                        onChange={(e) => setShopName(e.target.value)}
                        placeholder="e.g., Bargarh Handloom Co-op"
                        className="w-full bg-transparent outline-none text-[#1A2421] font-medium"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* SELLER SIGNUP: Step 2 -> Multi-Categories & Location */}
              {mode === 'signup' && role === 'seller' && signupStep === 2 && (
                <div className="space-y-3 animate-auth-row">
                  {categories.length > 0 && (
                    <div className="bg-[#F4F5F7] rounded-xl p-3">
                      <label className="font-semibold text-[#1B4332] block mb-1.5 text-[11px]">
                        Product Categories You Sell
                      </label>
                      <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
                        {categories.map((cat) => {
                          const active = sellingCategories.includes(cat.id);
                          return (
                            <button
                              type="button"
                              key={cat.id}
                              onClick={() => toggleCategory(cat.id)}
                              className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border cursor-pointer transition-colors ${
                                active
                                  ? 'bg-[#1B4332] text-white border-[#1B4332]'
                                  : 'bg-white text-[#43524B] border-[#D8D3C8]'
                              }`}
                            >
                              {active ? '✓ ' : '+ '}
                              {cat.name}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      className="px-3 py-2.5 bg-[#F4F5F7] rounded-xl outline-none font-medium"
                    >
                      {['Odisha', 'Bihar', 'West Bengal', 'Rajasthan', 'Gujarat', 'Assam'].map((st) => (
                        <option key={st}>{st}</option>
                      ))}
                    </select>
                    <input
                      required
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      placeholder="District"
                      className="px-3 py-2.5 bg-[#F4F5F7] rounded-xl outline-none focus:ring-1 focus:ring-[#1B4332]"
                    />
                    <input
                      value={block}
                      onChange={(e) => setBlock(e.target.value)}
                      placeholder="Block"
                      className="px-3 py-2.5 bg-[#F4F5F7] rounded-xl outline-none focus:ring-1 focus:ring-[#1B4332]"
                    />
                    <div className="relative">
                      <MapPin className="w-3.5 h-3.5 text-[#8C9992] absolute left-2.5 top-3" />
                      <input
                        required
                        value={village}
                        onChange={(e) => setVillage(e.target.value)}
                        placeholder="Village"
                        className="w-full pl-8 pr-3 py-2.5 bg-[#F4F5F7] rounded-xl outline-none focus:ring-1 focus:ring-[#1B4332]"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* SELLER SIGNUP: Step 3 -> Contact Name & Mobile */}
              {mode === 'signup' && role === 'seller' && signupStep === 3 && (
                <div className="grid grid-cols-2 gap-2.5 animate-auth-row">
                  <div className="bg-[#F4F5F7] rounded-xl px-3 py-2 border border-transparent focus-within:border-[#1B4332] focus-within:bg-white">
                    <label className="block text-[10px] font-semibold text-[#64748B]">Full Name</label>
                    <input
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Your name"
                      className="w-full mt-0.5 bg-transparent outline-none font-medium"
                    />
                  </div>
                  <div className="bg-[#F4F5F7] rounded-xl px-3 py-2 border border-transparent focus-within:border-[#1B4332] focus-within:bg-white">
                    <label className="block text-[10px] font-semibold text-[#64748B]">Mobile</label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765..."
                      className="w-full mt-0.5 bg-transparent outline-none font-medium"
                    />
                  </div>
                </div>
              )}

              {/* Email & Password shown on Login OR Final Step of Sign Up */}
              {(mode === 'login' ||
                (mode === 'signup' &&
                  ((role === 'buyer' && signupStep === 2) ||
                    (role === 'seller' && signupStep === 3)))) && (
                <>
                  <div
                    style={{ animationDelay: '45ms' }}
                    className="animate-auth-row bg-[#F4F5F7] rounded-xl px-3.5 py-2.5 border border-transparent focus-within:border-[#1B4332] focus-within:bg-white transition-all"
                  >
                    <label className="block text-[10px] font-semibold text-[#64748B]">
                      Email address
                    </label>
                    <div className="flex items-center gap-2 mt-0.5">
                      <Mail className="w-3.5 h-3.5 text-[#8C9992] shrink-0" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full bg-transparent outline-none text-[#1A2421] font-medium"
                      />
                    </div>
                  </div>

                  <div
                    style={{ animationDelay: '95ms' }}
                    className="animate-auth-row bg-[#F4F5F7] rounded-xl px-3.5 py-2.5 border border-transparent focus-within:border-[#1B4332] focus-within:bg-white transition-all"
                  >
                    <label className="block text-[10px] font-semibold text-[#64748B]">
                      Password
                    </label>
                    <div className="flex items-center gap-2 mt-0.5">
                      <Lock className="w-3.5 h-3.5 text-[#8C9992] shrink-0" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        minLength={6}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full bg-transparent outline-none text-[#1A2421] font-medium"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        className="text-[10px] font-extrabold tracking-wider uppercase text-[#1B4332] hover:text-[#D97706] flex items-center gap-1 cursor-pointer shrink-0"
                      >
                        {showPassword ? (
                          <>
                            <EyeOff className="w-3 h-3" /> HIDE
                          </>
                        ) : (
                          <>
                            <Eye className="w-3 h-3" /> SHOW
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {mode === 'login' && (
                    <div
                      style={{ animationDelay: '130ms' }}
                      className="animate-auth-row flex items-center justify-between text-[11px] text-[#5C6B63] pt-0.5"
                    >
                      <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={rememberMe}
                          onChange={(e) => setRememberMe(e.target.checked)}
                          className="rounded border-[#D8D3C8] accent-[#1B4332]"
                        />
                        Remember me
                      </label>
                      <span className="text-[#2D6A4F] font-semibold">
                        Secure Supabase Auth
                      </span>
                    </div>
                  )}
                </>
              )}

              <div
                style={{ animationDelay: '165ms' }}
                className="animate-auth-row flex gap-2 pt-1"
              >
                {mode === 'signup' && signupStep > 1 && (
                  <button
                    type="button"
                    onClick={() => setSignupStep((s) => s - 1)}
                    className="px-4 py-2.5 border border-[#D8D3C8] bg-white hover:bg-[#FAF9F5] rounded-xl font-bold text-[#43524B] cursor-pointer"
                  >
                    Back
                  </button>
                )}
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-[#1B4332] hover:bg-[#143326] text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 cursor-pointer btn-hover shadow-sm"
                >
                  {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                  {mode === 'login'
                    ? `Sign In as ${role === 'seller' ? 'Seller' : 'Buyer'}`
                    : signupStep < (role === 'seller' ? 3 : 2)
                    ? 'Next Step →'
                    : `Create ${role === 'seller' ? 'Seller' : 'Buyer'} Account`}
                </button>
              </div>
            </form>

            {/* Divider + Google OAuth */}
            <div className="space-y-3 pt-1">
              <div className="flex items-center gap-2 text-[10px] font-semibold tracking-wider text-[#8C9992]">
                <div className="flex-1 h-px bg-[#EAE5DA]" />
                <span>OR CONTINUE WITH</span>
                <div className="flex-1 h-px bg-[#EAE5DA]" />
              </div>

              <button
                type="button"
                onClick={handleGoogle}
                disabled={loading}
                className="w-full bg-white hover:bg-[#FAF9F5] border border-[#E2DDD2] rounded-xl py-2.5 px-4 flex items-center justify-center gap-2.5 text-xs font-bold text-[#1A2421] shadow-2xs cursor-pointer transition-colors"
              >
                <GoogleIcon />
                Continue with Google ({role === 'seller' ? 'Seller' : 'Buyer'})
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AdminLoginGate({
  currentUser,
  currentProfile,
  onAuthSuccess,
  onSignOut,
  onNavigateHome,
}) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const { data, error: err } = await signInWithEmail(email, password);
    setLoading(false);
    if (err) {
      setError(err.message);
      return;
    }
    if (data?.user) {
      onAuthSuccess(data.user, 'admin');
    }
  };

  const handleGoogleAdmin = async () => {
    setError('');
    setLoading(true);
    const { error: err } = await signInWithGoogle('admin', '/admin');
    if (err) {
      setLoading(false);
      setError(err.message);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF9F5] flex items-center justify-center p-4">
      <div className="bg-white border border-[#E2DDD2] rounded-[28px] max-w-4xl w-full overflow-hidden shadow-[0_30px_70px_-15px_rgba(27,67,50,0.22)] grid md:grid-cols-12 animate-fade-up">
        <BrandLeftPanel
          headline="Admin Portal"
          kicker="Private Governance Console"
          description="Verify rural sellers, coordinate collective bulk RFQs, and monitor marketplace operations securely."
          badgeText="Private /admin Access"
        />

        <div className="md:col-span-7 p-7 sm:p-10 flex flex-col justify-center">
          <div className="max-w-md w-full mx-auto space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="w-10 h-10 rounded-xl bg-[#1B4332] text-[#FBBF24] flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5" />
                </span>
                <div>
                  <h2 className="text-xl font-extrabold text-[#1A2421]">Admin Sign in</h2>
                  <p className="text-xs text-[#5C6B63]">No public registration allowed</p>
                </div>
              </div>
              <button
                onClick={onNavigateHome}
                className="text-xs font-semibold text-[#5C6B63] hover:text-[#1B4332] flex items-center gap-1 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Website
              </button>
            </div>

            {currentUser && currentProfile && currentProfile.role !== 'admin' && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 text-xs text-amber-900 space-y-2">
                <div>
                  Signed in as <strong>{currentProfile.email}</strong> (Role:{' '}
                  <strong className="uppercase">{currentProfile.role}</strong>). Only accounts with{' '}
                  <code>role = &apos;admin&apos;</code> in Supabase <code>profiles</code> can open <code>/admin</code>.
                </div>
                <button
                  onClick={onSignOut}
                  className="bg-amber-900 text-white font-bold px-3 py-1.5 rounded-lg cursor-pointer"
                >
                  Sign Out &amp; Switch Account
                </button>
              </div>
            )}

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-xs p-3 rounded-xl">
                {error}
              </div>
            )}

            <form onSubmit={handleAdminLogin} className="space-y-3.5 text-xs">
              <div className="animate-auth-row bg-[#F4F5F7] rounded-xl px-3.5 py-2.5 border border-transparent focus-within:border-[#1B4332] focus-within:bg-white transition-all">
                <label className="block text-[10px] font-semibold text-[#64748B]">
                  Admin Email
                </label>
                <div className="flex items-center gap-2 mt-0.5">
                  <Mail className="w-3.5 h-3.5 text-[#8C9992] shrink-0" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@gramsetu.ai"
                    className="w-full bg-transparent outline-none text-[#1A2421] font-medium"
                  />
                </div>
              </div>

              <div
                style={{ animationDelay: '60ms' }}
                className="animate-auth-row bg-[#F4F5F7] rounded-xl px-3.5 py-2.5 border border-transparent focus-within:border-[#1B4332] focus-within:bg-white transition-all"
              >
                <label className="block text-[10px] font-semibold text-[#64748B]">
                  Password
                </label>
                <div className="flex items-center gap-2 mt-0.5">
                  <Lock className="w-3.5 h-3.5 text-[#8C9992] shrink-0" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-transparent outline-none text-[#1A2421] font-medium"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="text-[10px] font-extrabold tracking-wider uppercase text-[#1B4332] hover:text-[#D97706] flex items-center gap-1 cursor-pointer shrink-0"
                  >
                    {showPassword ? (
                      <>
                        <EyeOff className="w-3 h-3" /> HIDE
                      </>
                    ) : (
                      <>
                        <Eye className="w-3 h-3" /> SHOW
                      </>
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#1B4332] hover:bg-[#143326] text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 cursor-pointer btn-hover"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                Sign In to Admin Panel
              </button>
            </form>

            <div className="flex items-center gap-2 text-[10px] font-semibold text-[#8C9992]">
              <div className="flex-1 h-px bg-[#EAE5DA]" />
              <span>OR ADMIN GOOGLE</span>
              <div className="flex-1 h-px bg-[#EAE5DA]" />
            </div>

            <button
              type="button"
              onClick={handleGoogleAdmin}
              disabled={loading}
              className="w-full bg-white hover:bg-[#FAF9F5] border border-[#E2DDD2] rounded-xl py-2.5 px-4 flex items-center justify-center gap-2.5 text-xs font-bold text-[#1A2421] cursor-pointer"
            >
              <GoogleIcon />
              Sign in with Google (Admin)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Shown automatically after Google Sign-In when profile details (phone, address, or seller categories/shop) are missing.
 */
export function CompleteProfileModal({
  isOpen,
  user,
  profile,
  categories = [],
  onSaveProfile,
  onClose,
}) {
  const [role, setRole] = useState(profile?.role === 'seller' ? 'seller' : 'buyer');
  const [fullName, setFullName] = useState(profile?.fullName || user?.user_metadata?.full_name || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [deliveryAddress, setDeliveryAddress] = useState(profile?.deliveryAddress || '');
  const [pincode, setPincode] = useState(profile?.pincode || '');

  // Seller-specific onboarding fields
  const [entityType, setEntityType] = useState(profile?.entityType || 'Individual');
  const [shopName, setShopName] = useState(profile?.shopName || '');
  const [sellingCategories, setSellingCategories] = useState(profile?.sellingCategories || []);
  const [state, setState] = useState(profile?.state || 'Odisha');
  const [district, setDistrict] = useState(profile?.district || '');
  const [block, setBlock] = useState(profile?.block || '');
  const [village, setVillage] = useState(profile?.village || '');

  if (!isOpen || !user) return null;

  const toggleCat = (catId) => {
    setSellingCategories((prev) =>
      prev.includes(catId) ? prev.filter((id) => id !== catId) : [...prev, catId]
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSaveProfile({
      id: user.id,
      email: user.email || '',
      fullName,
      phone,
      role,
      deliveryAddress,
      pincode,
      entityType,
      shopName,
      sellingCategories,
      state,
      district,
      block,
      village,
      createdAt: profile?.createdAt || new Date().toISOString().slice(0, 10),
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[#FAF9F5] border border-[#DCD6C8] rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl my-auto animate-fade-up">
        <div className="bg-[#1B4332] text-white px-6 py-4 flex items-center justify-between">
          <div>
            <h3 className="font-serif-display text-lg font-bold">Complete Your Profile</h3>
            <p className="text-[11px] text-[#D1FAE5]">
              Signed in via Google ({user.email}) — add your details to continue
            </p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-full hover:bg-white/10 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-3.5 text-xs max-h-[78vh] overflow-y-auto">
          <div className="grid grid-cols-2 gap-2 bg-[#EFECE4] p-1 rounded-2xl">
            {['buyer', 'seller'].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRole(r)}
                className={`py-2 rounded-xl font-bold capitalize cursor-pointer ${
                  role === r ? 'bg-[#1B4332] text-white' : 'text-[#43524B]'
                }`}
              >
                {r === 'seller' ? 'Seller / Producer' : 'Buyer Account'}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-semibold text-[#43524B]">Full Name</label>
              <input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full mt-1 px-3 py-2 bg-white border border-[#D8D3C8] rounded-xl"
              />
            </div>
            <div>
              <label className="font-semibold text-[#43524B]">Mobile Number</label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full mt-1 px-3 py-2 bg-white border border-[#D8D3C8] rounded-xl"
              />
            </div>
          </div>

          {role === 'seller' && (
            <div className="space-y-3 p-3.5 rounded-xl bg-[#E8F3EC]/60 border border-[#CBE2D3]">
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="font-semibold text-[#1B4332]">Seller Type</label>
                  <select
                    value={entityType}
                    onChange={(e) => setEntityType(e.target.value)}
                    className="w-full mt-1 px-2.5 py-2 bg-white border border-[#D8D3C8] rounded-xl"
                  >
                    {ENTITY_TYPES.map((et) => (
                      <option key={et}>{et}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-[#1B4332]">Shop / SHG / Farm Name</label>
                  <input
                    required
                    value={shopName}
                    onChange={(e) => setShopName(e.target.value)}
                    placeholder="Enter shop or group name"
                    className="w-full mt-1 px-2.5 py-2 bg-white border border-[#D8D3C8] rounded-xl"
                  />
                </div>
              </div>

              {categories.length > 0 && (
                <div>
                  <label className="font-semibold text-[#1B4332] block mb-1">
                    Product Categories You Sell (Multi-select)
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {categories.map((c) => {
                      const active = sellingCategories.includes(c.id);
                      return (
                        <button
                          type="button"
                          key={c.id}
                          onClick={() => toggleCat(c.id)}
                          className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border cursor-pointer ${
                            active
                              ? 'bg-[#1B4332] text-white border-[#1B4332]'
                              : 'bg-white text-[#43524B] border-[#D8D3C8]'
                          }`}
                        >
                          {active ? '✓ ' : '+ '}
                          {c.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <select
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="px-2 py-2 bg-white border border-[#D8D3C8] rounded-xl"
                >
                  {['Odisha', 'Bihar', 'West Bengal', 'Rajasthan', 'Gujarat', 'Assam'].map((st) => (
                    <option key={st}>{st}</option>
                  ))}
                </select>
                <input
                  required
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  placeholder="District"
                  className="px-2 py-2 bg-white border border-[#D8D3C8] rounded-xl"
                />
                <input
                  value={block}
                  onChange={(e) => setBlock(e.target.value)}
                  placeholder="Block"
                  className="px-2 py-2 bg-white border border-[#D8D3C8] rounded-xl"
                />
                <input
                  required
                  value={village}
                  onChange={(e) => setVillage(e.target.value)}
                  placeholder="Village"
                  className="px-2 py-2 bg-white border border-[#D8D3C8] rounded-xl"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            className="w-full bg-[#1B4332] hover:bg-[#143326] text-white font-bold py-2.5 rounded-xl cursor-pointer"
          >
            {role === 'seller' ? 'Submit Seller Details for Admin Approval' : 'Save Buyer Profile'}
          </button>
        </form>
      </div>
    </div>
  );
}
