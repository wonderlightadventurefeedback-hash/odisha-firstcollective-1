import React, { useState } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { REAL_PHOTOS } from './ProductVisual';

const DEFAULT_FOLDERS = [
  {
    id: 'handloom',
    code: 'CRAFT_01 // HANDLOOM',
    title: 'SAMBALPURI IKAT',
    region: 'Bargarh & Sonepur, Odisha',
    summary:
      'Handwoven tie-dye silk and cotton sarees crafted by traditional weaver collectives. Available for both single retail pieces and pooled bulk orders.',
    image: '/hero/slide1.jpg',
    bg: 'bg-[#E9E4D8]',
    text: 'text-[#1F2A24]',
    tabBg: 'bg-[#DCD5C4]',
  },
  {
    id: 'bamboo',
    code: 'CRAFT_02 // BAMBOO',
    title: 'BAMBOO & CANE',
    region: 'Koraput & Balasore',
    summary:
      'Eco-friendly handmade bamboo baskets, cycles, lamps, and household decor engineered for durability and zero plastic waste.',
    image: '/hero/slide2.jpg',
    bg: 'bg-[#F4EEE1]',
    text: 'text-[#2D2418]',
    tabBg: 'bg-[#E6DCC6]',
  },
  {
    id: 'pottery',
    code: 'CRAFT_03 // POTTERY',
    title: 'TERRACOTTA ART',
    region: 'Barpali & Khurda',
    summary:
      'Wheel-thrown clay pottery, painted earthen pots, and home accents shaped by rural artisan families using natural river clay.',
    image: '/heritage/konark.jpg',
    bg: 'bg-[#D6DDE3]',
    text: 'text-[#1B252E]',
    tabBg: 'bg-[#C2CDD7]',
  },
  {
    id: 'heritage',
    code: 'CRAFT_04 // HERITAGE',
    title: 'TEMPLE CRAFTS',
    region: 'Puri & Konark',
    summary:
      'Sacred motif carvings, pattachitra scrolls, and traditional stonework inspired by Odisha’s iconic Jagannath & Konark heritage.',
    image: '/heritage/jagannath.jpg',
    bg: 'bg-[#C8A782]',
    text: 'text-[#2B1D0F]',
    tabBg: 'bg-[#B6936B]',
  },
  {
    id: 'eco',
    code: 'CRAFT_05 // LOGISTICS',
    title: 'GLOBAL EXPORTS',
    region: 'Pan-India & Export Ready',
    summary:
      'Consolidated bulk supply network connecting rural harvests and crafts directly with institutional buyers, retailers, and global markets.',
    image: '/hero/slide3.jpg',
    bg: 'bg-[#1D2421]',
    text: 'text-[#F6F4EF]',
    tabBg: 'bg-[#2C3732]',
  },
  {
    id: 'chakras',
    code: 'CRAFT_06 // ARCHIVE',
    title: 'SHG COLLECTIVE',
    region: 'Mission Shakti Clusters',
    summary:
      'Women-led Self-Help Groups pooling ready stock and future capacity to fulfill 1,000+ unit wholesale RFQs fairly and transparently.',
    image: '/heritage/konarkwheel.jpg',
    bg: 'bg-[#D8D6CB]',
    text: 'text-[#262B23]',
    tabBg: 'bg-[#C4C1B2]',
  },
];

export default function FolderGalleryShowcase({ products = [], onExplore }) {
  const [activeIdx, setActiveIdx] = useState(0);

  const folders = DEFAULT_FOLDERS.map((f, idx) => {
    const matched = products[idx];
    return {
      ...f,
      image: matched?.imageUrl || f.image || REAL_PHOTOS.artisanHero,
    };
  });

  const handleSelect = (idx) => {
    if (idx === activeIdx) {
      setActiveIdx((prev) => (prev + 1) % folders.length);
    } else {
      setActiveIdx(idx);
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-2 sm:px-3 pt-4 space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-[#B45309]">
            <Sparkles className="w-3.5 h-3.5" /> Interactive Craft Archive
          </div>
          <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#1B4332]">
            Rural Craft Gallery Showcase
          </h2>
        </div>
        <div className="text-xs text-[#5C6B63]">
          Click any folder tab to slide open · Click again to move onward
        </div>
      </div>

      {/* Horizontal Accordion Vertical-Tab Folders */}
      <div className="flex w-full h-[380px] sm:h-[430px] overflow-hidden rounded-3xl border border-[#D8D0C0] shadow-[0_20px_50px_-20px_rgba(27,67,50,0.22)] bg-[#EFEAE0]">
        {folders.map((folder, idx) => {
          const isActive = idx === activeIdx;
          return (
            <button
              key={folder.id}
              type="button"
              onClick={() => handleSelect(idx)}
              className={`relative flex overflow-hidden text-left transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer border-r border-black/15 last:border-r-0 ${
                folder.bg
              } ${folder.text} ${
                isActive ? 'flex-[6] min-w-[240px]' : 'flex-[0.65] sm:flex-[0.55] min-w-[44px] hover:brightness-95'
              }`}
            >
              {/* Protruding Index Tab Label on Top-Right Spine */}
              <div
                className={`absolute top-6 right-0 z-20 ${folder.tabBg} px-1.5 py-3 rounded-l-lg shadow-sm border border-r-0 border-black/10 transition-opacity duration-300 ${
                  isActive ? 'opacity-0 pointer-events-none' : 'opacity-100'
                }`}
              >
                <span
                  className="block text-[9px] font-extrabold tracking-widest uppercase whitespace-nowrap opacity-80"
                  style={{ writingMode: 'vertical-rl' }}
                >
                  {folder.code}
                </span>
              </div>

              {/* Collapsed Vertical Spine Title */}
              {!isActive && (
                <div className="w-full h-full flex flex-col justify-between items-center py-6 px-1">
                  <span className="text-[10px] font-bold opacity-60">0{idx + 1}</span>
                  <span
                    className="font-extrabold tracking-[0.2em] text-xs sm:text-sm uppercase whitespace-nowrap rotate-180"
                    style={{ writingMode: 'vertical-rl' }}
                  >
                    {folder.title}
                  </span>
                  <span className="text-[9px] font-bold opacity-50">FILE_{idx + 1}</span>
                </div>
              )}

              {/* Expanded Full Folder Content (slides open smoothly left -> right) */}
              {isActive && (
                <div className="w-full h-full grid md:grid-cols-12 animate-fade-up">
                  <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between">
                    <div className="space-y-2">
                      <span className="inline-block text-[10px] font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-full bg-black/10">
                        {folder.code}
                      </span>
                      <h3 className="font-serif-display text-2xl sm:text-3xl font-extrabold leading-tight">
                        {folder.title}
                      </h3>
                      <div className="text-xs font-semibold opacity-75">{folder.region}</div>
                      <p className="text-xs sm:text-sm leading-relaxed opacity-85 pt-2 max-w-md">
                        {folder.summary}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-4">
                      <span
                        onClick={(e) => {
                          e.stopPropagation();
                          if (onExplore) onExplore();
                        }}
                        className="inline-flex items-center gap-1.5 bg-[#1B4332] hover:bg-[#143326] text-white text-xs font-bold px-4 py-2 rounded-xl shadow-sm transition-colors"
                      >
                        Explore Collection <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                      <span className="text-[11px] font-semibold opacity-70">
                        Slide {idx + 1} of {folders.length} · Click folder for next →
                      </span>
                    </div>
                  </div>

                  <div className="hidden md:block md:col-span-6 relative overflow-hidden">
                    <img
                      src={folder.image}
                      alt={folder.title}
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-black/20 via-transparent to-transparent" />
                  </div>
                </div>
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}
