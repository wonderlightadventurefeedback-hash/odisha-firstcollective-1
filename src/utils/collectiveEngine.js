/**
 * GRAMSETU AI — Collective Supply Engine
 * Deterministic, auditable business rules for:
 * - Unit compatibility (never mix incompatible units)
 * - Inventory separation (physical, reserved, available, future capacity)
 * - Explainable rule-based supplier matching
 * - Weighted average offer aggregation & shortfall calculation
 * - Atomic reservation & Main Order + Supplier Sub-Orders reconciliation
 */

export function getAvailableStock(product) {
  const physical = Math.max(0, Number(product.physicalStock ?? product.stock ?? 0));
  const reserved = Math.max(0, Number(product.reservedStock ?? 0));
  return Math.max(0, physical - reserved);
}

export function getFutureCapacity(product) {
  const cap = Math.max(0, Number(product.futureCapacity ?? 0));
  const committed = Math.max(0, Number(product.committedCapacity ?? 0));
  return Math.max(0, cap - committed);
}

export function areUnitsCompatible(unitA, unitB) {
  if (!unitA || !unitB) return false;
  const norm = (u) => u.trim().toLowerCase().replace(/s$/, '');
  return norm(unitA) === norm(unitB);
}

export function matchSuppliersForRfq(rfq, products, sellers) {
  if (!rfq) return [];
  const matches = [];

  for (const product of products) {
    const seller = sellers.find((s) => s.id === product.sellerId);
    if (!seller || seller.status !== 'approved') continue;

    // Rule 1: Category, Unit & Product/Parent compatibility (never mix stoles with sarees)
    const categoryFit = !rfq.categoryId || rfq.categoryId === 'all' || product.categoryId === rfq.categoryId;
    const unitFit = areUnitsCompatible(rfq.unit, product.unit);
    if (!categoryFit || !unitFit) continue;

    const rfqTitleNorm = (rfq.title || '').toLowerCase();
    const prodTitleNorm = (product.title || '').trim().toLowerCase();
    const sameParent =
      rfq.parentProductId &&
      product.parentProductId &&
      rfq.parentProductId.toLowerCase() === product.parentProductId.toLowerCase();
    const sameProductId = rfq.productId && rfq.productId === product.id;
    const sameTitle = prodTitleNorm && rfqTitleNorm.includes(prodTitleNorm);

    if ((rfq.productId || rfq.parentProductId || prodTitleNorm) && rfqTitleNorm) {
      // If RFQ names a specific product, require sameProductId, sameParent, or title match
      if (!sameProductId && !sameParent && !sameTitle) {
        // Allow general handloom Sambalpuri saree match only if both contain "sambalpuri" and "saree"
        const bothSambalpuriSaree =
          rfqTitleNorm.includes('sambalpuri') &&
          rfqTitleNorm.includes('saree') &&
          prodTitleNorm.includes('sambalpuri') &&
          prodTitleNorm.includes('saree');
        if (!bothSambalpuriSaree) continue;
      }
    }

    const availableReady = getAvailableStock(product);
    const availableFuture = getFutureCapacity(product);
    const totalPotential = availableReady + availableFuture;
    if (totalPotential <= 0) continue;

    const reasons = [];
    if (categoryFit) reasons.push('Category & craft match');
    if (unitFit) reasons.push(`Exact unit match (${product.unit})`);
    if (availableReady > 0) reasons.push(`${availableReady} ${product.unit}s ready stock`);
    if (availableFuture > 0) reasons.push(`${availableFuture} future capacity`);
    if (seller.state === 'Odisha') reasons.push('Odisha priority cluster');

    matches.push({
      seller,
      product,
      availableReady,
      availableFuture,
      reasons,
      score: (availableReady > 0 ? 50 : 20) + (seller.state === 'Odisha' ? 20 : 10) + Math.min(30, totalPotential / 10),
    });
  }

  return matches.sort((a, b) => b.score - a.score);
}

export function calculateOfferAggregation(offers, requestedQty) {
  const confirmedOrSelected = offers.filter((o) => o.selected || o.status === 'Confirmed');
  const totalConfirmedQty = confirmedOrSelected.reduce((sum, o) => sum + Number(o.offeredQty || 0), 0);
  const totalValue = confirmedOrSelected.reduce(
    (sum, o) => sum + Number(o.offeredQty || 0) * Number(o.ratePerUnit || 0),
    0
  );
  const weightedAvgRate = totalConfirmedQty > 0 ? totalValue / totalConfirmedQty : 0;
  const shortfall = Math.max(0, Number(requestedQty || 0) - totalConfirmedQty);

  return {
    selectedCount: confirmedOrSelected.length,
    totalConfirmedQty,
    totalValue,
    weightedAvgRate,
    shortfall,
  };
}

/**
 * Atomic-style reservation & Main Order + Sub-Order creation.
 * Validates available ready stock + future capacity before committing.
 */
export function executeCollectiveReservation({
  rfq,
  selectedOffers,
  products,
  sellers,
}) {
  const updatedProducts = products.map((p) => ({ ...p }));
  const subOrders = [];
  const reservations = [];
  const auditEntries = [];
  const now = new Date().toISOString();

  for (const offer of selectedOffers) {
    const prodIdx = updatedProducts.findIndex((p) => p.id === offer.productId);
    if (prodIdx === -1) {
      return { error: `Product ${offer.productId} not found.` };
    }
    const prod = updatedProducts[prodIdx];
    const readyNeed = Number(offer.readyQty || 0);
    const futureNeed = Number(offer.futureQty || 0);

    const availReady = getAvailableStock(prod);
    const availFuture = getFutureCapacity(prod);

    if (readyNeed > availReady) {
      return {
        error: `Insufficient available ready stock for ${prod.title} (requested ${readyNeed}, available ${availReady}).`,
      };
    }
    if (futureNeed > availFuture) {
      return {
        error: `Insufficient future capacity for ${prod.title} (requested ${futureNeed}, available ${availFuture}).`,
      };
    }

    // Atomic update on product stock & capacity
    prod.reservedStock = (prod.reservedStock || 0) + readyNeed;
    prod.committedCapacity = (prod.committedCapacity || 0) + futureNeed;

    const seller = sellers.find((s) => s.id === offer.sellerId);
    const qty = readyNeed + futureNeed;
    const lineTotal = qty * Number(offer.ratePerUnit);

    const subOrderId = `SUB-${Math.floor(1000 + Math.random() * 9000)}`;
    const resId = `RES-${Math.floor(1000 + Math.random() * 9000)}`;

    reservations.push({
      id: resId,
      rfqId: rfq.id,
      productId: prod.id,
      sellerId: offer.sellerId,
      readyReserved: readyNeed,
      futureCommitted: futureNeed,
      status: 'Reserved',
      createdAt: now,
    });

    subOrders.push({
      id: subOrderId,
      mainOrderId: null, // linked below
      sellerId: offer.sellerId,
      sellerName: seller?.shopName || 'Producer',
      productId: prod.id,
      productTitle: prod.title,
      unit: prod.unit,
      readyQty: readyNeed,
      futureQty: futureNeed,
      qty,
      ratePerUnit: Number(offer.ratePerUnit),
      lineTotal,
      dispatchDate: offer.dispatchDate || rfq.deadline,
      qcStatus: rfq.sampleRequired ? 'Sample Approved' : 'Pending Inspection',
      status: 'Confirmed / Reserved',
    });

    auditEntries.push({
      id: `AUD-${Math.floor(1000 + Math.random() * 9000)}`,
      timestamp: now.slice(0, 16).replace('T', ' '),
      actor: 'Collective Supply Engine',
      action: `Reserved ${readyNeed} ready + ${futureNeed} future ${prod.unit}s from ${seller?.shopName} @ ₹${offer.ratePerUnit}/${prod.unit}`,
    });
  }

  const totalQty = subOrders.reduce((s, o) => s + o.qty, 0);
  const totalValue = subOrders.reduce((s, o) => s + o.lineTotal, 0);
  const weightedAvgRate = totalQty > 0 ? totalValue / totalQty : 0;
  const mainOrderId = `MO-${Math.floor(1000 + Math.random() * 9000)}`;

  subOrders.forEach((so) => {
    so.mainOrderId = mainOrderId;
  });

  const mainOrder = {
    id: mainOrderId,
    rfqId: rfq.id,
    title: rfq.title,
    buyerName: rfq.buyerName,
    unit: rfq.unit,
    requestedQty: rfq.quantity,
    confirmedQty: totalQty,
    shortfallQty: Math.max(0, rfq.quantity - totalQty),
    weightedAvgRate,
    totalValue,
    status: 'Confirmed / Reserved',
    createdAt: now.slice(0, 10),
    subOrderIds: subOrders.map((s) => s.id),
  };

  return {
    updatedProducts,
    mainOrder,
    subOrders,
    reservations,
    auditEntries,
  };
}
