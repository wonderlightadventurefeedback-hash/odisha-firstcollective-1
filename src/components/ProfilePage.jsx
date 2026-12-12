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
} from 'lucide-react';
import { uploadProductImage } from '../utils/supabaseClient';
import ProductVisual from './ProductVisual';
import { formatINR } from '../utils/pricing';

export default function ProfilePage({
  currentUser,
  currentProfile,
  products,
  wishlist,
  onSaveProfile,
  onToggleWishlist,
  onSelectProduct,
  onQuickAdd,
  onNavigateRoute,
}) {
  const [fullName, setFullName] = useState(
    currentProfile?.fullName || currentUser?.user_metadata?.full_name || ''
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

  const lovedProducts = products.filter((p) => wishlist.includes(p.id));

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
    const defaultAddr = addresses.find((a) => a.isDefault) || addresses[0];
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

    const defaultAddr = next.find((a) => a.isDefault) || next[0];
    onSaveProfile({
      ...(currentProfile || { id: currentUser.id, email: currentUser.email, role: 'buyer' }),
      fullName,
      phone,
      avatarUrl,
      addresses: next,
      deliveryAddress: defaultAddr
        ? `${defaultAddr.street}, ${defaultAddr.district}, ${defaultAddr.state} - ${defaultAddr.pincode}`
        : '',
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
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8 animate-fade-up">
      {/* Top Profile Card */}
      <div className="bg-white border border-[#EAE5DA] rounded-3xl p-6 shadow-2xs grid md:grid-cols-12 gap-6 items-center">
        <div className="md:col-span-4 flex flex-col items-center text-center space-y-3">
          <div className="relative w-28 h-28 rounded-full overflow-hidden border-4 border-[#E8F3EC] bg-[#FAF9F5] flex items-center justify-center shadow-sm">
            {avatarUrl ? (
              <img src={avatarUrl} alt={fullName} className="w-full h-full object-cover" />
            ) : (
              <User className="w-12 h-12 text-[#1B4332]" />
            )}
            <label className="absolute bottom-1 right-1 w-8 h-8 rounded-full bg-[#1B4332] hover:bg-[#143326] text-white flex items-center justify-center cursor-pointer shadow-md">
              {uploadingAvatar ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Camera className="w-4 h-4" />
              )}
              <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
            </label>
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#E8F3EC] text-[#1B4332]">
              {currentProfile?.role || 'buyer'} Account
            </span>
            <div className="text-xs text-[#5C6B63] mt-1">{currentUser.email}</div>
          </div>
          {currentProfile?.role === 'seller' && (
            <button
              onClick={() => onNavigateRoute('/seller')}
              className="bg-[#D97706] hover:bg-[#B45309] text-white text-xs font-bold px-4 py-2 rounded-full flex items-center gap-1.5 cursor-pointer"
            >
              <Store className="w-3.5 h-3.5" /> Open Seller Dashboard
            </button>
          )}
        </div>

        <form onSubmit={handleSaveBasic} className="md:col-span-8 space-y-3.5 text-xs">
          <h2 className="font-serif-display text-xl font-bold text-[#1B4332]">
            Personal Information
          </h2>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="font-semibold text-[#43524B]">Full Name</label>
              <input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full mt-1 px-3 py-2.5 bg-[#FAF9F5] border border-[#D8D3C8] rounded-xl outline-none focus:border-[#1B4332]"
              />
            </div>
            <div>
              <label className="font-semibold text-[#43524B]">Phone Number</label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full mt-1 px-3 py-2.5 bg-[#FAF9F5] border border-[#D8D3C8] rounded-xl outline-none focus:border-[#1B4332]"
              />
            </div>
          </div>
          {currentProfile?.role === 'seller' && currentProfile?.shopName && (
            <div className="p-3 rounded-xl bg-[#E8F3EC]/60 border border-[#CBE2D3] text-[11px] text-[#1B4332]">
              <strong>Shop / Group:</strong> {currentProfile.shopName} ({currentProfile.entityType || 'Seller'})
            </div>
          )}
          <button
            type="submit"
            className="bg-[#1B4332] hover:bg-[#143326] text-white font-bold px-5 py-2.5 rounded-xl cursor-pointer"
          >
            Save Profile Changes
          </button>
        </form>
      </div>

      {/* Multiple Delivery Addresses Section */}
      <div className="bg-white border border-[#EAE5DA] rounded-3xl p-6 space-y-4 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-serif-display text-xl font-bold text-[#1B4332] flex items-center gap-2">
              <MapPin className="w-5 h-5 text-[#D97706]" />
              Saved Delivery Addresses ({addresses.length})
            </h3>
            <p className="text-xs text-[#5C6B63]">
              Add multiple addresses (Home, Shop, Warehouse) for quick checkout
            </p>
          </div>
          <button
            onClick={() => setShowAddrForm((v) => !v)}
            className="bg-[#1B4332] hover:bg-[#143326] text-white text-xs font-bold px-4 py-2 rounded-xl flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add New Address
          </button>
        </div>

        {showAddrForm && (
          <form onSubmit={handleAddAddress} className="p-4 rounded-2xl bg-[#FAF9F5] border border-[#E5E0D5] grid sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
            <input
              required
              value={addrLabel}
              onChange={(e) => setAddrLabel(e.target.value)}
              placeholder="Label (Home / Shop)"
              className="px-3 py-2 bg-white border border-[#D8D3C8] rounded-xl"
            />
            <input
              required
              value={addrStreet}
              onChange={(e) => setAddrStreet(e.target.value)}
              placeholder="House / Street / Landmark"
              className="sm:col-span-2 px-3 py-2 bg-white border border-[#D8D3C8] rounded-xl"
            />
            <input
              required
              value={addrDistrict}
              onChange={(e) => setAddrDistrict(e.target.value)}
              placeholder="City / District"
              className="px-3 py-2 bg-white border border-[#D8D3C8] rounded-xl"
            />
            <div className="flex gap-2">
              <input
                required
                value={addrPin}
                onChange={(e) => setAddrPin(e.target.value)}
                placeholder="PIN"
                className="w-24 px-2.5 py-2 bg-white border border-[#D8D3C8] rounded-xl"
              />
              <select
                value={addrState}
                onChange={(e) => setAddrState(e.target.value)}
                className="flex-1 px-2 py-2 bg-white border border-[#D8D3C8] rounded-xl"
              >
                {['Odisha', 'Bihar', 'West Bengal', 'Rajasthan', 'Gujarat', 'Assam'].map((st) => (
                  <option key={st}>{st}</option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              className="sm:col-span-2 lg:col-span-5 bg-[#D97706] text-white font-bold py-2 rounded-xl cursor-pointer"
            >
              Save Delivery Address
            </button>
          </form>
        )}

        {addresses.length === 0 ? (
          <p className="text-xs text-[#5C6B63] bg-[#FAF9F5] p-4 rounded-xl border border-[#EAE5DA]">
            No saved addresses yet. Click <strong>+ Add New Address</strong> above.
          </p>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {addresses.map((addr) => (
              <div
                key={addr.id}
                className={`p-4 rounded-2xl border text-xs space-y-2 ${
                  addr.isDefault
                    ? 'bg-[#EFFAF3] border-[#1B4332]'
                    : 'bg-[#FAF9F5] border-[#E5E0D5]'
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
                <div className="text-[#43524B]">
                  {addr.street}
                  <br />
                  {addr.district}, {addr.state} - {addr.pincode}
                </div>
                <button
                  onClick={() => handleDeleteAddress(addr.id)}
                  className="text-red-600 hover:underline flex items-center gap-1 text-[11px] font-semibold cursor-pointer pt-1"
                >
                  <Trash2 className="w-3 h-3" /> Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Loved / Wishlist Products Section */}
      <div className="bg-white border border-[#EAE5DA] rounded-3xl p-6 space-y-4 shadow-2xs">
        <div>
          <h3 className="font-serif-display text-xl font-bold text-[#1B4332] flex items-center gap-2">
            <Heart className="w-5 h-5 fill-[#D97706] text-[#D97706]" />
            Loved Products ({lovedProducts.length})
          </h3>
          <p className="text-xs text-[#5C6B63]">
            Products you hearted on the marketplace
          </p>
        </div>

        {lovedProducts.length === 0 ? (
          <p className="text-xs text-[#5C6B63] bg-[#FAF9F5] p-4 rounded-xl border border-[#EAE5DA]">
            You haven&apos;t loved any products yet. Tap the heart icon on any product card to save it here.
          </p>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {lovedProducts.map((p) => (
              <div key={p.id} className="bg-[#FAF9F5] border border-[#EAE5DA] rounded-2xl overflow-hidden flex flex-col card-hover">
                <div
                  onClick={() => onSelectProduct(p)}
                  className="h-36 cursor-pointer overflow-hidden bg-white"
                >
                  <ProductVisual type={p.visualType} imageUrl={p.imageUrl} alt={p.title} />
                </div>
                <div className="p-3.5 space-y-2 flex-1 flex flex-col justify-between text-xs">
                  <div>
                    <div className="font-bold text-[#1A2421] line-clamp-1">{p.title}</div>
                    <div className="font-extrabold text-[#1B4332] mt-0.5">
                      {formatINR(p.retailPrice)}{' '}
                      <span className="text-[10px] font-normal text-[#5C6B63]">
                        (Bulk {formatINR(p.wholesalePrice)})
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <button
                      onClick={() => onQuickAdd(p, 1)}
                      className="flex-1 bg-[#1B4332] text-white font-bold py-1.5 rounded-lg flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <ShoppingCart className="w-3.5 h-3.5" /> Add
                    </button>
                    <button
                      onClick={() => onToggleWishlist(p.id)}
                      className="p-1.5 rounded-lg border border-red-200 bg-white text-red-600 cursor-pointer"
                      title="Remove from Loved"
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
    </div>
  );
}
