/**
 * Automatic Dual/Tiered Pricing Engine for RuralSetu
 * Buyers never manually pick "Retail" or "Wholesale" — quantity drives the tier automatically.
 */

export function formatINR(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getSortedTiers(product) {
  if (product.pricingTiers && product.pricingTiers.length > 0) {
    return [...product.pricingTiers].sort((a, b) => a.minQty - b.minQty);
  }
  return [
    { minQty: 1, maxQty: product.minWholesaleQty - 1, price: product.retailPrice, label: 'Retail' },
    { minQty: product.minWholesaleQty, maxQty: null, price: product.wholesalePrice, label: 'Wholesale' },
  ];
}

export function getPricingSummary(product, quantity = 1) {
  const qty = Math.max(1, Number(quantity) || 1);
  const tiers = getSortedTiers(product);

  let activeTier = tiers[0];
  for (const tier of tiers) {
    if (qty >= tier.minQty && (tier.maxQty === null || tier.maxQty === undefined || qty <= tier.maxQty)) {
      activeTier = tier;
      break;
    }
    if (qty >= tier.minQty) {
      activeTier = tier;
    }
  }

  const activeIndex = tiers.findIndex((t) => t.minQty === activeTier.minQty);
  const nextTier = activeIndex >= 0 && activeIndex < tiers.length - 1 ? tiers[activeIndex + 1] : null;
  const unitsToNextTier = nextTier ? Math.max(0, nextTier.minQty - qty) : 0;

  const unitPrice = activeTier.price;
  const totalPrice = unitPrice * qty;
  const retailUnit = tiers[0]?.price ?? product.retailPrice;
  const retailTotal = retailUnit * qty;
  const savings = Math.max(0, retailTotal - totalPrice);
  const savingsPercent = retailTotal > 0 ? Math.round((savings / retailTotal) * 100) : 0;
  const isWholesale = qty >= (product.minWholesaleQty || (tiers[1]?.minQty ?? 10));

  return {
    qty,
    unitPrice,
    totalPrice,
    retailUnit,
    retailTotal,
    savings,
    savingsPercent,
    activeTier,
    nextTier,
    unitsToNextTier,
    isWholesale,
    tiers,
  };
}
