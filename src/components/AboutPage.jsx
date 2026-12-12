import React, { useState } from 'react';
import {
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Layers,
  Calculator,
  QrCode,
  ShieldCheck,
  Mic,
  Users,
  CheckCircle2,
  Store,
} from 'lucide-react';
import { REAL_PHOTOS } from './ProductVisual';

const STEPS = [
  {
    id: 1,
    tag: 'Step 1 of 5 · Our Vision',
    title: 'GRAMSETU AI — Gaon to Growth (Team UTKALOOM)',
    subtitle:
      'Transforming fragmented rural production capacity into an organised, market-ready collective supply network.',
    image: REAL_PHOTOS.artisanHero,
    highlights: [
      {
        title: 'Odisha-First Pilot',
        desc: 'Beginning with Sambalpuri handloom weavers, Koraput tribal FPOs, and women Self-Help Groups (SHG Mahila).',
      },
      {
        title: 'Two Markets, One Platform',
        desc: 'Supports both B2C single-piece retail shoppers and B2B bulk wholesale buyers with automatic quantity pricing.',
      },
      {
        title: 'Direct Producer Empowerment',
        desc: 'Zero middlemen — verified artisans, farmers, and cooperatives receive direct orders and transparent payouts.',
      },
    ],
  },
  {
    id: 2,
    tag: 'Step 2 of 5 · Market Gaps',
    title: '7 Key Challenges Rural Producers Face Today',
    subtitle:
      'Existing marketplaces only list individual products. They do not help small producers coordinate to fulfil larger market demand.',
    image: REAL_PHOTOS.weaverLoom,
    highlights: [
      {
        title: 'Fragmented Capacity',
        desc: 'A buyer needs 1,000 Sambalpuri sarees, while an individual weaver only has 50–100 ready.',
      },
      {
        title: 'Hidden Stock vs. Future Capacity',
        desc: 'Most platforms mix up ready inventory with made-to-order loom capacity, causing delays and overselling.',
      },
      {
        title: 'No Cost or Quality Coordination',
        desc: 'Producers lack batch costing tools and multi-supplier quality standards when sharing a single bulk order.',
      },
    ],
  },
  {
    id: 3,
    tag: 'Step 3 of 5 · Core Innovation',
    title: 'Collective Supply Engine & Pooled Allocation',
    subtitle:
      'Multiple rural producers fulfil one large buyer requirement together — with atomic stock reservation and separate sub-orders.',
    image: REAL_PHOTOS.saree,
    highlights: [
      {
        title: '9-Step Collective Workflow',
        desc: 'Buyer RFQ → Smart Matching → Multiple Offers → Confirmed Commitments → Safe Reservation → 1 Main Order → N Sub-Orders → Collective QC → Delivery.',
      },
      {
        title: 'Multi-Seller Pooled Inventory',
        desc: 'Standardized products (like Organic Rice) pool stock across sellers automatically during instant checkout.',
      },
      {
        title: 'Automatic Dual Pricing',
        desc: 'Unit price drops automatically as buyer quantity increases across retail and wholesale tiers.',
      },
    ],
  },
  {
    id: 4,
    tag: 'Step 4 of 5 · Supporting Modules',
    title: 'FairShare CostBook, MakerPass 2.0 & VoiceSetu AI',
    subtitle:
      'Purpose-built tools for rural usability, transparent pricing, and evidence-based product traceability.',
    image: REAL_PHOTOS.bamboo,
    highlights: [
      {
        title: 'FairShare CostBook',
        desc: 'Calculates yarn, dyeing, labour, finishing, packaging, and transport costs per unit with markup guidance.',
      },
      {
        title: 'MakerPass 2.0 & Collective QC',
        desc: 'Digital product identity with Seller-submitted & Platform-checked labels, plus sample & bulk inspection tracking.',
      },
      {
        title: 'VoiceSetu AI (EN / HI / OR)',
        desc: 'Odia, Hindi, and English assisted drafting for listings — always requiring producer confirmation before saving.',
      },
    ],
  },
  {
    id: 5,
    tag: 'Step 5 of 5 · Get Started',
    title: 'Join the RuralSetu / GRAMSETU AI Ecosystem',
    subtitle:
      'Whether you are a buyer sourcing authentic rural crafts or a weaver/farmer ready to scale — start in seconds.',
    image: REAL_PHOTOS.pottery,
    highlights: [
      {
        title: 'For Buyers & Wholesalers',
        desc: 'Browse dual-priced products, place pooled instant orders, or publish a Bulk RFQ in the Procurement Desk.',
      },
      {
        title: 'For Producers (Weaver, Farmer, Artisan, SHG)',
        desc: 'Register via Become a Seller, get verified by Admin, and manage products, pricing tiers, and sub-orders.',
      },
      {
        title: 'Transparent & Auditable',
        desc: 'Every reservation, approval, and order status change is logged in the platform audit trail.',
      },
    ],
  },
];

export default function AboutPage({ onNavigateView, onOpenSellerRegister }) {
  const [stepIndex, setStepIndex] = useState(0);
  const current = STEPS[stepIndex];

  return (
    <div className="max-w-7xl mx-auto px-2 sm:px-3 py-8 space-y-6 animate-fade-up">
      {/* Top Step Progress Pills */}
      <div className="bg-white border border-[#EAE5DA] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-[#D97706]" />
          <span className="font-serif-display text-lg font-bold text-[#1B4332]">
            About GRAMSETU AI
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {STEPS.map((s, idx) => (
            <button
              key={s.id}
              onClick={() => setStepIndex(idx)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer transition-all ${
                idx === stepIndex
                  ? 'bg-[#1B4332] text-white shadow-xs'
                  : idx < stepIndex
                  ? 'bg-[#E8F3EC] text-[#1B4332]'
                  : 'bg-[#FAF9F5] text-[#5C6B63] border border-[#E2DDD2]'
              }`}
            >
              {idx + 1}. {s.tag.split('·')[1]?.trim()}
            </button>
          ))}
        </div>
      </div>

      {/* Main Step Card (Updates in-place on the same page!) */}
      <div
        key={current.id}
        className="bg-white border border-[#EAE5DA] rounded-3xl overflow-hidden shadow-sm grid lg:grid-cols-12 animate-fade-up"
      >
        {/* Left Image */}
        <div className="lg:col-span-5 relative min-h-[260px] bg-[#1B4332]">
          <img
            src={current.image}
            alt={current.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent flex flex-col justify-end p-6 text-white">
            <span className="text-[11px] font-bold uppercase tracking-wider bg-[#D97706] w-fit px-3 py-1 rounded-full">
              {current.tag}
            </span>
            <div className="font-serif-display text-xl font-bold mt-2">
              {current.title}
            </div>
          </div>
        </div>

        {/* Right Details */}
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#1B4332]">
              {current.title}
            </h2>
            <p className="text-sm text-[#43524B] leading-relaxed">
              {current.subtitle}
            </p>

            <div className="grid sm:grid-cols-3 gap-3 pt-2">
              {current.highlights.map((item) => (
                <div
                  key={item.title}
                  className="p-4 rounded-2xl bg-[#FAF9F5] border border-[#EAE5DA] space-y-1.5"
                >
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#1B4332]">
                    <CheckCircle2 className="w-4 h-4 text-[#D97706] shrink-0" />
                    <span>{item.title}</span>
                  </div>
                  <p className="text-[11px] text-[#5C6B63] leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>

            {stepIndex === 3 && (
              <div className="flex flex-wrap gap-2 pt-1 text-[11px] font-semibold text-[#1B4332]">
                <span className="inline-flex items-center gap-1 bg-[#E8F3EC] px-2.5 py-1 rounded-full">
                  <Calculator className="w-3.5 h-3.5" /> FairShare CostBook
                </span>
                <span className="inline-flex items-center gap-1 bg-[#E8F3EC] px-2.5 py-1 rounded-full">
                  <QrCode className="w-3.5 h-3.5" /> MakerPass 2.0
                </span>
                <span className="inline-flex items-center gap-1 bg-[#E8F3EC] px-2.5 py-1 rounded-full">
                  <ShieldCheck className="w-3.5 h-3.5" /> Collective QC
                </span>
                <span className="inline-flex items-center gap-1 bg-[#E8F3EC] px-2.5 py-1 rounded-full">
                  <Mic className="w-3.5 h-3.5" /> VoiceSetu AI
                </span>
              </div>
            )}

            {stepIndex === 4 && (
              <div className="flex flex-wrap gap-2.5 pt-2">
                <button
                  onClick={() => onNavigateView('products')}
                  className="bg-[#1B4332] text-white text-xs font-bold px-4 py-2.5 rounded-full cursor-pointer"
                >
                  Explore Products
                </button>
                <button
                  onClick={() => onNavigateView('procurement')}
                  className="bg-[#D97706] text-white text-xs font-bold px-4 py-2.5 rounded-full flex items-center gap-1.5 cursor-pointer"
                >
                  <Layers className="w-3.5 h-3.5" /> Open Bulk RFQ Desk
                </button>
                <button
                  onClick={onOpenSellerRegister}
                  className="border border-[#1B4332] text-[#1B4332] text-xs font-bold px-4 py-2.5 rounded-full flex items-center gap-1.5 cursor-pointer"
                >
                  <Store className="w-3.5 h-3.5" /> Become a Seller
                </button>
              </div>
            )}
          </div>

          {/* Step Navigation Footer */}
          <div className="flex items-center justify-between pt-4 border-t border-[#F0ECE1]">
            <button
              disabled={stepIndex === 0}
              onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#D8D3C8] text-xs font-bold text-[#43524B] disabled:opacity-40 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Previous
            </button>

            <span className="text-xs font-semibold text-[#5C6B63]">
              {stepIndex + 1} / {STEPS.length}
            </span>

            {stepIndex < STEPS.length - 1 ? (
              <button
                onClick={() => setStepIndex((i) => Math.min(STEPS.length - 1, i + 1))}
                className="flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#1B4332] hover:bg-[#143326] text-white text-xs font-bold cursor-pointer btn-hover"
              >
                Next <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                onClick={() => setStepIndex(0)}
                className="flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#D97706] hover:bg-[#B45309] text-white text-xs font-bold cursor-pointer"
              >
                <Users className="w-3.5 h-3.5" /> Restart Guide
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
