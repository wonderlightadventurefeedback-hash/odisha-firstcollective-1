import React, { useState } from 'react';
import {
  X,
  MapPin,
  Star,
  Sparkles,
  ShoppingCart,
  MessageSquare,
  CheckCircle2,
  TrendingDown,
  Package,
} from 'lucide-react';
import ProductVisual from './ProductVisual';
import { formatINR, getPricingSummary } from '../utils/pricing';
import { allocatePooledQuantity } from '../utils/pooledEngine';

export default function ProductDetailModal({
  product,
  seller,
  pooledGroup = null,
  onClose,
  onAddToCart,
  onOpenEnquiry,
}) {
  const [qty, setQty] = useState(1);

  if (!product) return null;

  const isPooled = pooledGroup?.isPooled;
  const maxAvailable = isPooled ? pooledGroup.combinedAvailable : product.stock;
  const summary = getPricingSummary(product, qty);
  const pooledAlloc = isPooled ? allocatePooledQuantity(pooledGroup.listings, qty) : null;
  const displayTotal = isPooled ? pooledAlloc.totalPrice : summary.totalPrice;
  const presets = [1, 5, 10, 20, 50];

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[#FAF9F5] border border-[#DCD6C8] rounded-2xl max-w-4xl w-full overflow-hidden shadow-2xl my-auto">
        <div className="flex items-center justify-between px-6 py-4 bg-white border-b border-[#E5E0D5]">
          <div className="flex items-center gap-2">
            <span className="bg-[#E8F3EC] text-[#1B4332] text-[11px] font-bold px-2.5 py-1 rounded-full">
              {product.id}
            </span>
            <span className="text-xs text-[#5C6B63]">
              {summary.isWholesale ? 'B2B Wholesale Tier Active' : 'B2C Retail Tier Active'}
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-[#EFECE4] text-[#43524B] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid md:grid-cols-12 gap-6 p-6 max-h-[82vh] overflow-y-auto">
          {/* Left: Visual + Artisan Story */}
          <div className="md:col-span-5 space-y-4">
            <div className="h-64 rounded-2xl overflow-hidden border border-[#E5E0D5]">
              <ProductVisual type={product.visualType} imageUrl={product.imageUrl} alt={product.title} />
            </div>

            {seller && (
              <div className="bg-white border border-[#E5E0D5] rounded-xl p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#B45309]">
                    Direct Artisan Connection
                  </span>
                  <span className="text-[11px] font-semibold text-[#1B4332] flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Verified
                  </span>
                </div>
                <div className="font-bold text-sm text-[#1A2421]">{seller.shopName}</div>
                <div className="text-xs text-[#52635B] flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#D97706]" />
                  {seller.name} · {seller.village}, {seller.district}, {seller.state}
                </div>
                <p className="text-xs text-[#43524B] leading-relaxed pt-1">{seller.story}</p>
                <div className="bg-[#FAF9F5] rounded-lg p-2.5 text-[11px] text-[#52635B] border border-[#EAE5DA]">
                  <strong className="text-[#1B4332]">Craft Process:</strong> {seller.process}
                </div>
              </div>
            )}
          </div>

          {/* Right: Live Dual Pricing Calculator */}
          <div className="md:col-span-7 space-y-4">
            <div>
              <div className="flex items-center gap-2 text-xs text-[#5C6B63]">
                <span className="flex items-center gap-1 font-bold text-[#1A2421]">
                  <Star className="w-3.5 h-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                  {product.rating}
                </span>
                <span>({product.reviewsCount} reviews)</span>
                <span>·</span>
                <span className="flex items-center gap-1 text-[#1B4332] font-semibold">
                  <Package className="w-3.5 h-3.5" /> {maxAvailable} {product.unit}s {isPooled ? `combined (${pooledGroup.sellerCount} sellers)` : 'in stock'}
                </span>
              </div>
              <h2 className="font-serif-display text-2xl font-bold text-[#1B4332] mt-1">
                {product.title}
              </h2>
              <p className="text-xs text-[#43524B] mt-1.5 leading-relaxed">{product.description}</p>
            </div>

            {/* Pricing Tiers Table */}
            <div className="bg-white border border-[#E5E0D5] rounded-xl p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#1A2421] flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-[#D97706]" />
                  Automatic Quantity Pricing Tiers
                </span>
                <span className="text-[11px] text-[#5C6B63]">Auto-applied by quantity</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {summary.tiers.map((tier) => {
                  const isActive = summary.activeTier.minQty === tier.minQty;
                  const rangeLabel = tier.maxQty
                    ? `${tier.minQty}–${tier.maxQty} ${product.unit}s`
                    : `${tier.minQty}+ ${product.unit}s`;
                  return (
                    <button
                      key={tier.minQty}
                      onClick={() => setQty(tier.minQty)}
                      className={`text-left p-2.5 rounded-lg border transition-all cursor-pointer ${
                        isActive
                          ? 'bg-[#1B4332] text-white border-[#1B4332] shadow-xs'
                          : 'bg-[#FAF9F5] border-[#E5E0D5] hover:border-[#2D6A4F]'
                      }`}
                    >
                      <div className={`text-[10px] font-semibold ${isActive ? 'text-[#FDE68A]' : 'text-[#5C6B63]'}`}>
                        {tier.label || 'Tier'}
                      </div>
                      <div className="text-xs font-bold mt-0.5">{rangeLabel}</div>
                      <div className={`text-sm font-extrabold mt-1 ${isActive ? 'text-white' : 'text-[#1B4332]'}`}>
                        {formatINR(tier.price)}/{product.unit}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity Selector & Live Calculation */}
            <div className="bg-white border border-[#E5E0D5] rounded-xl p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <label className="text-xs font-bold text-[#1A2421] block mb-1">
                    Select Quantity ({product.unit}s)
                  </label>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setQty((q) => Math.max(1, q - 1))}
                      className="w-8 h-8 rounded-lg border border-[#D8D3C8] font-bold hover:bg-[#EFECE4] cursor-pointer"
                    >
                      -
                    </button>
                    <input
                      type="number"
                      min={1}
                      max={Math.max(1, maxAvailable)}
                      value={qty}
                      onChange={(e) => setQty(Math.max(1, Math.min(Math.max(1, maxAvailable), Number(e.target.value) || 1)))}
                      className="w-20 text-center border border-[#D8D3C8] rounded-lg py-1.5 text-sm font-bold outline-none focus:border-[#1B4332]"
                    />
                    <button
                      onClick={() => setQty((q) => Math.min(Math.max(1, maxAvailable), q + 1))}
                      className="w-8 h-8 rounded-lg border border-[#D8D3C8] font-bold hover:bg-[#EFECE4] cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {presets.map((p) => (
                    <button
                      key={p}
                      onClick={() => setQty(Math.min(Math.max(1, maxAvailable), p))}
                      className={`px-2.5 py-1 rounded-md text-xs font-bold border cursor-pointer transition-colors ${
                        qty === p
                          ? 'bg-[#D97706] text-white border-[#D97706]'
                          : 'bg-[#FAF9F5] text-[#43524B] border-[#DCD6C8] hover:border-[#D97706]'
                      }`}
                    >
                      {p} {product.unit}s
                    </button>
                  ))}
                </div>
              </div>

              {/* Live Price Summary Box */}
              <div className="bg-[#E8F3EC] border border-[#B7DEC6] rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs text-[#1B4332] font-semibold">
                    {isPooled
                      ? `Pooled Allocation (${pooledAlloc.allocations.length} sellers) · ${pooledAlloc.totalAllocated} ${product.unit}s`
                      : `Applied Price: ${formatINR(summary.unitPrice)} / ${product.unit} × ${summary.qty}`}
                  </div>
                  <div className="text-2xl font-extrabold text-[#1B4332]">
                    {formatINR(displayTotal)}
                  </div>
                </div>

                {summary.savings > 0 ? (
                  <div className="bg-white border border-[#A7F3D0] px-3 py-1.5 rounded-lg text-right">
                    <div className="text-[11px] font-bold text-[#166534] flex items-center gap-1">
                      <TrendingDown className="w-3.5 h-3.5" />
                      You Save {formatINR(summary.savings)} ({summary.savingsPercent}% off)
                    </div>
                    <div className="text-[10px] text-[#5C6B63]">vs. retail price</div>
                  </div>
                ) : (
                  summary.nextTier && (
                    <div className="text-[11px] font-semibold text-[#92400E] bg-[#FEF3C7] px-3 py-1.5 rounded-lg">
                      Add {summary.unitsToNextTier} more to unlock{' '}
                      <strong>{formatINR(summary.nextTier.price)}/{product.unit}</strong>!
                    </div>
                  )
                )}
              </div>
              {/* Live Per-Seller Allocation Breakdown for Pooled Products */}
              {isPooled && pooledAlloc && (
                <div className="bg-[#FAF9F5] border border-[#E5E0D5] rounded-xl p-3 space-y-1.5 text-xs">
                  <div className="font-bold text-[#1B4332]">
                    Automatic Multi-Seller Allocation Breakdown
                  </div>
                  {pooledAlloc.allocations.map((a) => (
                    <div key={a.product.id} className="flex justify-between text-[11px] text-[#43524B]">
                      <span>
                        {a.seller?.shopName || a.product.sellerId}: <strong>{a.allocatedQty} {product.unit}s</strong> @ {formatINR(a.unitPrice)} ({a.tierLabel})
                      </span>
                      <span className="font-bold text-[#1B4332]">{formatINR(a.lineTotal)}</span>
                    </div>
                  ))}
                  {pooledAlloc.isPartial && (
                    <div className="text-[11px] font-bold text-amber-800">
                      Partial Fulfilment: {pooledAlloc.shortfall} {product.unit}s short of requested quantity.
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => {
                  onAddToCart(product, summary.qty, pooledGroup?.poolKey);
                  onClose();
                }}
                className="flex-1 bg-[#1B4332] hover:bg-[#143326] text-white font-bold text-sm py-3 px-5 rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-sm"
              >
                <ShoppingCart className="w-4 h-4" />
                Add {summary.qty} {product.unit}s to Cart · {formatINR(displayTotal)}
              </button>
              <button
                onClick={() => {
                  onClose();
                  onOpenEnquiry(product);
                }}
                className="border-2 border-[#D97706] text-[#B45309] hover:bg-[#FEF3C7] font-bold text-xs py-3 px-4 rounded-xl flex items-center gap-1.5 cursor-pointer"
              >
                <MessageSquare className="w-4 h-4" />
                Wholesale Enquiry
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
