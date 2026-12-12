import React, { useState } from 'react';
import { X, Store } from 'lucide-react';

export default function SellerRegisterModal({ isOpen, onClose, onRegister }) {
  const [name, setName] = useState('');
  const [shopName, setShopName] = useState('');
  const [village, setVillage] = useState('');
  const [district, setDistrict] = useState('');
  const [state, setState] = useState('Odisha');
  const [story, setStory] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onRegister({
      id: `SEL-${Math.floor(200 + Math.random() * 800)}`,
      name,
      shopName,
      village,
      district,
      state,
      status: 'pending',
      rating: 0,
      joined: new Date().toISOString().slice(0, 10),
      story: story || 'Rural artisan & direct producer.',
      process: 'Handcrafted using traditional village techniques.',
    });
    setName('');
    setShopName('');
    setVillage('');
    setDistrict('');
    setStory('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-[#FAF9F5] border border-[#DCD6C8] rounded-2xl max-w-md w-full overflow-hidden shadow-2xl">
        <div className="px-5 py-4 bg-white border-b border-[#E5E0D5] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Store className="w-5 h-5 text-[#1B4332]" />
            <h3 className="font-serif-display text-lg font-bold text-[#1B4332]">
              Activate Seller Account
            </h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-[#EFECE4] cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3 text-xs">
          <p className="text-[#5C6B63]">
            Already a buyer? Activate seller mode on your RuralSetu account. Admin will verify your village/craft details.
          </p>
          <div>
            <label className="font-semibold text-[#43524B]">Artisan / Farmer Name</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Sunita Devi"
              className="w-full mt-1 px-3 py-2 bg-white border border-[#D8D3C8] rounded-lg outline-none focus:border-[#1B4332]"
            />
          </div>
          <div>
            <label className="font-semibold text-[#43524B]">Shop / SHG / FPO Name</label>
            <input
              required
              value={shopName}
              onChange={(e) => setShopName(e.target.value)}
              placeholder="e.g., Kalahandi Organic Collective"
              className="w-full mt-1 px-3 py-2 bg-white border border-[#D8D3C8] rounded-lg outline-none focus:border-[#1B4332]"
            />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="font-semibold text-[#43524B]">Village</label>
              <input
                required
                value={village}
                onChange={(e) => setVillage(e.target.value)}
                placeholder="Village"
                className="w-full mt-1 px-2.5 py-2 bg-white border border-[#D8D3C8] rounded-lg"
              />
            </div>
            <div>
              <label className="font-semibold text-[#43524B]">District</label>
              <input
                required
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                placeholder="District"
                className="w-full mt-1 px-2.5 py-2 bg-white border border-[#D8D3C8] rounded-lg"
              />
            </div>
            <div>
              <label className="font-semibold text-[#43524B]">State</label>
              <select
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="w-full mt-1 px-2 py-2 bg-white border border-[#D8D3C8] rounded-lg"
              >
                {['Odisha', 'Bihar', 'West Bengal', 'Rajasthan', 'Gujarat', 'Assam'].map((st) => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="font-semibold text-[#43524B]">Your Craft / Farm Story</label>
            <textarea
              rows={2}
              value={story}
              onChange={(e) => setStory(e.target.value)}
              placeholder="Tell buyers about your craft or produce..."
              className="w-full mt-1 px-3 py-2 bg-white border border-[#D8D3C8] rounded-lg outline-none"
            />
          </div>
          <button
            type="submit"
            className="w-full bg-[#1B4332] hover:bg-[#143326] text-white font-bold py-2.5 rounded-xl cursor-pointer"
          >
            Submit for Admin Approval
          </button>
        </form>
      </div>
    </div>
  );
}
