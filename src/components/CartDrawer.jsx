import React, { useState, useEffect } from 'react';
import { X, Trash2, ShoppingBag, Store, CheckCircle2, CreditCard } from 'lucide-react';
import ProductVisual from './ProductVisual';
import { formatINR, getPricingSummary } from '../utils/pricing';

export default function CartDrawer({
  isOpen,
  onClose,
  cart,
  products,
  sellers,
  currentProfile,
  currentUser,
  onUpdateQty,
  onRemoveItem,
  onCheckout,
}) {
  const [buyerName, setBuyerName] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [address, setAddress] = useState('');
  const [cityStatePin, setCityStatePin] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Mock UPI (Instant)');
  const [step, setStep] = useState('cart'); // 'cart' | 'checkout'

  useEffect(() => {
    if (isOpen) {
      setBuyerName((prev) => prev || currentProfile?.fullName || currentUser?.email?.split('@')[0] || '');
      setBuyerPhone((prev) => prev || currentProfile?.phone || '');
      const savedList = Array.isArray(currentProfile?.addresses) ? currentProfile.addresses : [];
      const def = savedList.find((a) => a.isDefault) || savedList[0];
      if (def) {
        setAddress((prev) => prev || def.street || '');
        setCityStatePin((prev) => prev || `${def.district}, ${def.state} - ${def.pincode}`);
      }
    }
  }, [isOpen, currentProfile, currentUser]);

  if (!isOpen) return null;

  const enrichedItems = cart
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      if (!product) return null;
      const seller = sellers.find((s) => s.id === product.sellerId);
      const summary = getPricingSummary(product, item.qty);
      return { ...item, product, seller, summary };
    })
    .filter(Boolean);

  // Group by seller to show multi-seller order splitting!
  const groupedBySeller = enrichedItems.reduce((acc, item) => {
    const sid = item.product.sellerId;
    if (!acc[sid]) {
      acc[sid] = {
        seller: item.seller,
        items: [],
        subtotal: 0,
      };
    }
    acc[sid].items.push(item);
    acc[sid].subtotal += item.summary.totalPrice;
    return acc;
  }, {});

  const sellerGroups = Object.values(groupedBySeller);
  const grandTotal = enrichedItems.reduce((sum, i) => sum + i.summary.totalPrice, 0);
  const totalSavings = enrichedItems.reduce((sum, i) => sum + i.summary.savings, 0);

  const handlePlaceOrder = (e) => {
    e.preventDefault();
    const fullDelivery = cityStatePin ? `${address}, ${cityStatePin}` : address;
    onCheckout({ buyerName, buyerPhone, address: fullDelivery, paymentMethod, sellerGroups });
    setStep('cart');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex justify-end">
      <div className="bg-[#FAF9F5] w-full max-w-md h-full flex flex-col shadow-2xl border-l border-[#DCD6C8]">
        {/* Header */}
        <div className="px-5 py-4 bg-white border-b border-[#E5E0D5] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-[#1B4332]" />
            <h3 className="font-serif-display text-lg font-bold text-[#1B4332]">
              {step === 'cart' ? 'Your RuralSetu Cart' : 'Multi-Seller Checkout'}
            </h3>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-[#EFECE4] cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {enrichedItems.length === 0 ? (
            <div className="text-center py-16 space-y-2">
              <ShoppingBag className="w-12 h-12 text-[#B7C4BC] mx-auto" />
              <div className="font-bold text-[#1B4332]">Your cart is empty</div>
              <p className="text-xs text-[#5C6B63]">
                Add 1 piece for retail or 20+ pieces for automatic wholesale pricing.
              </p>
            </div>
          ) : step === 'cart' ? (
            <>
              {sellerGroups.length > 1 && (
                <div className="bg-[#E8F3EC] border border-[#B7DEC6] rounded-xl p-3 text-xs text-[#1B4332]">
                  <strong>Multi-Seller Cart:</strong> Items from {sellerGroups.length} rural sellers will automatically split into {sellerGroups.length} seller-specific orders & shipments.
                </div>
              )}

              {sellerGroups.map((group) => (
                <div
                  key={group.seller?.id || 'unknown'}
                  className="bg-white border border-[#E5E0D5] rounded-xl p-3.5 space-y-3"
                >
                  <div className="flex items-center justify-between border-b border-[#F0ECE1] pb-2">
                    <span className="text-xs font-bold text-[#1B4332] flex items-center gap-1.5">
                      <Store className="w-3.5 h-3.5 text-[#D97706]" />
                      {group.seller?.shopName || 'Rural Seller'}
                    </span>
                    <span className="text-[11px] font-semibold text-[#5C6B63]">
                      {group.seller?.state}
                    </span>
                  </div>

                  {group.items.map(({ product, summary }) => (
                    <div key={product.id} className="flex gap-3 items-start">
                      <div className="w-16 h-16 rounded-lg overflow-hidden shrink-0 border border-[#EAE5DA]">
                        <ProductVisual type={product.visualType} imageUrl={product.imageUrl} alt={product.title} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-bold text-[#1A2421] truncate">{product.title}</div>
                        <div className="text-[11px] text-[#5C6B63] mt-0.5">
                          {formatINR(summary.unitPrice)} / {product.unit} ·{' '}
                          <span className={summary.isWholesale ? 'text-[#166534] font-bold' : ''}>
                            {summary.activeTier.label}
                          </span>
                        </div>
                        <div className="flex items-center justify-between mt-2">
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => onUpdateQty(product.id, summary.qty - 1)}
                              className="w-6 h-6 rounded border border-[#D8D3C8] text-xs font-bold cursor-pointer"
                            >
                              -
                            </button>
                            <input
                              type="number"
                              min={1}
                              value={summary.qty}
                              onChange={(e) => onUpdateQty(product.id, Number(e.target.value) || 1)}
                              className="w-12 text-center border border-[#D8D3C8] rounded py-0.5 text-xs font-bold"
                            />
                            <button
                              onClick={() => onUpdateQty(product.id, summary.qty + 1)}
                              className="w-6 h-6 rounded border border-[#D8D3C8] text-xs font-bold cursor-pointer"
                            >
                              +
                            </button>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-extrabold text-[#1B4332]">
                              {formatINR(summary.totalPrice)}
                            </span>
                            <button
                              onClick={() => onRemoveItem(product.id)}
                              className="text-[#991B1B] hover:bg-red-50 p-1 rounded cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </>
          ) : (
            <form id="checkout-form" onSubmit={handlePlaceOrder} className="space-y-4">
              {Array.isArray(currentProfile?.addresses) && currentProfile.addresses.length > 0 && (
                <div className="bg-white border border-[#E5E0D5] rounded-xl p-3 space-y-2">
                  <div className="text-[11px] font-bold text-[#1B4332]">
                    Quick Select Saved Address
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {currentProfile.addresses.map((a) => (
                      <button
                        type="button"
                        key={a.id}
                        onClick={() => {
                          setAddress(a.street);
                          setCityStatePin(`${a.district}, ${a.state} - ${a.pincode}`);
                        }}
                        className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#E8F3EC] text-[#1B4332] hover:bg-[#1B4332] hover:text-white cursor-pointer transition-colors"
                      >
                        {a.label} ({a.district})
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="bg-white border border-[#E5E0D5] rounded-xl p-4 space-y-3">
                <div className="text-xs font-bold text-[#1B4332]">Delivery & Buyer Details</div>
                <div>
                  <label className="text-[11px] font-semibold text-[#5C6B63]">Buyer / Business Name</label>
                  <input
                    required
                    value={buyerName}
                    onChange={(e) => setBuyerName(e.target.value)}
                    placeholder="Enter full name"
                    className="w-full mt-1 px-3 py-2 text-xs border border-[#D8D3C8] rounded-lg outline-none focus:border-[#1B4332]"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-[#5C6B63]">Phone Number</label>
                  <input
                    type="tel"
                    required
                    value={buyerPhone}
                    onChange={(e) => setBuyerPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full mt-1 px-3 py-2 text-xs border border-[#D8D3C8] rounded-lg outline-none focus:border-[#1B4332]"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-[#5C6B63]">Delivery Street / House Address</label>
                  <textarea
                    required
                    rows={2}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="House no., street, landmark..."
                    className="w-full mt-1 px-3 py-2 text-xs border border-[#D8D3C8] rounded-lg outline-none focus:border-[#1B4332]"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-[#5C6B63]">City, State & Pincode</label>
                  <input
                    required
                    value={cityStatePin}
                    onChange={(e) => setCityStatePin(e.target.value)}
                    placeholder="e.g., Cuttack, Odisha - 753012"
                    className="w-full mt-1 px-3 py-2 text-xs border border-[#D8D3C8] rounded-lg outline-none focus:border-[#1B4332]"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-[#5C6B63]">Payment Method</label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-full mt-1 px-3 py-2 text-xs border border-[#D8D3C8] rounded-lg outline-none bg-white"
                  >
                    <option>Mock UPI (Instant)</option>
                    <option>B2B NetBanking / NEFT</option>
                    <option>Cash on Delivery</option>
                  </select>
                </div>
              </div>

              <div className="bg-[#E8F3EC] border border-[#B7DEC6] rounded-xl p-4 space-y-2 text-xs">
                <div className="font-bold text-[#1B4332] flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  Orders to be created ({sellerGroups.length})
                </div>
                {sellerGroups.map((g) => (
                  <div key={g.seller?.id} className="flex justify-between text-[11px] text-[#3B4A43]">
                    <span>{g.seller?.shopName}</span>
                    <span className="font-bold">{formatINR(g.subtotal)}</span>
                  </div>
                ))}
              </div>
            </form>
          )}
        </div>

        {/* Footer */}
        {enrichedItems.length > 0 && (
          <div className="p-5 bg-white border-t border-[#E5E0D5] space-y-3">
            {totalSavings > 0 && (
              <div className="flex justify-between text-xs font-bold text-[#166534] bg-[#ECFDF5] px-3 py-1.5 rounded-lg">
                <span>Wholesale Tier Savings</span>
                <span>-{formatINR(totalSavings)}</span>
              </div>
            )}
            <div className="flex justify-between items-baseline">
              <span className="text-sm font-bold text-[#1A2421]">Grand Total</span>
              <span className="text-xl font-extrabold text-[#1B4332]">{formatINR(grandTotal)}</span>
            </div>

            {step === 'cart' ? (
              <button
                onClick={() => setStep('checkout')}
                className="w-full bg-[#1B4332] hover:bg-[#143326] text-white font-bold text-sm py-3 rounded-xl cursor-pointer transition-colors"
              >
                Proceed to Checkout →
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setStep('cart')}
                  className="px-4 py-3 border border-[#D8D3C8] rounded-xl text-xs font-bold cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="submit"
                  form="checkout-form"
                  className="flex-1 bg-[#D97706] hover:bg-[#B45309] text-white font-bold text-sm py-3 rounded-xl flex items-center justify-center gap-2 cursor-pointer"
                >
                  <CreditCard className="w-4 h-4" />
                  Confirm & Pay {formatINR(grandTotal)}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
