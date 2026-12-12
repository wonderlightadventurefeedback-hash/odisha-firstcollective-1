import { getPricingSummary } from './pricing';
import { getAvailableStock } from './collectiveEngine';

/**
 * Generates a strict compatibility key for Multi-Seller Pooled Inventory.
 * Only pools products that explicitly share a standardized parentProductId,
 * category, unit, grade, and have pooledOptIn enabled.
 */
export function getPoolKey(product) {
  if (product.pooledOptIn === false || !product.parentProductId?.trim()) {
    return `SINGLE::${product.id}`;
  }
  const norm = (v) => (v || '').trim().toLowerCase();
  return [
    'POOL',
    norm(product.parentProductId),
    norm(product.categoryId),
    norm(product.unit),
    norm(product.grade || 'standard'),
  ].join('::');
}

export function groupPooledProducts(products, sellers) {
  const groups = new Map();

  for (const prod of products) {
    const seller = sellers.find((s) => s.id === prod.sellerId);
    if (seller && seller.status !== 'approved') continue;

    const key = getPoolKey(prod);
    if (!groups.has(key)) {
      groups.set(key, {
        poolKey: key,
        primaryProduct: prod,
        parentProductId: prod.parentProductId || prod.id,
        listings: [],
        combinedAvailable: 0,
        minRetailPrice: prod.retailPrice,
        minWholesalePrice: prod.wholesalePrice,
      });
    }

    const grp = groups.get(key);
    const avail = getAvailableStock(prod);
    grp.listings.push({ ...prod, availableStock: avail, seller });
    grp.combinedAvailable += avail;
    grp.minRetailPrice = Math.min(grp.minRetailPrice, prod.retailPrice);
    grp.minWholesalePrice = Math.min(grp.minWholesalePrice, prod.wholesalePrice);
  }

  return Array.from(groups.values()).map((grp) => ({
    ...grp,
    sellerCount: new Set(grp.listings.map((l) => l.sellerId)).size,
    isPooled: grp.listings.length > 1,
  }));
}

/**
 * Automatically allocates a requested quantity across participating sellers.
 * Rule: Lowest retail/tier price first, then highest available stock.
 */
export function allocatePooledQuantity(listings, requestedQty) {
  const target = Math.max(1, Number(requestedQty) || 1);
  let remaining = target;

  const eligible = [...listings]
    .map((l) => ({ ...l, avail: getAvailableStock(l) }))
    .filter((l) => l.avail > 0)
    .sort((a, b) => {
      if (a.retailPrice !== b.retailPrice) return a.retailPrice - b.retailPrice;
      return b.avail - a.avail;
    });

  const allocations = [];
  for (const item of eligible) {
    if (remaining <= 0) break;
    const take = Math.min(remaining, item.avail);
    if (take <= 0) continue;

    const summary = getPricingSummary(item, take);
    allocations.push({
      product: item,
      seller: item.seller,
      allocatedQty: take,
      unitPrice: summary.unitPrice,
      lineTotal: summary.totalPrice,
      tierLabel: summary.activeTier?.label || 'Retail',
      isWholesale: summary.isWholesale,
    });
    remaining -= take;
  }

  const totalAllocated = allocations.reduce((s, a) => s + a.allocatedQty, 0);
  const totalPrice = allocations.reduce((s, a) => s + a.lineTotal, 0);

  return {
    requestedQty: target,
    totalAllocated,
    shortfall: Math.max(0, target - totalAllocated),
    isPartial: totalAllocated < target,
    totalPrice,
    allocations,
  };
}

/**
 * Executes transactional stock reservation across allocated sellers and
 * creates 1 Parent Order + N Seller-Specific Child Orders + N Shipments.
 */
export function executePooledCheckout({
  cartItems,
  products,
  sellers,
  buyerName,
  buyerPhone,
  address,
  paymentMethod,
}) {
  const updatedProducts = products.map((p) => ({ ...p }));
  const groups = groupPooledProducts(updatedProducts, sellers);
  const sellerBuckets = new Map();
  const auditEntries = [];
  const now = new Date().toISOString();
  const parentOrderId = `PO-${Math.floor(1000 + Math.random() * 9000)}`;

  for (const cartItem of cartItems) {
    const group = groups.find(
      (g) => g.poolKey === cartItem.poolKey || g.primaryProduct.id === cartItem.productId
    );
    if (!group) continue;

    const allocationPlan = allocatePooledQuantity(group.listings, cartItem.qty);
    if (allocationPlan.totalAllocated === 0) {
      return { error: `No available stock for ${group.primaryProduct.title}` };
    }

    for (const alloc of allocationPlan.allocations) {
      const prodIdx = updatedProducts.findIndex((p) => p.id === alloc.product.id);
      if (prodIdx === -1) continue;
      const prod = updatedProducts[prodIdx];
      const currentAvail = getAvailableStock(prod);
      if (alloc.allocatedQty > currentAvail) {
        return {
          error: `Insufficient stock for ${prod.title} (available ${currentAvail}, requested ${alloc.allocatedQty})`,
        };
      }

      // Atomic stock reservation (prevents negative available stock)
      prod.reservedStock = (prod.reservedStock || 0) + alloc.allocatedQty;

      const sid = prod.sellerId || 'SEL-DIRECT';
      if (!sellerBuckets.has(sid)) {
        sellerBuckets.set(sid, {
          seller: alloc.seller,
          items: [],
          total: 0,
          hasWholesale: false,
        });
      }
      const bucket = sellerBuckets.get(sid);
      bucket.items.push({
        productId: prod.id,
        title: prod.title,
        qty: alloc.allocatedQty,
        unitPrice: alloc.unitPrice,
        lineTotal: alloc.lineTotal,
        tierLabel: alloc.tierLabel,
      });
      bucket.total += alloc.lineTotal;
      if (alloc.isWholesale) bucket.hasWholesale = true;

      auditEntries.push({
        id: `AUD-${Math.floor(1000 + Math.random() * 9000)}`,
        timestamp: now.slice(0, 16).replace('T', ' '),
        actor: 'Pooled Allocation Engine',
        action: `Reserved ${alloc.allocatedQty} ${prod.unit}s of ${prod.title} from ${alloc.seller?.shopName || sid} for ${parentOrderId}`,
      });
    }
  }

  const childOrders = Array.from(sellerBuckets.entries()).map(([sid, bucket]) => ({
    id: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
    parentOrderId,
    shipmentId: `SHP-${Math.floor(10000 + Math.random() * 90000)}`,
    buyerName,
    buyerPhone: buyerPhone || '',
    deliveryAddress: address || '',
    buyerType: bucket.hasWholesale ? 'B2B Wholesale (Pooled)' : 'B2C Retail (Pooled)',
    createdAt: now.slice(0, 10),
    sellerId: sid,
    sellerName: bucket.seller?.shopName || 'Rural Seller',
    items: bucket.items,
    total: bucket.total,
    paymentMethod,
    status: 'Pending',
  }));

  return {
    parentOrderId,
    updatedProducts,
    childOrders,
    auditEntries,
  };
}
