import React, { useState } from 'react';
import {
  User,
  Camera,
  MapPin,
  Plus,
  Trash2,
  CheckCircle2,
  Heart,
  ShoppingCart,
  Store,
  Loader2,
  LogOut,
  Package,
  Layers,
  Pencil,
} from 'lucide-react';
import { uploadProductImage } from '../utils/supabaseClient';
import ProductVisual from './ProductVisual';
import { formatINR } from '../utils/pricing';

export default function ProfilePage({
  currentUser,
  currentProfile,
  products = [],
  orders = [],
  rfqs = [],
  wishlist = [],
  onSaveProfile,
  onToggleWishlist,
  onSelectProduct,
  onQuickAdd,
  onNavigateRoute,
  onSignOut,
}) {
  const [activeTab, setActiveTab] = useState('profile'); // 'profile' | 'wishlist' | 'orders' | 'rfqs' | 'addresses'
  const [editingInfo, setEditingInfo] = useState(false);

  const [fullName, setFullName] = useState(
    currentProfile?.fullName || currentUser?.user_metadata?.full_name || 'User'
  );
  const [phone, setPhone] = useState(currentProfile?.phone || '');
  const [avatarUrl, setAvatarUrl] = useState(currentProfile?.avatarUrl || '');
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const initialAddresses = Array.isArray(currentProfile?.addresses)
    ? currentProfile.addresses
    : currentProfile?.deliveryAddress
    ? [
        {
          id: 'ADDR-1',
          label: 'Primary',
          street: currentProfile.deliveryAddress,
          district: currentProfile.district || '',
          state: currentProfile.state || 'Odisha',
          pincode: currentProfile.pincode || '',
          isDefault: true,
        },
      ]
    : [];

  const [addresses, setAddresses] = useState(initialAddresses);
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [addrLabel, setAddrLabel] = useState('Home');
  const [addrStreet, setAddrStreet] = useState('');
  const [addrDistrict, setAddrDistrict] = useState('');
  const [addrState, setAddrState] = useState('Odisha');
  const [addrPin, setAddrPin] = useState('');

  if (!currentUser) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-3">
        <User className="w-12 h-12 text-[#B7C4BC] mx-auto" />
        <h2 className="font-serif-display text-2xl font-bold text-[#1B4332]">
          Sign In to View Your Profile
        </h2>
        <p className="text-xs text-[#5C6B63]">
          Manage your profile photo, delivery addresses, and loved rural products.
        </p>
      </div>
    );
  }

  const handle = `@${(currentUser.email || 'user').split('@')[0]}`;
  const lovedProducts = products.filter((p) => wishlist.includes(p.id));
  const defaultAddr = addresses.find((a) => a.isDefault) || addresses[0];

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAvatar(true);
    const res = await uploadProductImage(file);
    setUploadingAvatar(false);
    if (res.url) {
      setAvatarUrl(res.url);
      onSaveProfile({
        ...(currentProfile || { id: currentUser.id, email: currentUser.email, role: 'buyer' }),
        fullName,
        phone,
        avatarUrl: res.url,
        addresses,
      });
    }
  };

  const handleSaveBasic = (e) => {
    e.preventDefault();
    setEditingInfo(false);
    onSaveProfile({
      ...(currentProfile || { id: currentUser.id, email: currentUser.email, role: 'buyer' }),
      fullName,
      phone,
      avatarUrl,
      addresses,
      deliveryAddress: defaultAddr
        ? `${defaultAddr.street}, ${defaultAddr.district}, ${defaultAddr.state} - ${defaultAddr.pincode}`
        : currentProfile?.deliveryAddress || '',
    });
  };

  const handleAddAddress = (e) => {
    e.preventDefault();
    const newAddr = {
      id: `ADDR-${Math.floor(100 + Math.random() * 900)}`,
      label: addrLabel || 'Home',
      street: addrStreet,
      district: addrDistrict,
      state: addrState,
      pincode: addrPin,
      isDefault: addresses.length === 0,
    };
    const next = [...addresses, newAddr];
    setAddresses(next);
    setShowAddrForm(false);
    setAddrStreet('');
    setAddrDistrict('');
    setAddrPin('');

    const def = next.find((a) => a.isDefault) || next[0];
    onSaveProfile({
      ...(currentProfile || { id: currentUser.id, email: currentUser.email, role: 'buyer' }),
      fullName,
      phone,
      avatarUrl,
      addresses: next,
      deliveryAddress: def ? `${def.street}, ${def.district}, ${def.state} - ${def.pincode}` : '',
    });
  };

  const handleSetDefault = (id) => {
    const next = addresses.map((a) => ({ ...a, isDefault: a.id === id }));
    setAddresses(next);
    const def = next.find((a) => a.isDefault);
    onSaveProfile({
      ...(currentProfile || { id: currentUser.id, email: currentUser.email, role: 'buyer' }),
      fullName,
      phone,
      avatarUrl,
      addresses: next,
      deliveryAddress: def ? `${def.street}, ${def.district}, ${def.state} - ${def.pincode}` : '',
    });
  };

  const handleDeleteAddress = (id) => {
    const next = addresses.filter((a) => a.id !== id);
    if (next.length > 0 && !next.some((a) => a.isDefault)) next[0].isDefault = true;
    setAddresses(next);
    onSaveProfile({
      ...(currentProfile || { id: currentUser.id, email: currentUser.email, role: 'buyer' }),
      fullName,
      phone,
      avatarUrl,
      addresses: next,
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-2 sm:px-3 py-6 animate-fade-up">
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Left Sidebar Card (matching uploaded reference UI) */}
        <aside className="lg:col-span-3 bg-white border border-slate-200/80 rounded-2xl p-4 space-y-5 shadow-2xs">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-10 h-10 rounded-full overflow-hidden bg-[#1B4332] text-white flex items-center justify-center shrink-0">
                {avatarUrl ? (
                  <img src={avatarUrl} alt={fullName} className="w-full h-full object-cover" />
                ) : (
                  <User className="w-5 h-5" />
                )}
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-slate-900 truncate">{fullName}</div>
                <div className="text-[11px] text-slate-400 truncate">{handle}</div>
              </div>
            </div>
            <button
              onClick={onSignOut}
              className="p-1.5 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-600 cursor-pointer"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-4 text-xs">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 mb-1.5">
                Overview
              </div>
              <div className="space-y-1">
                <button
                  onClick={() => setActiveTab('wishlist')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl font-semibold cursor-pointer ${
                    activeTab === 'wishlist'
                      ? 'bg-[#E8F3EC] text-[#1B4332] font-bold'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Heart className="w-4 h-4" /> Loved Products ({lovedProducts.length})
                </button>
                <button
                  onClick={() => setActiveTab('orders')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl font-semibold cursor-pointer ${
                    activeTab === 'orders'
                      ? 'bg-[#E8F3EC] text-[#1B4332] font-bold'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Package className="w-4 h-4" /> My Orders ({orders.length})
                </button>
                <button
                  onClick={() => setActiveTab('rfqs')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl font-semibold cursor-pointer ${
                    activeTab === 'rfqs'
                      ? 'bg-[#E8F3EC] text-[#1B4332] font-bold'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Layers className="w-4 h-4" /> Bulk RFQs ({rfqs.length})
                </button>
              </div>
            </div>

            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 mb-1.5">
                Account
              </div>
              <div className="space-y-1">
                <button
                  onClick={() => setActiveTab('profile')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl font-semibold cursor-pointer ${
                    activeTab === 'profile'
                      ? 'bg-[#E8F3EC] text-[#1B4332] font-bold'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <User className="w-4 h-4" /> Profile
                </button>
                <button
                  onClick={() => setActiveTab('addresses')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl font-semibold cursor-pointer ${
                    activeTab === 'addresses'
                      ? 'bg-[#E8F3EC] text-[#1B4332] font-bold'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <MapPin className="w-4 h-4" /> Delivery Addresses ({addresses.length})
                </button>
                {currentProfile?.role === 'seller' && (
                  <button
                    onClick={() => onNavigateRoute('/seller')}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl font-bold text-[#1B4332] bg-[#FEF3C7]/70 hover:bg-[#FEF3C7] cursor-pointer"
                  >
                    <Store className="w-4 h-4 text-[#D97706]" /> Seller Dashboard
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5">
            <div className="text-[11px] font-bold text-slate-700">
              Orders Placed: {orders.length}
            </div>
            <div className="text-[11px] font-semibold text-[#D97706]">
              Loved Items: {lovedProducts.length}
            </div>
            <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
              <div className="h-full bg-[#D97706] rounded-full w-2/3" />
            </div>
          </div>
        </aside>

        {/* Right Main Content */}
        <div className="lg:col-span-9 space-y-5">
          {/* Top Cover Banner + Overlapping Avatar Card */}
          <div className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-2xs">
            <div className="h-32 sm:h-36 bg-gradient-to-r from-[#143326] via-[#1B4332] to-[#2D6A4F] relative">
              <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#FBBF24_1px,transparent_1px)] [background-size:18px_18px]" />
            </div>

            <div className="px-6 pb-5 pt-0 flex flex-wrap items-end justify-between gap-4">
              <div className="flex items-end gap-4 -mt-10 relative z-10">
                <div className="relative w-24 h-24 rounded-full overflow-hidden border-4 border-white bg-[#1B4332] text-white flex items-center justify-center shadow-md">
                  {avatarUrl ? (
                    <img src={avatarUrl} alt={fullName} className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-10 h-10" />
                  )}
                  <label className="absolute bottom-0.5 right-0.5 w-7 h-7 rounded-full bg-white text-[#1B4332] border border-slate-200 flex items-center justify-center cursor-pointer shadow-sm">
                    {uploadingAvatar ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Camera className="w-3.5 h-3.5" />
                    )}
                    <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
                  </label>
                </div>

                <div className="pb-1">
                  <h2 className="text-lg font-extrabold text-slate-900">{fullName}</h2>
                  <div className="text-[11px] text-slate-500 flex flex-wrap items-center gap-2">
                    <span>{handle}</span>
                    <span>·</span>
                    <span className="flex items-center gap-0.5">
                      <MapPin className="w-3 h-3 text-[#D97706]" /> India
                    </span>
                    <span>·</span>
                    <span>Orders: {orders.length}</span>
                    <span>·</span>
                    <span>Loved: {lovedProducts.length}</span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => {
                  setActiveTab('profile');
                  setEditingInfo((v) => !v);
                }}
                className="px-4 py-2 rounded-xl border border-slate-200 hover:border-[#1B4332] text-xs font-bold text-slate-700 flex items-center gap-1.5 cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
                {editingInfo ? 'Cancel Edit' : 'Edit Profile'}
              </button>
            </div>
          </div>

          {/* Profile Tab: 2-Column Personal Informations + Activity Overview */}
          {activeTab === 'profile' && (
            <div className="grid md:grid-cols-12 gap-5">
              {/* Personal Informations Card */}
              <div className="md:col-span-5 bg-white border border-slate-200/80 rounded-2xl p-5 shadow-2xs space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900">Personal Informations</h3>
                  <button
                    onClick={() => setEditingInfo((v) => !v)}
                    className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                </div>

                {editingInfo ? (
                  <form onSubmit={handleSaveBasic} className="space-y-3 text-xs">
                    <div>
                      <label className="text-slate-500 font-medium">Full Name</label>
                      <input
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-[#1B4332]"
                      />
                    </div>
                    <div>
                      <label className="text-slate-500 font-medium">Phone</label>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-[#1B4332]"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full bg-[#1B4332] text-white font-bold py-2 rounded-xl cursor-pointer"
                    >
                      Save Details
                    </button>
                  </form>
                ) : (
                  <div className="space-y-3 text-xs">
                    <div>
                      <div className="text-slate-400 text-[11px]">Email:</div>
                      <div className="font-semibold text-slate-800">{currentUser.email}</div>
                    </div>
                    <div>
                      <div className="text-slate-400 text-[11px]">Full Name:</div>
                      <div className="font-semibold text-slate-800">{fullName}</div>
                    </div>
                    <div>
                      <div className="text-slate-400 text-[11px]">Phone:</div>
                      <div className="font-semibold text-slate-800">
                        {phone || 'Not added yet'}
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-400 text-[11px]">Location / Default Address:</div>
                      <button
                        onClick={() => setActiveTab('addresses')}
                        className="font-semibold text-[#1B4332] hover:underline text-left cursor-pointer"
                      >
                        {defaultAddr
                          ? `${defaultAddr.street}, ${defaultAddr.district}`
                          : 'Add delivery address'}
                      </button>
                    </div>
                    <div>
                      <div className="text-slate-400 text-[11px]">Account Role:</div>
                      <div className="font-bold uppercase text-[#1B4332]">
                        {currentProfile?.role || 'buyer'}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Activity Overview Card */}
              <div className="md:col-span-7 bg-white border border-slate-200/80 rounded-2xl p-5 shadow-2xs space-y-4">
                <h3 className="text-sm font-bold text-slate-900">Activity Overview</h3>

                <div className="grid grid-cols-3 gap-3">
                  {[
                    { icon: Package, label: 'Total Orders', val: orders.length },
                    { icon: Heart, label: 'Loved Items', val: lovedProducts.length },
                    { icon: MapPin, label: 'Addresses', val: addresses.length },
                  ].map((st) => {
                    const Icon = st.icon;
                    return (
                      <div key={st.label} className="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                          <Icon className="w-3.5 h-3.5 text-[#1B4332]" />
                          {st.label}
                        </div>
                        <div className="text-lg font-extrabold text-slate-900 mt-1">{st.val}</div>
                      </div>
                    );
                  })}
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-bold text-slate-800">Recent Activity</div>
                  {orders.length === 0 && lovedProducts.length === 0 ? (
                    <p className="text-xs text-slate-400">No recent orders or loved products yet.</p>
                  ) : (
                    <div className="space-y-2">
                      {orders.slice(0, 3).map((o) => (
                        <div key={o.id} className="flex justify-between text-xs py-1.5 border-b border-slate-100">
                          <span className="text-slate-700 truncate">
                            Ordered <strong>{o.items?.[0]?.title || o.id}</strong>
                          </span>
                          <span className="text-slate-400 shrink-0">{o.createdAt}</span>
                        </div>
                      ))}
                      {lovedProducts.slice(0, 2).map((p) => (
                        <div key={p.id} className="flex justify-between text-xs py-1.5 border-b border-slate-100">
                          <span className="text-slate-700 truncate">
                            Loved <strong>{p.title}</strong>
                          </span>
                          <span className="text-[#D97706] font-semibold shrink-0">Wishlist</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Addresses Tab */}
          {activeTab === 'addresses' && (
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 space-y-4 shadow-2xs">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Saved Delivery Addresses ({addresses.length})
                  </h3>
                  <p className="text-xs text-slate-500">
                    Add multiple addresses for checkout (not asked publicly during sign-up)
                  </p>
                </div>
                <button
                  onClick={() => setShowAddrForm((v) => !v)}
                  className="bg-[#1B4332] text-white text-xs font-bold px-4 py-2 rounded-xl flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Add New Address
                </button>
              </div>

              {showAddrForm && (
                <form onSubmit={handleAddAddress} className="p-4 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Address Label</label>
                    <input
                      required
                      value={addrLabel}
                      onChange={(e) => setAddrLabel(e.target.value)}
                      placeholder="Home / Shop / Warehouse"
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">City / District</label>
                    <input
                      required
                      value={addrDistrict}
                      onChange={(e) => setAddrDistrict(e.target.value)}
                      placeholder="City or District"
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="font-semibold text-slate-700 block mb-1">House / Street / Landmark</label>
                    <input
                      required
                      value={addrStreet}
                      onChange={(e) => setAddrStreet(e.target.value)}
                      placeholder="House no., street, landmark..."
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">State</label>
                    <select
                      value={addrState}
                      onChange={(e) => setAddrState(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl"
                    >
                      {['Odisha', 'Bihar', 'West Bengal', 'Rajasthan', 'Gujarat', 'Assam'].map((st) => (
                        <option key={st}>{st}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">PIN Code</label>
                    <input
                      required
                      value={addrPin}
                      onChange={(e) => setAddrPin(e.target.value)}
                      placeholder="753012"
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl"
                    />
                  </div>
                  <button
                    type="submit"
                    className="sm:col-span-2 bg-[#D97706] hover:bg-[#B45309] text-white font-bold py-2.5 rounded-xl cursor-pointer"
                  >
                    Save Delivery Address
                  </button>
                </form>
              )}

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className={`p-4 rounded-xl border text-xs space-y-2 ${
                      addr.isDefault ? 'bg-[#EFFAF3] border-[#1B4332]' : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-[#1B4332]">{addr.label}</span>
                      {addr.isDefault ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-[#1B4332] text-white px-2 py-0.5 rounded-full">
                          <CheckCircle2 className="w-3 h-3" /> Default
                        </span>
                      ) : (
                        <button
                          onClick={() => handleSetDefault(addr.id)}
                          className="text-[11px] font-semibold text-[#1B4332] hover:underline cursor-pointer"
                        >
                          Set Default
                        </button>
                      )}
                    </div>
                    <div className="text-slate-600">
                      {addr.street}
                      <br />
                      {addr.district}, {addr.state} - {addr.pincode}
                    </div>
                    <button
                      onClick={() => handleDeleteAddress(addr.id)}
                      className="text-red-600 hover:underline flex items-center gap-1 text-[11px] font-semibold cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" /> Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Orders Tab (stays inside Profile page) */}
          {activeTab === 'orders' && (
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 space-y-4 shadow-2xs">
              <h3 className="text-base font-bold text-slate-900">My Orders ({orders.length})</h3>
              {orders.length === 0 ? (
                <p className="text-xs text-slate-500">No orders placed yet.</p>
              ) : (
                <div className="space-y-3">
                  {orders.map((o) => (
                    <div key={o.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap justify-between items-center gap-2 text-xs">
                      <div>
                        <div className="font-bold text-slate-900">{o.id} · {o.sellerName}</div>
                        <div className="text-slate-500">
                          {o.items?.map((i) => `${i.title} × ${i.qty}`).join(', ')} · {o.createdAt}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-extrabold text-[#1B4332]">{formatINR(o.total)}</div>
                        <span className="text-[10px] font-bold bg-[#E8F3EC] text-[#1B4332] px-2 py-0.5 rounded-full">
                          {o.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Bulk RFQs Tab (stays inside Profile page) */}
          {activeTab === 'rfqs' && (
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 space-y-4 shadow-2xs">
              <h3 className="text-base font-bold text-slate-900">My Bulk RFQs ({rfqs.length})</h3>
              {rfqs.length === 0 ? (
                <p className="text-xs text-slate-500">No bulk RFQs created yet.</p>
              ) : (
                <div className="space-y-3">
                  {rfqs.map((r) => (
                    <div key={r.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap justify-between items-center gap-2 text-xs">
                      <div>
                        <div className="font-bold text-slate-900">{r.id} · {r.title}</div>
                        <div className="text-slate-500">
                          Qty: {r.quantity} {r.unit}s · Target: {formatINR(r.targetPrice)}/{r.unit} · {r.deliveryLocation}
                        </div>
                      </div>
                      <span className="text-[10px] font-bold bg-[#FEF3C7] text-[#92400E] px-2.5 py-1 rounded-full">
                        {r.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Wishlist / Loved Products Tab */}
          {activeTab === 'wishlist' && (
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 space-y-4 shadow-2xs">
              <h3 className="text-base font-bold text-slate-900">
                Loved Products ({lovedProducts.length})
              </h3>
              {lovedProducts.length === 0 ? (
                <p className="text-xs text-slate-500">
                  No loved products yet. Tap the heart icon on any product to save it here.
                </p>
              ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {lovedProducts.map((p) => (
                    <div key={p.id} className="bg-slate-50 border border-slate-200 rounded-xl overflow-hidden flex flex-col card-hover">
                      <div onClick={() => onSelectProduct(p)} className="h-36 cursor-pointer overflow-hidden bg-white">
                        <ProductVisual type={p.visualType} imageUrl={p.imageUrl} alt={p.title} />
                      </div>
                      <div className="p-3.5 space-y-2 text-xs">
                        <div className="font-bold text-slate-900 truncate">{p.title}</div>
                        <div className="font-extrabold text-[#1B4332]">{formatINR(p.retailPrice)}</div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => onQuickAdd(p, 1)}
                            className="flex-1 bg-[#1B4332] text-white font-bold py-1.5 rounded-lg flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <ShoppingCart className="w-3.5 h-3.5" /> Add
                          </button>
                          <button
                            onClick={() => onToggleWishlist(p.id)}
                            className="p-1.5 rounded-lg border border-red-200 bg-white text-red-600 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
