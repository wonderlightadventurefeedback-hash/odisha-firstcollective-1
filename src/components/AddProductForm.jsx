import React, { useState } from 'react';
import { Upload, CheckCircle2, Loader2 } from 'lucide-react';
import { uploadProductImage } from '../utils/supabaseClient';

export default function AddProductForm({
  categories,
  sellers = [],
  defaultSellerId,
  allowSellerSelect = false,
  initialProduct = null,
  onAddProduct,
  onDone,
}) {
  const [title, setTitle] = useState(initialProduct?.title || '');
  const [categoryId, setCategoryId] = useState(initialProduct?.categoryId || categories[0]?.id || 'handloom');
  const [sellerId, setSellerId] = useState(initialProduct?.sellerId || defaultSellerId || sellers[0]?.id || 'SEL-ADMIN');
  const [unit, setUnit] = useState(initialProduct?.unit || 'piece');
  const [stock, setStock] = useState(initialProduct?.physicalStock ?? initialProduct?.stock ?? 100);
  const [futureCapacity, setFutureCapacity] = useState(initialProduct?.futureCapacity ?? 100);
  const [retailPrice, setRetailPrice] = useState(initialProduct?.retailPrice ?? 350);
  const [wholesalePrice, setWholesalePrice] = useState(initialProduct?.wholesalePrice ?? 240);
  const [minWholesaleQty, setMinWholesaleQty] = useState(initialProduct?.minWholesaleQty ?? 20);
  const [superBulkPrice, setSuperBulkPrice] = useState(
    initialProduct?.pricingTiers?.[initialProduct.pricingTiers.length - 1]?.price ?? 210
  );
  const [parentProductId, setParentProductId] = useState(initialProduct?.parentProductId || '');
  const [variety, setVariety] = useState(initialProduct?.variety || '');
  const [grade, setGrade] = useState(initialProduct?.grade || 'Standard A');
  const [pooledOptIn, setPooledOptIn] = useState(initialProduct?.pooledOptIn ?? true);
  const [description, setDescription] = useState(initialProduct?.description || '');

  const [imageUrl, setImageUrl] = useState(initialProduct?.imageUrl || '');
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState('');

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadStatus('Uploading to Supabase Storage...');
    const res = await uploadProductImage(file);
    setUploading(false);
    if (res.url) {
      setImageUrl(res.url);
      setUploadStatus(
        res.storageUploaded
          ? 'Uploaded to Supabase Storage ✓'
          : 'Preview ready (run schema.sql to enable Storage bucket)'
      );
    } else {
      setUploadStatus('Upload failed');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const cat = categories.find((c) => c.id === categoryId);
    const retail = Number(retailPrice);
    const wholesale = Number(wholesalePrice);
    const minBulk = Number(minWholesaleQty);
    const superBulk = Number(superBulkPrice);
    const phys = Number(stock);

    onAddProduct({
      ...(initialProduct || {}),
      id: initialProduct?.id || `PROD-${Math.floor(100 + Math.random() * 900)}`,
      title,
      categoryId,
      sellerId: allowSellerSelect ? sellerId : defaultSellerId || sellerId,
      retailPrice: retail,
      wholesalePrice: wholesale,
      minWholesaleQty: minBulk,
      physicalStock: phys,
      reservedStock: initialProduct?.reservedStock ?? 0,
      futureCapacity: Number(futureCapacity),
      committedCapacity: initialProduct?.committedCapacity ?? 0,
      stock: phys,
      unit,
      badge: initialProduct?.badge || 'NEW',
      isSample: false,
      rating: initialProduct?.rating ?? 5.0,
      reviewsCount: initialProduct?.reviewsCount ?? 0,
      visualType: cat?.visualType || 'bamboo',
      imageUrl,
      parentProductId: parentProductId.trim(),
      variety: variety.trim(),
      grade: grade.trim(),
      pooledOptIn,
      description:
        description || `Rural product listed directly to GRAMSETU AI database.`,
      pricingTiers: [
        { minQty: 1, maxQty: Math.max(1, Math.floor(minBulk / 2) - 1), price: retail, label: 'Retail' },
        {
          minQty: Math.max(2, Math.floor(minBulk / 2)),
          maxQty: minBulk - 1,
          price: Math.round((retail + wholesale) / 2),
          label: 'Small Pack',
        },
        { minQty: minBulk, maxQty: minBulk * 2 + 9, price: wholesale, label: 'Wholesale' },
        { minQty: minBulk * 2 + 10, maxQty: null, price: superBulk, label: 'Super Bulk' },
      ],
    });

    setTitle('');
    setDescription('');
    setImageUrl('');
    setUploadStatus('');
    if (onDone) onDone();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 max-w-3xl animate-fade-up"
    >
      <h2 className="text-lg font-bold text-slate-900">
        {initialProduct ? `Edit Product (${initialProduct.id})` : 'Add Product with Direct Image Upload & Dual Pricing'}
      </h2>

      {/* Direct Image Upload Box */}
      <div className="p-4 rounded-xl bg-slate-50 border border-dashed border-slate-300 flex flex-wrap items-center gap-4">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt="Uploaded preview"
            className="w-20 h-20 rounded-xl object-cover border border-slate-200"
          />
        ) : (
          <div className="w-20 h-20 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-400">
            <Upload className="w-6 h-6" />
          </div>
        )}
        <div className="flex-1 min-w-[200px] space-y-1.5 text-xs">
          <div className="font-bold text-slate-800">Upload Product Photo (Supabase Storage)</div>
          <input
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            className="block w-full text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-[#1B4332] file:text-white hover:file:bg-[#143326] cursor-pointer"
          />
          {uploading && (
            <div className="flex items-center gap-1.5 text-[#1B4332] font-semibold">
              <Loader2 className="w-3.5 h-3.5 animate-spin" /> {uploadStatus}
            </div>
          )}
          {!uploading && uploadStatus && (
            <div className="flex items-center gap-1 text-emerald-700 font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" /> {uploadStatus}
            </div>
          )}
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4 text-xs">
        <div className="sm:col-span-2">
          <label className="font-semibold text-slate-700">Product Name</label>
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Handwoven Sambalpuri Cotton Saree"
            className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-[#1B4332]"
          />
        </div>

        {allowSellerSelect && sellers.length > 0 && (
          <div className="sm:col-span-2">
            <label className="font-semibold text-slate-700">Assign Producer / Seller</label>
            <select
              value={sellerId}
              onChange={(e) => setSellerId(e.target.value)}
              className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl bg-white"
            >
              {sellers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.shopName} ({s.name} · {s.state})
                </option>
              ))}
            </select>
          </div>
        )}

        <div>
          <label className="font-semibold text-slate-700">Category</label>
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl bg-white"
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div>
            <label className="font-semibold text-slate-700">Unit</label>
            <input
              required
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              className="w-full mt-1 px-2.5 py-2 border border-slate-200 rounded-xl"
            />
          </div>
          <div>
            <label className="font-semibold text-slate-700">Ready</label>
            <input
              type="number"
              required
              min={0}
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              className="w-full mt-1 px-2.5 py-2 border border-slate-200 rounded-xl"
            />
          </div>
          <div>
            <label className="font-semibold text-slate-700">Future Cap</label>
            <input
              type="number"
              min={0}
              value={futureCapacity}
              onChange={(e) => setFutureCapacity(e.target.value)}
              className="w-full mt-1 px-2.5 py-2 border border-slate-200 rounded-xl"
            />
          </div>
        </div>

        <div>
          <label className="font-semibold text-slate-700">Retail Price (₹)</label>
          <input
            type="number"
            required
            min={1}
            value={retailPrice}
            onChange={(e) => setRetailPrice(e.target.value)}
            className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl font-bold"
          />
        </div>
        <div>
          <label className="font-semibold text-slate-700">Wholesale Price (₹)</label>
          <input
            type="number"
            required
            min={1}
            value={wholesalePrice}
            onChange={(e) => setWholesalePrice(e.target.value)}
            className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl font-bold text-[#1B4332]"
          />
        </div>
        <div>
          <label className="font-semibold text-slate-700">Min Wholesale Qty</label>
          <input
            type="number"
            required
            min={2}
            value={minWholesaleQty}
            onChange={(e) => setMinWholesaleQty(e.target.value)}
            className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl"
          />
        </div>
        <div>
          <label className="font-semibold text-slate-700">Super Bulk Price (₹)</label>
          <input
            type="number"
            required
            min={1}
            value={superBulkPrice}
            onChange={(e) => setSuperBulkPrice(e.target.value)}
            className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl"
          />
        </div>
        <div className="sm:col-span-2 p-3.5 rounded-xl bg-[#E8F3EC]/60 border border-[#CBE2D3] space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="font-bold text-[#1B4332]">Multi-Seller Pooled Inventory Settings</span>
            <label className="flex items-center gap-1.5 font-semibold text-[#1B4332] cursor-pointer">
              <input
                type="checkbox"
                checked={pooledOptIn}
                onChange={(e) => setPooledOptIn(e.target.checked)}
                className="accent-[#1B4332]"
              />
              Opt-in to Pooled Fulfillment
            </label>
          </div>
          <div className="grid sm:grid-cols-3 gap-2.5">
            <div>
              <label className="font-semibold text-[#43524B]">Standardized Parent ID</label>
              <input
                value={parentProductId}
                onChange={(e) => setParentProductId(e.target.value)}
                placeholder="e.g., STD-RICE-KALA"
                className="w-full mt-1 px-3 py-2 bg-white border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="font-semibold text-[#43524B]">Variety / Spec</label>
              <input
                value={variety}
                onChange={(e) => setVariety(e.target.value)}
                placeholder="e.g., Heirloom Organic"
                className="w-full mt-1 px-3 py-2 bg-white border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="font-semibold text-[#43524B]">Quality Grade</label>
              <input
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
                placeholder="e.g., Grade A"
                className="w-full mt-1 px-3 py-2 bg-white border border-slate-200 rounded-xl"
              />
            </div>
          </div>
        </div>

        <div className="sm:col-span-2">
          <label className="font-semibold text-slate-700">Description</label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Craft materials, dimensions, and bulk packaging details..."
            className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={uploading}
        className="bg-[#1B4332] hover:bg-[#143326] disabled:bg-slate-400 text-white font-bold text-xs px-6 py-2.5 rounded-xl cursor-pointer"
      >
        {initialProduct ? 'Update Product in Database' : 'Save Product to Database'}
      </button>
    </form>
  );
}
