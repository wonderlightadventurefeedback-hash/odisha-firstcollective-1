import React, { useState } from 'react';
import { Camera, Store, Package, MapPin } from 'lucide-react';
import ProductVisual, { REAL_PHOTOS } from './ProductVisual';
import { formatINR } from '../utils/pricing';

const SELLER_SHOWCASE_PHOTOS = [
  REAL_PHOTOS.weaverLoom,
  REAL_PHOTOS.artisanHero,
  REAL_PHOTOS.saree,
  REAL_PHOTOS.bamboo,
  REAL_PHOTOS.spices,
  REAL_PHOTOS.grains,
];

export default function GalleryPage({
  t,
  products,
  sellers,
  onSelectProduct,
}) {
  const [filter, setFilter] = useState('all'); // 'all' | 'products' | 'sellers'

  const productTiles = products.map((p) => {
    const seller = sellers.find((s) => s.id === p.sellerId);
    return {
      id: `p-${p.id}`,
      kind: 'product',
      title: p.title,
      subtitle: `${formatINR(p.retailPrice)} · ${seller?.state || 'Rural India'}`,
      imageUrl: p.imageUrl,
      visualType: p.visualType,
      product: p,
    };
  });

  const sellerTiles = sellers
    .filter((s) => s.status === 'approved')
    .map((s, idx) => ({
      id: `s-${s.id}`,
      kind: 'seller',
      title: s.shopName,
      subtitle: `${s.name} · ${s.village ? s.village + ', ' : ''}${s.state}`,
      imageUrl: s.imageUrl || SELLER_SHOWCASE_PHOTOS[idx % SELLER_SHOWCASE_PHOTOS.length],
      visualType: 'saree',
      seller: s,
    }));

  const combined =
    filter === 'products'
      ? productTiles
      : filter === 'sellers'
      ? sellerTiles
      : [...sellerTiles, ...productTiles];

  // Split into 3 alternating moving rows (1: Left->Right, 2: Right->Left, 3: Left->Right)
  const base1 = combined.filter((_, i) => i % 3 === 0);
  const base2 = combined.filter((_, i) => i % 3 === 1);
  const base3 = combined.filter((_, i) => i % 3 === 2);

  const makeLoop = (arr) => {
    const source = arr.length > 0 ? arr : combined;
    // Repeat enough times so seamless 50% loop is always wider than viewport
    const repeated = source.length < 6 ? [...source, ...source, ...source] : source;
    return [...repeated, ...repeated];
  };

  const row1 = makeLoop(base1);
  const row2 = makeLoop(base2);
  const row3 = makeLoop(base3);

  const renderTile = (tile) => (
    <div
      key={tile.id}
      onClick={() => tile.product && onSelectProduct && onSelectProduct(tile.product)}
      className={`group relative w-36 h-36 sm:w-44 sm:h-44 rounded-3xl overflow-hidden shrink-0 border border-[#E5E0D5] bg-white shadow-sm transition-all duration-300 hover:scale-105 hover:z-20 hover:border-[#1B4332] hover:shadow-xl ${
        tile.product ? 'cursor-pointer' : ''
      }`}
    >
      <ProductVisual
        type={tile.visualType}
        imageUrl={tile.imageUrl}
        alt={tile.title}
        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#143326]/95 via-[#143326]/20 to-transparent opacity-85 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-3">
        <span className="inline-flex items-center gap-1 text-[9px] font-bold uppercase tracking-wider text-[#FDE68A]">
          {tile.kind === 'seller' ? (
            <>
              <Store className="w-2.5 h-2.5" /> Verified Seller
            </>
          ) : (
            <>
              <Package className="w-2.5 h-2.5" /> Product
            </>
          )}
        </span>
        <div className="text-xs font-bold text-white line-clamp-1 mt-0.5">
          {tile.title}
        </div>
        <div className="text-[10px] text-[#D1FAE5] flex items-center gap-1 truncate">
          <MapPin className="w-2.5 h-2.5 text-[#FBBF24] shrink-0" />
          {tile.subtitle}
        </div>
      </div>
    </div>
  );

  return (
    <div className="bg-[#FAF9F5] text-[#1A2421] min-h-[82vh] py-10 overflow-hidden relative animate-fade-up">
      {/* Header & Filter Pills */}
      <div className="max-w-7xl mx-auto px-2 sm:px-3 mb-10 flex flex-wrap items-center justify-between gap-4 relative z-20">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#1B4332] bg-[#E8F3EC] px-3 py-1 rounded-full border border-[#CBE2D3]">
            <Camera className="w-3.5 h-3.5 text-[#D97706]" />
            {t?.galleryBadge || 'RuralSetu Visual Showcase'}
          </span>
          <h1 className="font-serif-display text-3xl sm:text-4xl font-bold text-[#1B4332] mt-2">
            {t?.galleryTitle || 'Artisan & Product Gallery'}
          </h1>
          <p className="text-xs text-[#5C6B63] mt-1">
            {t?.gallerySub || 'Explore verified rural producers, SHGs, and authentic crafts across India.'}
          </p>
        </div>

        <div className="flex flex-wrap gap-2 bg-white p-1.5 rounded-full border border-[#E5E0D5] shadow-2xs">
          {[
            { id: 'all', label: `All (${sellerTiles.length + productTiles.length})` },
            { id: 'sellers', label: `Sellers (${sellerTiles.length})` },
            { id: 'products', label: `Products (${productTiles.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={`px-4 py-1.5 rounded-full text-xs font-bold cursor-pointer transition-colors ${
                filter === tab.id
                  ? 'bg-[#1B4332] text-white'
                  : 'text-[#43524B] hover:text-[#1B4332]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* 3 Staggered Horizontal Mosaic Rows with Light White Side Vignette Fade */}
      <div className="relative">
        <div className="pointer-events-none absolute inset-y-0 left-0 w-16 sm:w-28 bg-gradient-to-r from-[#FAF9F5] to-transparent z-10" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-16 sm:w-28 bg-gradient-to-l from-[#FAF9F5] to-transparent z-10" />

        {combined.length === 0 ? (
          <div className="max-w-md mx-auto text-center py-16 text-xs text-[#5C6B63]">
            No seller or product photos in the database yet. Add products in <code>/seller</code> or <code>/admin</code> to populate the gallery.
          </div>
        ) : (
          <div className="space-y-5 overflow-hidden">
            <div className="animate-marquee-ltr gap-4">
              {row1.map((tile, idx) => renderTile({ ...tile, id: `${tile.id}-r1-${idx}` }))}
            </div>
            {row2.length > 0 && (
              <div className="animate-marquee-rtl gap-4">
                {row2.map((tile, idx) => renderTile({ ...tile, id: `${tile.id}-r2-${idx}` }))}
              </div>
            )}
            {row3.length > 0 && (
              <div className="animate-marquee-ltr gap-4">
                {row3.map((tile, idx) => renderTile({ ...tile, id: `${tile.id}-r3-${idx}` }))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
