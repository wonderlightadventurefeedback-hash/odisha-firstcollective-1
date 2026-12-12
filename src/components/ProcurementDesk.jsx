import React, { useState } from 'react';
import {
  Layers,
  PlusCircle,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  PackageCheck,
  ShieldCheck,
  FileText,
} from 'lucide-react';
import { formatINR } from '../utils/pricing';
import {
  matchSuppliersForRfq,
  calculateOfferAggregation,
  getAvailableStock,
  getFutureCapacity,
} from '../utils/collectiveEngine';
import ProductVisual from './ProductVisual';

export default function ProcurementDesk({
  rfqs,
  offers,
  products,
  sellers,
  categories,
  mainOrders,
  subOrders,
  onCreateRfq,
  onToggleOfferSelection,
  onExecuteReservation,
  onPlaceBulkOrder,
  onOpenMakerPass,
  onUpdateSubOrderQc,
}) {
  const [selectedRfqId, setSelectedRfqId] = useState(rfqs[0]?.id || '');
  const [showCreateForm, setShowCreateForm] = useState(false);

  // New RFQ Form — selects from existing marketplace products
  const [selectedProdId, setSelectedProdId] = useState(products[0]?.id || '');
  const chosenProduct = products.find((p) => p.id === selectedProdId) || products[0] || null;
  const [quantity, setQuantity] = useState(50);
  const [targetPrice, setTargetPrice] = useState(chosenProduct?.wholesalePrice || 300);
  const [deliveryLocation, setDeliveryLocation] = useState('Bhubaneswar, Odisha');
  const [deadline, setDeadline] = useState('2026-12-30');
  const [sampleRequired, setSampleRequired] = useState(true);

  // Find all sellers carrying the same product (by parentProductId or matching title/category)
  const matchingCatalogListings = chosenProduct
    ? products.filter((p) => {
        if (p.id === chosenProduct.id) return true;
        if (chosenProduct.parentProductId && p.parentProductId === chosenProduct.parentProductId) {
          return true;
        }
        return (
          p.title.trim().toLowerCase() === chosenProduct.title.trim().toLowerCase() &&
          p.categoryId === chosenProduct.categoryId
        );
      })
    : [];

  const activeRfq = rfqs.find((r) => r.id === selectedRfqId) || rfqs[0];
  const rfqOffers = activeRfq ? offers.filter((o) => o.rfqId === activeRfq.id) : [];
  const matchedSuppliers = activeRfq ? matchSuppliersForRfq(activeRfq, products, sellers) : [];
  const agg = activeRfq
    ? calculateOfferAggregation(rfqOffers, activeRfq.quantity)
    : { selectedCount: 0, totalConfirmedQty: 0, totalValue: 0, weightedAvgRate: 0, shortfall: 0 };

  // Fallback estimated weighted average from matched suppliers when offers haven't been submitted yet
  const estimatedMatchAvg = (() => {
    if (!activeRfq || matchedSuppliers.length === 0) return 0;
    let rem = Number(activeRfq.quantity || 0);
    let val = 0;
    let qty = 0;
    for (const m of matchedSuppliers) {
      if (rem <= 0) break;
      const take = Math.min(rem, m.availableReady + m.availableFuture);
      if (take > 0) {
        val += take * Number(m.product.wholesalePrice || m.product.retailPrice || 0);
        qty += take;
        rem -= take;
      }
    }
    return qty > 0 ? val / qty : 0;
  })();

  const displayAvgRate = agg.weightedAvgRate > 0 ? agg.weightedAvgRate : estimatedMatchAvg;

  const handleCreateRfq = (e) => {
    e.preventDefault();
    if (!chosenProduct) return;
    const newRfq = {
      id: `RFQ-${Math.floor(1000 + Math.random() * 9000)}`,
      title: `${chosenProduct.title} (${quantity} ${chosenProduct.unit}s)`,
      categoryId: chosenProduct.categoryId,
      unit: chosenProduct.unit,
      productId: chosenProduct.id,
      parentProductId: chosenProduct.parentProductId || '',
      quantity: Number(quantity),
      qualityGrade: chosenProduct.grade || 'Standard Collective Grade',
      allowPartial: true,
      targetPrice: Number(targetPrice),
      sampleRequired,
      deliveryLocation,
      deadline,
      buyerName: 'Buyer Procurement Desk',
      status: 'Matching',
      isSample: false,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    onCreateRfq(newRfq);
    setSelectedRfqId(newRfq.id);
    setShowCreateForm(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-2 sm:px-3 py-8 space-y-6 animate-fade-up">
      {/* Header */}
      <div className="bg-white border border-[#EAE5DA] rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4 shadow-2xs">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-[#1B4332] text-[#FBBF24] flex items-center justify-center">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-serif-display text-xl font-bold text-[#1B4332]">
                Smart Procurement Desk · Collective Supply Engine
              </h2>
              <span className="text-[10px] font-bold bg-[#FEF3C7] text-[#92400E] px-2 py-0.5 rounded-full">
                SAMPLE DATA
              </span>
            </div>
            <p className="text-xs text-[#5C6B63]">
              Aggregate multiple rural weavers & SHGs into 1 consolidated buyer order with atomic stock reservation.
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowCreateForm((v) => !v)}
          className="bg-[#D97706] hover:bg-[#B45309] text-white text-xs font-bold px-4 py-2.5 rounded-xl flex items-center gap-1.5 cursor-pointer btn-hover"
        >
          <PlusCircle className="w-4 h-4" />
          {showCreateForm ? 'Close RFQ Form' : 'Create Bulk RFQ'}
        </button>
      </div>

      {/* Create RFQ Form (Left: Product Selector | Right: Selected Product & Multi-Seller Pool) */}
      {showCreateForm && (
        <div className="bg-white border-2 border-[#1B4332] rounded-2xl p-6 shadow-sm grid lg:grid-cols-12 gap-6 items-start">
          <form onSubmit={handleCreateRfq} className="lg:col-span-7 space-y-4 min-w-0">
            <h3 className="font-serif-display text-lg font-bold text-[#1B4332]">
              Create Bulk RFQ from Present Marketplace Products
            </h3>

            {products.length === 0 ? (
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                No products in the marketplace yet. Add products in <code>/seller</code> or <code>/admin</code> first.
              </div>
            ) : (
              <>
                <div className="grid sm:grid-cols-2 gap-4 text-xs">
                  <div className="sm:col-span-2">
                    <label className="font-semibold text-[#43524B]">Select Existing Product</label>
                    <select
                      required
                      value={chosenProduct?.id || ''}
                      onChange={(e) => {
                        const next = products.find((p) => p.id === e.target.value);
                        setSelectedProdId(e.target.value);
                        if (next) setTargetPrice(next.wholesalePrice);
                      }}
                      className="w-full mt-1 px-3 py-2.5 border border-[#D8D3C8] rounded-xl bg-white font-semibold outline-none focus:border-[#1B4332]"
                    >
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.title} ({p.unit} · {formatINR(p.wholesalePrice)} wholesale)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="font-semibold text-[#43524B]">
                      Bulk Quantity ({chosenProduct?.unit || 'unit'}s)
                    </label>
                    <input
                      type="number"
                      required
                      min={1}
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                      className="w-full mt-1 px-3 py-2 border border-[#D8D3C8] rounded-xl font-bold"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-[#43524B]">
                      Target Rate / {chosenProduct?.unit || 'unit'} (₹)
                    </label>
                    <input
                      type="number"
                      required
                      min={1}
                      value={targetPrice}
                      onChange={(e) => setTargetPrice(e.target.value)}
                      className="w-full mt-1 px-3 py-2 border border-[#D8D3C8] rounded-xl"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-[#43524B]">Delivery Location</label>
                    <input
                      required
                      value={deliveryLocation}
                      onChange={(e) => setDeliveryLocation(e.target.value)}
                      className="w-full mt-1 px-3 py-2 border border-[#D8D3C8] rounded-xl"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-[#43524B]">Required Deadline</label>
                    <input
                      type="date"
                      required
                      value={deadline}
                      onChange={(e) => setDeadline(e.target.value)}
                      className="w-full mt-1 px-3 py-2 border border-[#D8D3C8] rounded-xl"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="flex items-center gap-2 font-semibold text-[#43524B] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={sampleRequired}
                        onChange={(e) => setSampleRequired(e.target.checked)}
                        className="accent-[#1B4332]"
                      />
                      Sample Quality Check (QC) Required Before Bulk Dispatch
                    </label>
                  </div>
                </div>

                <button
                  type="submit"
                  className="bg-[#1B4332] hover:bg-[#143326] text-white font-bold text-xs px-5 py-2.5 rounded-xl cursor-pointer"
                >
                  Publish Bulk RFQ &amp; Match {matchingCatalogListings.length} Seller(s)
                </button>
              </>
            )}
          </form>

          {/* Right Side: Selected Product & Multi-Seller Availability Preview */}
          <div className="lg:col-span-5 bg-[#FAF9F5] border border-[#E5E0D5] rounded-2xl p-4 space-y-3 min-w-0">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#B45309]">
              Selected Product &amp; Multi-Seller Pool
            </div>

            {chosenProduct ? (
              <>
                <div className="flex gap-3 items-center bg-white border border-[#EAE5DA] rounded-xl p-3">
                  <div className="w-16 h-16 rounded-lg overflow-hidden shrink-0">
                    <ProductVisual
                      type={chosenProduct.visualType}
                      imageUrl={chosenProduct.imageUrl}
                      alt={chosenProduct.title}
                    />
                  </div>
                  <div className="min-w-0 text-xs">
                    <div className="font-bold text-[#1A2421] truncate">{chosenProduct.title}</div>
                    <div className="text-[#5C6B63]">
                      Unit: <strong>{chosenProduct.unit}</strong> · Retail {formatINR(chosenProduct.retailPrice)}
                    </div>
                    <div className="text-[#1B4332] font-bold">
                      Wholesale: {formatINR(chosenProduct.wholesalePrice)} ({chosenProduct.minWholesaleQty}+)
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-bold text-[#1B4332]">
                    Available Across {matchingCatalogListings.length} Seller(s)
                  </div>
                  <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                    {matchingCatalogListings.map((item) => {
                      const s = sellers.find((sel) => sel.id === item.sellerId);
                      return (
                        <div
                          key={item.id}
                          className="bg-white border border-[#EAE5DA] rounded-xl p-2.5 text-xs flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <div className="font-bold text-[#1A2421] truncate">
                              {s?.shopName || 'Verified Producer'}
                            </div>
                            <div className="text-[11px] text-[#5C6B63] truncate">
                              {s?.state || 'India'} · Ready: {getAvailableStock(item)} · Cap: {getFutureCapacity(item)}
                            </div>
                          </div>
                          <span className="font-extrabold text-[#1B4332] shrink-0">
                            {formatINR(item.wholesalePrice)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </>
            ) : (
              <p className="text-xs text-[#5C6B63]">Select a product to preview matching sellers.</p>
            )}
          </div>
        </div>
      )}

      {/* RFQ Selector Pills */}
      <div className="flex flex-wrap gap-2">
        {rfqs.map((r) => (
          <button
            key={r.id}
            onClick={() => setSelectedRfqId(r.id)}
            className={`px-4 py-2 rounded-xl text-xs font-bold border cursor-pointer transition-all ${
              activeRfq?.id === r.id
                ? 'bg-[#1B4332] text-white border-[#1B4332] shadow-xs'
                : 'bg-white text-[#43524B] border-[#E2DDD2] hover:border-[#1B4332]'
            }`}
          >
            {r.id}: {r.title}
          </button>
        ))}
      </div>

      {activeRfq && (
        <div className="grid lg:grid-cols-12 gap-6">
          {/* Left: Offer Comparison & Reservation */}
          <div className="lg:col-span-8 space-y-5">
            <div className="bg-white border border-[#EAE5DA] rounded-2xl p-5 space-y-4 shadow-2xs">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F0ECE1] pb-3">
                <div>
                  <div className="text-xs font-bold text-[#B45309] uppercase tracking-wider">
                    {activeRfq.id} · {activeRfq.status}
                  </div>
                  <h3 className="font-serif-display text-lg font-bold text-[#1B4332]">
                    {activeRfq.title}
                  </h3>
                  <div className="text-xs text-[#5C6B63]">
                    Requested: <strong>{activeRfq.quantity} {activeRfq.unit}s</strong> · Delivery: {activeRfq.deliveryLocation} by {activeRfq.deadline}
                  </div>
                </div>
                <div className="text-right text-xs">
                  <div className="text-[#5C6B63]">
                    {agg.weightedAvgRate > 0 ? 'Weighted Avg Rate' : 'Estimated Weighted Avg'}
                  </div>
                  <div className="text-lg font-extrabold text-[#1B4332]">
                    {formatINR(displayAvgRate)} / {activeRfq.unit}
                  </div>
                </div>
              </div>

              {/* Offers Table OR Buyer Place Bulk Order from Estimated Match */}
              {rfqOffers.length === 0 ? (
                <div className="bg-[#FAF9F5] border border-[#EAE5DA] rounded-xl p-4 flex flex-wrap items-center justify-between gap-4 text-xs">
                  <div>
                    <div className="font-bold text-[#1B4332]">
                      {matchedSuppliers.length} Eligible Producer(s) Matched · Est. Rate {formatINR(displayAvgRate)}/{activeRfq.unit}
                    </div>
                    <div className="text-[#5C6B63] mt-0.5">
                      Interested in this budget &amp; product? Place your Bulk Order now for Admin confirmation &amp; seller dispatch.
                    </div>
                  </div>
                  {onPlaceBulkOrder && (
                    <button
                      disabled={matchedSuppliers.length === 0 || activeRfq.status === 'Order Placed (Pending Admin)' || activeRfq.status === 'Confirmed & Sent to Sellers'}
                      onClick={() => onPlaceBulkOrder(activeRfq)}
                      className="bg-[#D97706] hover:bg-[#B45309] disabled:bg-slate-300 text-white font-bold px-4 py-2.5 rounded-xl cursor-pointer shrink-0 btn-hover"
                    >
                      {activeRfq.status === 'Order Placed (Pending Admin)'
                        ? 'Order Placed · Pending Admin ✓'
                        : activeRfq.status === 'Confirmed & Sent to Sellers'
                        ? 'Confirmed & Sent to Sellers ✓'
                        : `Place Bulk Order (${formatINR(displayAvgRate * activeRfq.quantity)})`}
                    </button>
                  )}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead>
                      <tr className="border-b border-[#EAE5DA] text-[#5C6B63]">
                        <th className="py-2 pr-2">Select</th>
                        <th className="py-2 pr-2">Producer / SHG</th>
                        <th className="py-2 pr-2 text-right">Ready</th>
                        <th className="py-2 pr-2 text-right">Future</th>
                        <th className="py-2 pr-2 text-right">Total Qty</th>
                        <th className="py-2 pr-2 text-right">Rate/{activeRfq.unit}</th>
                        <th className="py-2 text-right">Line Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F3EFE6]">
                      {rfqOffers.map((off) => {
                        const seller = sellers.find((s) => s.id === off.sellerId);
                        const prod = products.find((p) => p.id === off.productId);
                        const lineTotal = off.offeredQty * off.ratePerUnit;
                        return (
                          <tr key={off.id} className={off.selected ? 'bg-[#E8F3EC]/40' : ''}>
                            <td className="py-2.5 pr-2">
                              <input
                                type="checkbox"
                                checked={!!off.selected}
                                onChange={() => onToggleOfferSelection(off.id)}
                                className="w-4 h-4 accent-[#1B4332] cursor-pointer"
                              />
                            </td>
                            <td className="py-2.5 pr-2">
                              <div className="font-bold text-[#1A2421]">{seller?.shopName}</div>
                              <div className="text-[11px] text-[#5C6B63] flex items-center gap-2">
                                <span>{seller?.name} · {seller?.district}</span>
                                {prod?.makerPassId && (
                                  <button
                                    onClick={() => onOpenMakerPass(prod.makerPassId)}
                                    className="text-[#B45309] underline font-semibold cursor-pointer"
                                  >
                                    MakerPass
                                  </button>
                                )}
                              </div>
                            </td>
                            <td className="py-2.5 pr-2 text-right font-semibold text-[#1B4332]">
                              {off.readyQty}
                            </td>
                            <td className="py-2.5 pr-2 text-right text-[#5C6B63]">
                              {off.futureQty}
                            </td>
                            <td className="py-2.5 pr-2 text-right font-bold">{off.offeredQty}</td>
                            <td className="py-2.5 pr-2 text-right font-semibold">
                              {formatINR(off.ratePerUnit)}
                            </td>
                            <td className="py-2.5 text-right font-extrabold text-[#1B4332]">
                              {formatINR(lineTotal)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Aggregation Summary & Reserve Button */}
              {rfqOffers.length > 0 && (
                <div className="bg-[#FAF9F5] border border-[#EAE5DA] rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
                  <div className="space-y-1 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[#1B4332]">
                        Confirmed Aggregate: {agg.totalConfirmedQty} / {activeRfq.quantity} {activeRfq.unit}s
                      </span>
                      {agg.shortfall > 0 ? (
                        <span className="inline-flex items-center gap-1 bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full text-[11px] font-bold">
                          <AlertTriangle className="w-3 h-3" /> Shortfall: {agg.shortfall}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 bg-[#E8F3EC] text-[#1B4332] px-2 py-0.5 rounded-full text-[11px] font-bold">
                          <CheckCircle2 className="w-3 h-3" /> 100% Fulfilled
                        </span>
                      )}
                    </div>
                    <div className="text-[#5C6B63]">
                      Total Value: <strong className="text-[#1A2421]">{formatINR(agg.totalValue)}</strong> · Weighted Avg: <strong>{formatINR(agg.weightedAvgRate)}/{activeRfq.unit}</strong>
                    </div>
                  </div>

                  <button
                    disabled={agg.selectedCount === 0}
                    onClick={() =>
                      onExecuteReservation(
                        activeRfq,
                        rfqOffers.filter((o) => o.selected)
                      )
                    }
                    className="bg-[#1B4332] disabled:bg-slate-300 hover:bg-[#143326] text-white text-xs font-bold px-5 py-2.5 rounded-xl flex items-center gap-2 cursor-pointer btn-hover"
                  >
                    <PackageCheck className="w-4 h-4" />
                    Confirm & Reserve ({agg.selectedCount} Suppliers)
                  </button>
                </div>
              )}
            </div>

            {/* Consolidated Main Orders + Linked Sub-Orders */}
            {mainOrders.length > 0 && (
              <div className="bg-white border border-[#EAE5DA] rounded-2xl p-5 space-y-4 shadow-2xs">
                <h3 className="font-serif-display text-lg font-bold text-[#1B4332] flex items-center gap-2">
                  <FileText className="w-5 h-5 text-[#D97706]" />
                  Consolidated Main Orders & Supplier Sub-Orders
                </h3>
                {mainOrders.map((mo) => {
                  const linkedSubs = subOrders.filter((s) => s.mainOrderId === mo.id);
                  return (
                    <div key={mo.id} className="border border-[#E2DDD2] rounded-xl p-4 space-y-3 bg-[#FAF9F5]">
                      <div className="flex flex-wrap justify-between items-center gap-2 border-b border-[#EAE5DA] pb-2">
                        <div>
                          <div className="font-bold text-sm text-[#1B4332]">
                            {mo.id} · {mo.title}
                          </div>
                          <div className="text-[11px] text-[#5C6B63]">
                            Confirmed: {mo.confirmedQty} {mo.unit}s · Weighted Avg: {formatINR(mo.weightedAvgRate)} · {linkedSubs.length} Sub-Orders
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-base font-extrabold text-[#1B4332]">{formatINR(mo.totalValue)}</div>
                          <span className="text-[10px] font-bold bg-[#E8F3EC] text-[#1B4332] px-2 py-0.5 rounded-full">
                            {mo.status}
                          </span>
                        </div>
                      </div>
                      <div className="grid sm:grid-cols-2 gap-2">
                        {linkedSubs.map((sub) => (
                          <div key={sub.id} className="bg-white border border-[#EAE5DA] rounded-lg p-3 text-xs space-y-2">
                            <div className="flex justify-between items-center">
                              <div>
                                <div className="font-bold text-[#1A2421]">{sub.id} · {sub.sellerName}</div>
                                <div className="text-[11px] text-[#5C6B63]">
                                  {sub.qty} {sub.unit}s ({sub.readyQty} ready + {sub.futureQty} future) @ {formatINR(sub.ratePerUnit)}
                                </div>
                              </div>
                              <div className="text-right font-extrabold text-[#1B4332]">
                                {formatINR(sub.lineTotal)}
                              </div>
                            </div>
                            <div className="flex items-center justify-between pt-1.5 border-t border-[#F3EFE6]">
                              <span className="text-[10px] font-bold text-[#5C6B63]">
                                Collective QC: <strong className="text-[#1B4332]">{sub.qcStatus}</strong>
                              </span>
                              {onUpdateSubOrderQc && (
                                <div className="flex gap-1.5">
                                  <button
                                    onClick={() => onUpdateSubOrderQc(sub.id, 'Sample & Bulk Approved')}
                                    className="text-[10px] font-bold bg-[#E8F3EC] text-[#1B4332] px-2 py-0.5 rounded cursor-pointer"
                                  >
                                    Approve QC
                                  </button>
                                  <button
                                    onClick={() => onUpdateSubOrderQc(sub.id, 'Replacement Requested')}
                                    className="text-[10px] font-bold bg-amber-50 text-amber-800 px-2 py-0.5 rounded cursor-pointer"
                                  >
                                    Flag Defect
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right: Explainable Rule-Based Supplier Matches */}
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-white border border-[#EAE5DA] rounded-2xl p-5 space-y-3 shadow-2xs">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#1B4332] flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-[#D97706]" />
                  Rule-Based Supplier Matches
                </h3>
                <span className="text-[11px] font-bold bg-[#E8F3EC] text-[#1B4332] px-2 py-0.5 rounded-full">
                  {matchedSuppliers.length} Matched
                </span>
              </div>
              <p className="text-[11px] text-[#5C6B63]">
                Filtered by exact unit compatibility ({activeRfq.unit}) and verified producer stock/capacity.
              </p>

              <div className="space-y-2.5 max-h-[520px] overflow-y-auto pr-1">
                {matchedSuppliers.map((m) => (
                  <div
                    key={m.product.id}
                    className="p-3 rounded-xl bg-[#FAF9F5] border border-[#EAE5DA] space-y-1.5 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#1A2421]">{m.seller.shopName}</span>
                      <ShieldCheck className="w-3.5 h-3.5 text-[#1B4332]" />
                    </div>
                    <div className="text-[11px] text-[#5C6B63]">
                      {m.seller.village}, {m.seller.state} · {m.product.title}
                    </div>
                    <div className="flex gap-2 text-[11px] font-semibold">
                      <span className="bg-[#E8F3EC] text-[#1B4332] px-2 py-0.5 rounded">
                        Ready: {m.availableReady}
                      </span>
                      <span className="bg-[#FEF3C7] text-[#92400E] px-2 py-0.5 rounded">
                        Future Cap: {m.availableFuture}
                      </span>
                    </div>
                    <div className="text-[10px] text-[#43524B] pt-1">
                      <strong>Why matched:</strong> {m.reasons.join(' · ')}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
