import React, { useState } from 'react';
import { Calculator, Mic, CheckCircle2, Sparkles } from 'lucide-react';
import { formatINR } from '../utils/pricing';

export function FairShareCostBook({ costBook, onSaveCostSheet }) {
  const [productName, setProductName] = useState('Sambalpuri Pasapalli Saree');
  const [batchQty, setBatchQty] = useState(10);
  const [yarnCost, setYarnCost] = useState(8500);
  const [dyeingCost, setDyeingCost] = useState(3200);
  const [labourCost, setLabourCost] = useState(9000);
  const [finishingCost, setFinishingCost] = useState(1200);
  const [packagingCost, setPackagingCost] = useState(600);
  const [transportCost, setTransportCost] = useState(800);
  const [overheadsCost, setOverheadsCost] = useState(700);
  const [markupPercent, setMarkupPercent] = useState(25);

  const totalBatchCost =
    Number(yarnCost) +
    Number(dyeingCost) +
    Number(labourCost) +
    Number(finishingCost) +
    Number(packagingCost) +
    Number(transportCost) +
    Number(overheadsCost);

  const qty = Math.max(1, Number(batchQty) || 1);
  const unitCost = totalBatchCost / qty;
  const suggestedPrice = unitCost * (1 + Number(markupPercent) / 100);
  const grossMarginPct = suggestedPrice > 0 ? ((suggestedPrice - unitCost) / suggestedPrice) * 100 : 0;

  const handleSave = (e) => {
    e.preventDefault();
    onSaveCostSheet({
      id: `CB-${Math.floor(100 + Math.random() * 900)}`,
      productName,
      batchQty: qty,
      totalBatchCost,
      unitCost,
      markupPercent: Number(markupPercent),
      suggestedPrice,
      createdAt: new Date().toISOString().slice(0, 10),
    });
  };

  return (
    <div className="space-y-5 animate-fade-up">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-xl bg-[#1B4332] text-[#FBBF24] flex items-center justify-center">
            <Calculator className="w-5 h-5" />
          </span>
          <div>
            <h2 className="text-lg font-bold text-slate-900">FairShare CostBook</h2>
            <p className="text-xs text-slate-500">
              Transparent batch production costing & suggested pricing calculator (not a guaranteed market price).
            </p>
          </div>
        </div>

        <form onSubmit={handleSave} className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="sm:col-span-2">
            <label className="font-semibold text-slate-700">Product / Batch Name</label>
            <input
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl"
            />
          </div>
          <div>
            <label className="font-semibold text-slate-700">Batch Quantity (units)</label>
            <input
              type="number"
              min={1}
              value={batchQty}
              onChange={(e) => setBatchQty(e.target.value)}
              className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl font-bold"
            />
          </div>
          <div>
            <label className="font-semibold text-slate-700">Target Markup on Cost (%)</label>
            <input
              type="number"
              min={0}
              value={markupPercent}
              onChange={(e) => setMarkupPercent(e.target.value)}
              className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl font-bold text-[#1B4332]"
            />
          </div>

          {[
            ['Yarn / Raw Material (₹)', yarnCost, setYarnCost],
            ['Dyeing & Processing (₹)', dyeingCost, setDyeingCost],
            ['Weaver / Artisan Labour (₹)', labourCost, setLabourCost],
            ['Finishing (₹)', finishingCost, setFinishingCost],
            ['Packaging (₹)', packagingCost, setPackagingCost],
            ['Transport (₹)', transportCost, setTransportCost],
            ['Allocated Overheads (₹)', overheadsCost, setOverheadsCost],
          ].map(([label, val, setter]) => (
            <div key={label}>
              <label className="font-semibold text-slate-600">{label}</label>
              <input
                type="number"
                min={0}
                value={val}
                onChange={(e) => setter(e.target.value)}
                className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl"
              />
            </div>
          ))}

          <div className="flex items-end">
            <button
              type="submit"
              className="w-full bg-[#1B4332] hover:bg-[#143326] text-white font-bold py-2.5 rounded-xl cursor-pointer"
            >
              Save Cost Sheet
            </button>
          </div>
        </form>

        {/* Outputs */}
        <div className="grid sm:grid-cols-4 gap-3 pt-2">
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-[11px] text-slate-500">Total Batch Cost</div>
            <div className="text-lg font-extrabold text-slate-900">{formatINR(totalBatchCost)}</div>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-[11px] text-slate-500">Estimated Cost / Unit</div>
            <div className="text-lg font-extrabold text-slate-900">{formatINR(unitCost)}</div>
          </div>
          <div className="p-3.5 rounded-xl bg-[#E8F3EC] border border-[#B7DEC6]">
            <div className="text-[11px] text-[#1B4332] font-semibold">
              Suggested Price ({markupPercent}% Markup)
            </div>
            <div className="text-lg font-extrabold text-[#1B4332]">{formatINR(suggestedPrice)}</div>
          </div>
          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200">
            <div className="text-[11px] text-amber-900 font-semibold">Gross Margin on Price</div>
            <div className="text-lg font-extrabold text-amber-900">{grossMarginPct.toFixed(1)}%</div>
          </div>
        </div>
      </div>

      {costBook.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-2">
          <h3 className="text-sm font-bold text-slate-900">Saved Cost Sheets</h3>
          {costBook.map((cb) => (
            <div key={cb.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs flex justify-between">
              <span>
                <strong>{cb.productName}</strong> ({cb.batchQty} units)
              </span>
              <span className="font-bold text-[#1B4332]">
                Unit Cost: {formatINR(cb.unitCost || 2400)} → Suggested: {formatINR(cb.suggestedPrice || 3000)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function VoiceSetuAssistant({ onDraftToProduct }) {
  const [language, setLanguage] = useState('or');
  const [speechInput, setSpeechInput] = useState(
    '25 Sambalpuri Cotton Saree ready stock at 3100 rupees'
  );
  const [draft, setDraft] = useState(null);

  const handleGenerateDraft = () => {
    const qtyMatch = speechInput.match(/\d+/);
    const qty = qtyMatch ? Number(qtyMatch[0]) : 20;
    setDraft({
      title: speechInput.replace(/\d+/g, '').trim().slice(0, 48) || 'Handloom Product Draft',
      physicalStock: qty,
      retailPrice: 3400,
      wholesalePrice: 3100,
      note: 'Draft prepared by VoiceSetu AI. Please review and confirm before saving.',
    });
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 max-w-2xl animate-fade-up">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-xl bg-[#D97706] text-white flex items-center justify-center">
            <Mic className="w-5 h-5" />
          </span>
          <div>
            <h2 className="text-lg font-bold text-slate-900">VoiceSetu AI Assistant</h2>
            <p className="text-xs text-slate-500">
              Odia / Hindi / English assisted drafting. AI drafts only — producer must confirm before saving.
            </p>
          </div>
        </div>
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          className="text-xs border border-slate-200 rounded-xl px-3 py-1.5 font-semibold"
        >
          <option value="or">ଓଡ଼ିଆ (Odia)</option>
          <option value="hi">हिन्दी (Hindi)</option>
          <option value="en">English</option>
        </select>
      </div>

      <textarea
        rows={3}
        value={speechInput}
        onChange={(e) => setSpeechInput(e.target.value)}
        placeholder="Speak or type product details, stock & rate..."
        className="w-full px-3.5 py-2.5 text-xs border border-slate-200 rounded-xl outline-none focus:border-[#1B4332]"
      />

      <button
        onClick={handleGenerateDraft}
        className="bg-[#1B4332] text-white text-xs font-bold px-4 py-2.5 rounded-xl flex items-center gap-1.5 cursor-pointer"
      >
        <Sparkles className="w-4 h-4 text-[#FBBF24]" />
        Prepare Listing Draft (No Auto-Save)
      </button>

      {draft && (
        <div className="p-4 rounded-xl bg-[#E8F3EC] border border-[#B7DEC6] space-y-2 text-xs">
          <div className="font-bold text-[#1B4332] flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" />
            Draft Ready for Your Confirmation
          </div>
          <div><strong>Draft Title:</strong> {draft.title}</div>
          <div><strong>Ready Stock:</strong> {draft.physicalStock} pieces</div>
          <div><strong>Retail / Wholesale:</strong> ₹{draft.retailPrice} / ₹{draft.wholesalePrice}</div>
          <p className="text-[11px] text-[#43524B]">{draft.note}</p>
          <button
            onClick={() => {
              onDraftToProduct(draft);
              setDraft(null);
            }}
            className="bg-[#D97706] text-white font-bold px-4 py-2 rounded-lg cursor-pointer"
          >
            Confirm & Save Draft to My Products
          </button>
        </div>
      )}
    </div>
  );
}
