import React, { useState } from 'react';
import { X, Store, Sparkles, Sprout, Hammer, Users, ArrowLeft } from 'lucide-react';

const SELLER_CATEGORIES = [
  {
    id: 'Weaver',
    title: 'Weaver',
    desc: 'Traditional handloom workers & textile producers',
    icon: Sparkles,
    bg: 'bg-[#FDF0E8]',
    border: 'border-[#F3D5C0]',
    accent: 'text-[#9A3412]',
  },
  {
    id: 'Farmer',
    title: 'Farmer',
    desc: 'Farmers & agricultural produce collectives',
    icon: Sprout,
    bg: 'bg-[#FEF7E0]',
    border: 'border-[#FDE68A]',
    accent: 'text-[#854D0E]',
  },
  {
    id: 'Artisan',
    title: 'Artisan',
    desc: 'Handmade craft, bamboo, pottery & wood makers',
    icon: Hammer,
    bg: 'bg-[#E8F3EC]',
    border: 'border-[#CBE2D3]',
    accent: 'text-[#1B4332]',
  },
  {
    id: 'SHG Mahila',
    title: 'SHG Mahila',
    desc: 'Women-led Self Help Groups & cooperatives',
    icon: Users,
    bg: 'bg-[#F3E8FF]',
    border: 'border-[#E9D5FF]',
    accent: 'text-[#6B21A8]',
  },
];

export default function SellerRegisterModal({ isOpen, categories = [], onClose, onRegister }) {
  const [sellerCategory, setSellerCategory] = useState(null);
  const [entityType, setEntityType] = useState('Individual');
  const [sellingCategories, setSellingCategories] = useState([]);
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [shopName, setShopName] = useState('');
  const [state, setState] = useState('Odisha');
  const [district, setDistrict] = useState('');
  const [block, setBlock] = useState('');
  const [village, setVillage] = useState('');

  // Category-specific fields
  const [primaryType, setPrimaryType] = useState(''); // Handloom type / Crop types / Craft category / SHG reg
  const [productsList, setProductsList] = useState(''); // Textile / Agri / Handmade / Group products
  const [experienceOrArea, setExperienceOrArea] = useState(''); // Years exp / Farming area / Member count
  const [details, setDetails] = useState(''); // Workshop / Farm location / Group activity

  if (!isOpen) return null;

  const toggleSellingCat = (catId) => {
    setSellingCategories((prev) =>
      prev.includes(catId) ? prev.filter((id) => id !== catId) : [...prev, catId]
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onRegister({
      id: `SEL-${Math.floor(200 + Math.random() * 800)}`,
      sellerCategory,
      entityType,
      sellingCategories,
      name,
      mobile,
      email,
      shopName: shopName || `${name} (${sellerCategory})`,
      village,
      block,
      district,
      state,
      primaryType,
      productsList,
      experienceOrArea,
      status: 'pending',
      rejectionReason: '',
      rating: 0,
      joined: new Date().toISOString().slice(0, 10),
      story: details || `${sellerCategory} from ${village || district}, ${state}.`,
      process: `${primaryType} · ${productsList}`,
    });

    setSellerCategory(null);
    setName('');
    setMobile('');
    setEmail('');
    setShopName('');
    setDistrict('');
    setBlock('');
    setVillage('');
    setPrimaryType('');
    setProductsList('');
    setExperienceOrArea('');
    setDetails('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[#FAF9F5] border border-[#DCD6C8] rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl my-auto animate-fade-up">
        <div className="px-6 py-4 bg-[#1B4332] text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Store className="w-5 h-5 text-[#FBBF24]" />
            <div>
              <h3 className="font-serif-display text-lg font-bold leading-tight">
                Become a Seller on GRAMSETU AI
              </h3>
              <p className="text-[11px] text-[#D1FAE5]">
                {sellerCategory
                  ? `Step 2: ${sellerCategory} Registration Form`
                  : 'Step 1: Choose your rural producer category'}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-full hover:bg-white/10 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {!sellerCategory ? (
          <div className="p-6 space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              {SELLER_CATEGORIES.map((cat) => {
                const Icon = cat.icon;
                return (
                  <button
                    key={cat.id}
                    onClick={() => setSellerCategory(cat.id)}
                    className={`${cat.bg} ${cat.border} border rounded-2xl p-5 text-left cursor-pointer card-hover space-y-2`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`w-10 h-10 rounded-xl bg-white flex items-center justify-center shadow-2xs ${cat.accent}`}>
                        <Icon className="w-5 h-5" />
                      </span>
                      <span className="text-[10px] font-bold uppercase tracking-wider bg-white/80 px-2.5 py-0.5 rounded-full text-[#1A2421]">
                        Select →
                      </span>
                    </div>
                    <div className={`font-serif-display text-lg font-bold ${cat.accent}`}>
                      {cat.title}
                    </div>
                    <p className="text-xs text-[#43524B]">{cat.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-3.5 text-xs max-h-[78vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setSellerCategory(null)}
              className="flex items-center gap-1 text-xs font-bold text-[#1B4332] hover:underline cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Change Category ({sellerCategory})
            </button>

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="font-semibold text-[#43524B]">
                  {sellerCategory === 'SHG Mahila' ? 'Group Leader Name' : 'Full Name'}
                </label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter full name"
                  className="w-full mt-1 px-3 py-2 bg-white border border-[#D8D3C8] rounded-xl outline-none focus:border-[#1B4332]"
                />
              </div>
              <div>
                <label className="font-semibold text-[#43524B]">
                  {sellerCategory === 'SHG Mahila' ? 'SHG Group Name' : 'Shop / Workshop / Farm Name'}
                </label>
                <input
                  required
                  value={shopName}
                  onChange={(e) => setShopName(e.target.value)}
                  placeholder={sellerCategory === 'SHG Mahila' ? 'e.g., Maa Samaleswari SHG' : 'e.g., Attabira Handloom'}
                  className="w-full mt-1 px-3 py-2 bg-white border border-[#D8D3C8] rounded-xl outline-none focus:border-[#1B4332]"
                />
              </div>

              <div>
                <label className="font-semibold text-[#43524B]">Mobile Number</label>
                <input
                  type="tel"
                  required
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full mt-1 px-3 py-2 bg-white border border-[#D8D3C8] rounded-xl"
                />
              </div>
              <div>
                <label className="font-semibold text-[#43524B]">Entity Type</label>
                <select
                  value={entityType}
                  onChange={(e) => setEntityType(e.target.value)}
                  className="w-full mt-1 px-3 py-2 bg-white border border-[#D8D3C8] rounded-xl"
                >
                  {['Individual', 'Shop / Trader', 'SHG (Self-Help Group)', 'Co-operative'].map((et) => (
                    <option key={et}>{et}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-semibold text-[#43524B]">Email Address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="seller@example.com"
                  className="w-full mt-1 px-3 py-2 bg-white border border-[#D8D3C8] rounded-xl"
                />
              </div>
            </div>

            {categories.length > 0 && (
              <div>
                <label className="font-semibold text-[#43524B] block mb-1">
                  Product Categories You Sell (Select one or more)
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {categories.map((c) => {
                    const active = sellingCategories.includes(c.id);
                    return (
                      <button
                        type="button"
                        key={c.id}
                        onClick={() => toggleSellingCat(c.id)}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border cursor-pointer ${
                          active
                            ? 'bg-[#1B4332] text-white border-[#1B4332]'
                            : 'bg-white text-[#43524B] border-[#D8D3C8]'
                        }`}
                      >
                        {active ? '✓ ' : '+ '}{c.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Location: State, District, Block, Village */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div>
                <label className="font-semibold text-[#43524B]">State</label>
                <select
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full mt-1 px-2.5 py-2 bg-white border border-[#D8D3C8] rounded-xl"
                >
                  {['Odisha', 'Bihar', 'West Bengal', 'Rajasthan', 'Gujarat', 'Assam'].map((st) => (
                    <option key={st}>{st}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-semibold text-[#43524B]">District</label>
                <input
                  required
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  placeholder="District"
                  className="w-full mt-1 px-2.5 py-2 bg-white border border-[#D8D3C8] rounded-xl"
                />
              </div>
              <div>
                <label className="font-semibold text-[#43524B]">Block</label>
                <input
                  required
                  value={block}
                  onChange={(e) => setBlock(e.target.value)}
                  placeholder="Block"
                  className="w-full mt-1 px-2.5 py-2 bg-white border border-[#D8D3C8] rounded-xl"
                />
              </div>
              <div>
                <label className="font-semibold text-[#43524B]">Village</label>
                <input
                  required
                  value={village}
                  onChange={(e) => setVillage(e.target.value)}
                  placeholder="Village"
                  className="w-full mt-1 px-2.5 py-2 bg-white border border-[#D8D3C8] rounded-xl"
                />
              </div>
            </div>

            {/* Category-Specific Fields */}
            <div className="grid sm:grid-cols-2 gap-3 p-3.5 rounded-2xl bg-[#E8F3EC]/60 border border-[#CBE2D3]">
              <div>
                <label className="font-semibold text-[#1B4332]">
                  {sellerCategory === 'Weaver' && 'Handloom Type'}
                  {sellerCategory === 'Farmer' && 'Crop Types'}
                  {sellerCategory === 'Artisan' && 'Craft Category'}
                  {sellerCategory === 'SHG Mahila' && 'SHG Registration Details (Optional)'}
                </label>
                <input
                  required={sellerCategory !== 'SHG Mahila'}
                  value={primaryType}
                  onChange={(e) => setPrimaryType(e.target.value)}
                  placeholder={
                    sellerCategory === 'Weaver'
                      ? 'e.g., Pit Loom / Throw-shuttle Ikat'
                      : sellerCategory === 'Farmer'
                      ? 'e.g., Kalajeera Rice, Turmeric, Millets'
                      : sellerCategory === 'Artisan'
                      ? 'e.g., Bamboo, Terracotta, Woodcraft'
                      : 'e.g., Mission Shakti Reg #1234'
                  }
                  className="w-full mt-1 px-3 py-2 bg-white border border-[#D8D3C8] rounded-xl"
                />
              </div>

              <div>
                <label className="font-semibold text-[#1B4332]">
                  {sellerCategory === 'Weaver' && 'Years of Experience'}
                  {sellerCategory === 'Farmer' && 'Farming Area (Acres)'}
                  {sellerCategory === 'Artisan' && 'Years of Experience'}
                  {sellerCategory === 'SHG Mahila' && 'Number of Group Members'}
                </label>
                <input
                  required
                  value={experienceOrArea}
                  onChange={(e) => setExperienceOrArea(e.target.value)}
                  placeholder={
                    sellerCategory === 'Farmer'
                      ? 'e.g., 4.5 Acres'
                      : sellerCategory === 'SHG Mahila'
                      ? 'e.g., 18 members'
                      : 'e.g., 12 years'
                  }
                  className="w-full mt-1 px-3 py-2 bg-white border border-[#D8D3C8] rounded-xl"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="font-semibold text-[#1B4332]">
                  {sellerCategory === 'Weaver' && 'Textile Products'}
                  {sellerCategory === 'Farmer' && 'Available Agricultural Products'}
                  {sellerCategory === 'Artisan' && 'Handmade Product Types'}
                  {sellerCategory === 'SHG Mahila' && 'Products Manufactured by Group'}
                </label>
                <input
                  required
                  value={productsList}
                  onChange={(e) => setProductsList(e.target.value)}
                  placeholder="List your main products..."
                  className="w-full mt-1 px-3 py-2 bg-white border border-[#D8D3C8] rounded-xl"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="font-semibold text-[#1B4332]">
                  {sellerCategory === 'Farmer'
                    ? 'Farm Location & Cultivation Notes'
                    : sellerCategory === 'SHG Mahila'
                    ? 'Group Activity Details'
                    : 'Workshop / Working-Place Details'}
                </label>
                <textarea
                  rows={2}
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder="Provide details for Admin verification..."
                  className="w-full mt-1 px-3 py-2 bg-white border border-[#D8D3C8] rounded-xl"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-[#1B4332] hover:bg-[#143326] text-white font-bold py-2.5 rounded-xl cursor-pointer"
            >
              Submit {sellerCategory} Application for Admin Approval
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
