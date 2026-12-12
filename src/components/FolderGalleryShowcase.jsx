import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { REAL_PHOTOS } from './ProductVisual';

export const ARCHIVE_FOLDERS = [
  {
    id: 'handloom',
    tabLabel: 'CODE_001 // HANDLOOM',
    tabTop: 'top-[12%]',
    code: '01-A',
    title: 'SAMBALPURI IKAT',
    region: 'Bargarh & Sonepur, Odisha',
    summary:
      'Handwoven tie-dye silk and cotton sarees crafted by traditional weaver collectives. Available for both single retail pieces and pooled bulk orders.',
    image: '/hero/slide1.jpg',
    paperBg: '#EAE3D2',
    spineBg: '#D8D1C0',
    textColor: '#1F2621',
  },
  {
    id: 'bamboo',
    tabLabel: 'CODE_002 // BAMBOO',
    tabTop: 'top-[22%]',
    code: '02-B',
    title: 'BAMBOO & CANE',
    region: 'Koraput & Balasore',
    summary:
      'Eco-friendly handmade bamboo baskets, cycles, lamps, and household decor engineered for durability and zero plastic waste.',
    image: '/hero/slide2.jpg',
    paperBg: '#6F7D8C',
    spineBg: '#5C6978',
    textColor: '#F3F5F7',
  },
  {
    id: 'pottery',
    tabLabel: 'CODE_003 // TERRACOTTA',
    tabTop: 'top-[32%]',
    code: '03-C',
    title: 'TERRACOTTA ART',
    region: 'Barpali & Khurda',
    summary:
      'Wheel-thrown clay pottery, painted earthen pots, and home accents shaped by rural artisan families using natural river clay.',
    image: '/heritage/konark.jpg',
    paperBg: '#B08963',
    spineBg: '#9B7550',
    textColor: '#1F160E',
  },
  {
    id: 'heritage',
    tabLabel: 'CODE_004 // HERITAGE',
    tabTop: 'top-[42%]',
    code: '04-D',
    title: 'TEMPLE CRAFTS',
    region: 'Puri & Konark',
    summary:
      'Sacred motif carvings, pattachitra scrolls, and traditional stonework inspired by Odisha’s iconic Jagannath & Konark heritage.',
    image: '/heritage/jagannath.jpg',
    paperBg: '#DCD9CC',
    spineBg: '#C8C5B8',
    textColor: '#1A1F1B',
  },
  {
    id: 'exports',
    tabLabel: 'CODE_005 // EXPORTS',
    tabTop: 'top-[52%]',
    code: '05-E',
    title: 'GLOBAL EXPORTS',
    region: 'Pan-India & Export Ready',
    summary:
      'Consolidated bulk supply network connecting rural harvests and crafts directly with institutional buyers, retailers, and global markets.',
    image: '/hero/slide3.jpg',
    paperBg: '#1D2421',
    spineBg: '#4C5446',
    textColor: '#F4F2EC',
  },
];

export default function FolderGalleryShowcase({ products = [], siteContent = {}, onExplore }) {
  const [activeIdx, setActiveIdx] = useState(0);

  if (siteContent.showFolderGallery === false) return null;

  const overrides = siteContent.folderPages || {};
  const folders = ARCHIVE_FOLDERS.map((f, idx) => {
    const ov = overrides[f.id] || {};
    const matched = products[idx];
    return {
      ...f,
      title: ov.title || f.title,
      region: ov.region || f.region,
      summary: ov.summary || f.summary,
      image: ov.image || matched?.imageUrl || f.image || REAL_PHOTOS.artisanHero,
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
    <section className="max-w-7xl mx-auto px-2 sm:px-3 pt-2">
      <div className="flex w-full h-[560px] sm:h-[640px] overflow-hidden rounded-2xl shadow-[0_24px_60px_-20px_rgba(0,0,0,0.45)] border border-[#B9B3A4] bg-[#202420]">
        {/* Permanent Left Master Archive Spine (matches reference left rail) */}
        <div
          className="relative w-16 sm:w-28 shrink-0 bg-[#A7A192] text-[#2F332A] flex flex-col justify-between items-center py-6 px-2 border-r border-black/25 shadow-[6px_0_18px_rgba(0,0,0,0.28)] z-30 select-none"
          style={{
            backgroundImage:
              'repeating-linear-gradient(90deg, rgba(0,0,0,0.035) 0px, rgba(0,0,0,0.035) 1px, transparent 1px, transparent 3px)',
          }}
        >
          {/* Protruding Top Archive Tab */}
          <div
            className="hidden sm:flex items-center justify-center absolute top-[6%] -right-[22px] h-28 w-[22px] bg-[#A7A192] border border-l-0 border-black/20 rounded-r-xl shadow-md z-40"
            style={{
              clipPath: 'polygon(0 0, 100% 10%, 100% 90%, 0 100%)',
            }}
          >
            <span
              className="text-[9px] font-extrabold tracking-widest uppercase text-[#2F332A]"
              style={{ writingMode: 'vertical-rl' }}
            >
              ARCHIVE LOG
            </span>
          </div>

          <span className="text-[9px] font-extrabold tracking-widest uppercase opacity-75">
            FILE_01//
          </span>

          <div
            className="font-extrabold tracking-tight text-2xl sm:text-5xl leading-none uppercase opacity-85 whitespace-nowrap"
            style={{ writingMode: 'vertical-rl' }}
          >
            GRAMSETU_01-05
          </div>

          <div
            className="text-[9px] sm:text-[10px] font-semibold opacity-75 leading-tight text-center"
            style={{ writingMode: 'vertical-rl' }}
          >
            Rural Craft Studies · Heritage · Collective
          </div>
        </div>

        {/* Stacked Vertical Tabbed Folders */}
        <div className="flex-1 flex relative overflow-hidden">
          {folders.map((folder, idx) => {
            const isActive = idx === activeIdx;
            return (
              <div
                key={folder.id}
                onClick={() => handleSelect(idx)}
                style={{
                  backgroundColor: folder.paperBg,
                  color: folder.textColor,
                  zIndex: isActive ? 20 : 15 - idx,
                  backgroundImage:
                    'repeating-linear-gradient(90deg, rgba(255,255,255,0.035) 0px, rgba(255,255,255,0.035) 1px, transparent 1px, transparent 4px)',
                }}
                className={`relative h-full transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer border-r border-black/30 shadow-[8px_0_24px_rgba(0,0,0,0.35)] ${
                  isActive
                    ? 'flex-[5.5] min-w-[240px]'
                    : 'flex-[0.65] sm:flex-[0.55] min-w-[46px] hover:brightness-105'
                }`}
              >
                {/* Staggered Protruding Chamfered Folder Tab on Right Edge */}
                <div
                  style={{
                    backgroundColor: folder.spineBg,
                    clipPath: 'polygon(0 0, 100% 10%, 100% 90%, 0 100%)',
                  }}
                  className={`absolute ${folder.tabTop} -right-[24px] h-32 w-[24px] flex items-center justify-center border border-l-0 border-black/20 shadow-[4px_2px_10px_rgba(0,0,0,0.25)] z-30 transition-opacity duration-300 ${
                    isActive ? 'opacity-0 pointer-events-none' : 'opacity-100'
                  }`}
                >
                  <span
                    className="text-[8px] font-extrabold tracking-widest uppercase whitespace-nowrap"
                    style={{ writingMode: 'vertical-rl' }}
                  >
                    {folder.tabLabel}
                  </span>
                </div>

                {/* Collapsed Vertical Preview Strip (editorial photo sliver + typography) */}
                {!isActive && (
                  <div className="relative w-full h-full overflow-hidden flex flex-col justify-between p-2">
                    <img
                      src={folder.image}
                      alt={folder.title}
                      className="absolute inset-0 w-full h-full object-cover opacity-55 mix-blend-multiply pointer-events-none"
                    />
                    <div className="relative z-10 text-[9px] font-extrabold tracking-widest border-b border-current/30 pb-1">
                      {folder.code}
                    </div>
                    <div
                      className="relative z-10 font-extrabold text-sm sm:text-base tracking-[0.18em] uppercase whitespace-nowrap self-center rotate-180"
                      style={{ writingMode: 'vertical-rl' }}
                    >
                      {folder.title}
                    </div>
                    <div className="relative z-10 text-[8px] font-bold tracking-widest uppercase opacity-75">
                      0{idx + 1} //
                    </div>
                  </div>
                )}

                {/* Expanded Full Folder View (slides smoothly left -> right) */}
                {isActive && (
                  <div className="w-full h-full grid md:grid-cols-12 animate-fade-up">
                    <div className="md:col-span-5 p-6 sm:p-9 flex flex-col justify-between border-r border-black/15">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-[10px] font-extrabold tracking-widest uppercase border-b border-current/25 pb-2">
                          <span>{folder.tabLabel}</span>
                          <span>{folder.code}</span>
                        </div>
                        <h3 className="font-serif-display text-3xl sm:text-4xl font-extrabold leading-tight tracking-tight pt-2">
                          {folder.title}
                        </h3>
                        <div className="text-xs font-bold uppercase tracking-wider opacity-75">
                          {folder.region}
                        </div>
                        <p className="text-xs sm:text-sm leading-relaxed opacity-85 pt-3">
                          {folder.summary}
                        </p>
                      </div>

                      <div className="space-y-3 pt-4 border-t border-current/20">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (onExplore) onExplore();
                          }}
                          className="inline-flex items-center gap-2 bg-[#1B4332] hover:bg-[#143326] text-white text-xs font-bold px-5 py-2.5 rounded-lg shadow-md cursor-pointer transition-colors"
                        >
                          Open Full Archive <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                        <div className="text-[10px] font-bold uppercase tracking-widest opacity-65">
                          FILE {idx + 1} / {folders.length} · Click anywhere to move onward →
                        </div>
                      </div>
                    </div>

                    <div className="hidden md:block md:col-span-7 relative overflow-hidden p-4">
                      <div className="relative w-full h-full overflow-hidden border border-black/25 shadow-inner">
                        <img
                          src={folder.image}
                          alt={folder.title}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute top-3 right-3 bg-black/65 text-white text-[10px] font-bold tracking-widest uppercase px-2.5 py-1">
                          {folder.code} · VERIFIED
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
