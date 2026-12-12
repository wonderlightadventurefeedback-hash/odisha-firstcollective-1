import React, { useState } from 'react';
import {
  X,
  Mail,
  Lock,
  User,
  Store,
  ShieldCheck,
  Sparkles,
  Loader2,
  ArrowLeft,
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

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[#FAF9F5] border border-[#DCD6C8] rounded-3xl max-w-md w-full overflow-hidden shadow-2xl my-auto animate-fade-up">
        {/* Header */}
        <div className="bg-[#1B4332] text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#FBBF24]" />
            <div>
              <h3 className="font-serif-display text-lg font-bold leading-tight">
                {mode === 'login' ? 'Sign In to GRAMSETU AI' : 'Create Account'}
              </h3>
              <p className="text-[11px] text-[#D1FAE5]">
                Separate Buyer & Producer (Seller) profiles
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-full hover:bg-white/10 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {/* Role Switcher: Buyer vs Seller */}
          <div className="grid grid-cols-2 gap-2 bg-[#EFECE4] p-1 rounded-2xl">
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
                  className={`flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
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
          <div className="flex border-b border-[#E5E0D5] text-xs font-bold">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setSignupStep(1);
              }}
              className={`flex-1 pb-2 border-b-2 cursor-pointer ${
                mode === 'login'
                  ? 'border-[#D97706] text-[#1B4332]'
                  : 'border-transparent text-[#5C6B63]'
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
              className={`flex-1 pb-2 border-b-2 cursor-pointer ${
                mode === 'signup'
                  ? 'border-[#D97706] text-[#1B4332]'
                  : 'border-transparent text-[#5C6B63]'
              }`}
            >
              Sign Up
            </button>
          </div>

          {/* Google OAuth */}
          <button
            type="button"
            onClick={handleGoogle}
            disabled={loading}
            className="w-full bg-white hover:bg-slate-50 border border-[#D8D3C8] rounded-xl py-2.5 px-4 flex items-center justify-center gap-2.5 text-xs font-bold text-[#1A2421] shadow-2xs cursor-pointer transition-colors"
          >
            <GoogleIcon />
            Continue with Google ({role === 'seller' ? 'Seller' : 'Buyer'})
          </button>

          <div className="flex items-center gap-2 text-[11px] text-[#8C9992]">
            <div className="flex-1 h-px bg-[#E5E0D5]" />
            <span>OR WITH EMAIL</span>
            <div className="flex-1 h-px bg-[#E5E0D5]" />
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-xs p-3 rounded-xl">
              {error}
            </div>
          )}
          {info && (
            <div className="bg-[#E8F3EC] border border-[#B7DEC6] text-[#1B4332] text-xs p-3 rounded-xl">
              {info}
            </div>
          )}

          <form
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
              <div className="flex items-center justify-between text-[11px] font-bold text-[#1B4332] bg-[#E8F3EC] px-3 py-1.5 rounded-xl">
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
                <div>
                  <label className="font-semibold text-[#43524B]">Full Name</label>
                  <input
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full mt-1 px-3 py-2 bg-white border border-[#D8D3C8] rounded-xl outline-none focus:border-[#1B4332]"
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
                    className="w-full mt-1 px-3 py-2 bg-white border border-[#D8D3C8] rounded-xl outline-none focus:border-[#1B4332]"
                  />
                </div>
              </div>
            )}

            {/* SELLER SIGNUP: Step 1 -> Entity Type & Shop Name */}
            {mode === 'signup' && role === 'seller' && signupStep === 1 && (
              <div className="space-y-3 p-3.5 rounded-xl bg-[#E8F3EC]/60 border border-[#CBE2D3]">
                <div>
                  <label className="font-semibold text-[#1B4332]">Seller / Business Type</label>
                  <select
                    value={entityType}
                    onChange={(e) => setEntityType(e.target.value)}
                    className="w-full mt-1 px-3 py-2 bg-white border border-[#D8D3C8] rounded-xl outline-none"
                  >
                    {ENTITY_TYPES.map((et) => (
                      <option key={et} value={et}>{et}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-[#1B4332]">Shop / SHG / Farm Name</label>
                  <input
                    required
                    value={shopName}
                    onChange={(e) => setShopName(e.target.value)}
                    placeholder="e.g., Bargarh Handloom Co-op"
                    className="w-full mt-1 px-3 py-2 bg-white border border-[#D8D3C8] rounded-xl outline-none"
                  />
                </div>
              </div>
            )}

            {/* SELLER SIGNUP: Step 2 -> Multi-Categories & Location */}
            {mode === 'signup' && role === 'seller' && signupStep === 2 && (
              <div className="space-y-3 p-3.5 rounded-xl bg-[#E8F3EC]/60 border border-[#CBE2D3]">
                {categories.length > 0 && (
                  <div>
                    <label className="font-semibold text-[#1B4332] block mb-1">
                      Product Categories You Sell (Select one or more)
                    </label>
                    <div className="flex flex-wrap gap-1.5">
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
                            {active ? '✓ ' : '+ '}{cat.name}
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
                    className="px-2.5 py-2 bg-white border border-[#D8D3C8] rounded-xl"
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
                    className="px-2.5 py-2 bg-white border border-[#D8D3C8] rounded-xl"
                  />
                  <input
                    value={block}
                    onChange={(e) => setBlock(e.target.value)}
                    placeholder="Block"
                    className="px-2.5 py-2 bg-white border border-[#D8D3C8] rounded-xl"
                  />
                  <input
                    required
                    value={village}
                    onChange={(e) => setVillage(e.target.value)}
                    placeholder="Village"
                    className="px-2.5 py-2 bg-white border border-[#D8D3C8] rounded-xl"
                  />
                </div>
              </div>
            )}

            {/* SELLER SIGNUP: Step 3 -> Contact Name & Mobile */}
            {mode === 'signup' && role === 'seller' && signupStep === 3 && (
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="font-semibold text-[#43524B]">Full Name</label>
                  <input
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your full name"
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
            )}

            {/* Email & Password shown on Login OR Final Step of Sign Up */}
            {(mode === 'login' ||
              (mode === 'signup' && ((role === 'buyer' && signupStep === 2) || (role === 'seller' && signupStep === 3)))) && (
              <>
                <div>
                  <label className="font-semibold text-[#43524B]">Email Address</label>
                  <div className="relative mt-1">
                    <Mail className="w-3.5 h-3.5 text-[#8C9992] absolute left-3 top-2.5" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full pl-9 pr-3 py-2 bg-white border border-[#D8D3C8] rounded-xl outline-none focus:border-[#1B4332]"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-semibold text-[#43524B]">Password</label>
                  <div className="relative mt-1">
                    <Lock className="w-3.5 h-3.5 text-[#8C9992] absolute left-3 top-2.5" />
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Minimum 6 characters"
                      className="w-full pl-9 pr-3 py-2 bg-white border border-[#D8D3C8] rounded-xl outline-none focus:border-[#1B4332]"
                    />
                  </div>
                </div>
              </>
            )}

            <div className="flex gap-2 pt-1">
              {mode === 'signup' && signupStep > 1 && (
                <button
                  type="button"
                  onClick={() => setSignupStep((s) => s - 1)}
                  className="px-4 py-2.5 border border-[#D8D3C8] bg-white rounded-xl font-bold text-[#43524B] cursor-pointer"
                >
                  Back
                </button>
              )}
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-[#1B4332] hover:bg-[#143326] text-white font-bold py-2.5 rounded-xl flex items-center justify-center gap-2 cursor-pointer"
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
    <div className="min-h-screen bg-[#F6F7F9] flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-3xl max-w-md w-full p-7 shadow-xl space-y-5 animate-fade-up">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="w-10 h-10 rounded-xl bg-[#1B4332] text-[#FBBF24] flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">Admin Panel Login</h2>
              <p className="text-xs text-slate-500">Private /admin access · No public signup</p>
            </div>
          </div>
          <button
            onClick={onNavigateHome}
            className="text-xs font-semibold text-slate-500 hover:text-slate-900 flex items-center gap-1 cursor-pointer"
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
              Sign Out & Switch Account
            </button>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-xs p-3 rounded-xl">
            {error}
          </div>
        )}

        <button
          type="button"
          onClick={handleGoogleAdmin}
          disabled={loading}
          className="w-full bg-white hover:bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-4 flex items-center justify-center gap-2.5 text-xs font-bold text-slate-800 cursor-pointer"
        >
          <GoogleIcon />
          Sign in with Google (Admin)
        </button>

        <div className="flex items-center gap-2 text-[11px] text-slate-400">
          <div className="flex-1 h-px bg-slate-200" />
          <span>OR ADMIN EMAIL</span>
          <div className="flex-1 h-px bg-slate-200" />
        </div>

        <form onSubmit={handleAdminLogin} className="space-y-3 text-xs">
          <div>
            <label className="font-semibold text-slate-700">Admin Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@gramsetu.ai"
              className="w-full mt-1 px-3 py-2.5 border border-slate-200 rounded-xl outline-none focus:border-[#1B4332]"
            />
          </div>
          <div>
            <label className="font-semibold text-slate-700">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full mt-1 px-3 py-2.5 border border-slate-200 rounded-xl outline-none focus:border-[#1B4332]"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#1B4332] hover:bg-[#143326] text-white font-bold py-2.5 rounded-xl flex items-center justify-center gap-2 cursor-pointer"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            Sign In to Admin Panel
          </button>
        </form>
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
                          {active ? '✓ ' : '+ '}{c.name}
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
