import React, { useState } from 'react';

// Real photography URLs (Unsplash real photos) mapped by rural product/category type
const REAL_PHOTOS = {
  saree:
    'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80',
  bamboo:
    'https://images.unsplash.com/photo-1590422749897-47036da0b0ff?auto=format&fit=crop&w=800&q=80',
  pottery:
    'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=800&q=80',
  spices:
    'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=800&q=80',
  grains:
    'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=800&q=80',
  jute:
    'https://images.unsplash.com/photo-1591195853828-11db59a44f6b?auto=format&fit=crop&w=800&q=80',
  wood:
    'https://images.unsplash.com/photo-1513519245088-029295015ca6?auto=format&fit=crop&w=800&q=80',
  pickle:
    'https://images.unsplash.com/photo-1589135233689-c449a80e6248?auto=format&fit=crop&w=800&q=80',
  artisanHero:
    'https://images.unsplash.com/photo-1606722590583-6951b5ea92ef?auto=format&fit=crop&w=1000&q=80',
  weaverLoom:
    'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=900&q=80',
};

export { REAL_PHOTOS };

export default function ProductVisual({
  type = 'bamboo',
  imageUrl = '',
  alt = 'Rural product',
  className = 'w-full h-full',
}) {
  const [errored, setErrored] = useState(false);
  const src = imageUrl || REAL_PHOTOS[type] || REAL_PHOTOS.bamboo;

  if (errored) {
    return (
      <div
        className={`flex items-center justify-center bg-[#E8F3EC] text-[#1B4332] text-xs font-semibold p-3 text-center ${className}`}
      >
        {alt}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setErrored(true)}
      className={`object-cover w-full h-full ${className}`}
    />
  );
}
