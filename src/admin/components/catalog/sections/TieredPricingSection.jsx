import React from 'react';
import { DollarSign, Plus, Trash2, Lock, ShieldCheck } from 'lucide-react';

export const TieredPricingSection = ({ formData, setFormData }) => {
  const allowCustom = formData.allowCustomQuantity !== false;
  const capAtNext = formData.capAtNextTier !== false;
  const qtyStep = formData.customQuantityStep || 1;

  return (
    <div className="space-y-4 animate-in fade-in duration-150">
      {/* Custom Quantity & Smart Pricing Controls */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-3xs space-y-4">
        <div className="border-b border-slate-100 pb-3">
          <h4 className="font-bold text-slate-900 text-[14px] uppercase tracking-wider text-blue-600 flex items-center gap-2 m-0">
            <Lock className="w-4 h-4" /> Quantity Rules &amp; Custom Order Protection
          </h4>
          <p className="text-[12.5px] text-slate-500 mt-0.5 mb-0">
            Control whether customers can type odd custom quantities (like 499 pcs) or must pick preset packs only.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <label className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={allowCustom}
              onChange={(e) => setFormData({ ...formData, allowCustomQuantity: e.target.checked })}
              className="mt-1 w-4 h-4 accent-blue-600"
            />
            <div>
              <span className="block text-[13px] font-bold text-slate-900">Allow Custom Quantity</span>
              <span className="block text-[11px] text-slate-500 font-medium mt-0.5">
                Turn OFF for fixed-pack products (e.g. Visiting Cards 100/200/500/1000 only).
              </span>
            </div>
          </label>

          <label className="flex items-start gap-3 p-3.5 rounded-xl bg-emerald-50/60 border border-emerald-200 cursor-pointer">
            <input
              type="checkbox"
              checked={capAtNext}
              onChange={(e) => setFormData({ ...formData, capAtNextTier: e.target.checked })}
              className="mt-1 w-4 h-4 accent-emerald-600"
            />
            <div>
              <span className="block text-[13px] font-bold text-emerald-950 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> Next-Tier Price Cap
              </span>
              <span className="block text-[11px] text-emerald-800/80 font-medium mt-0.5">
                Stops 499 pcs (₹873) from costing more than 500 pcs (₹500).
              </span>
            </div>
          </label>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700">
              Quantity Step (+/- Increment)
            </label>
            <input
              type="number"
              min="1"
              step="1"
              value={qtyStep}
              disabled={!allowCustom}
              onChange={(e) => setFormData({ ...formData, customQuantityStep: Math.max(1, parseInt(e.target.value, 10) || 1) })}
              className="w-full p-2 rounded-lg border border-slate-200 bg-white font-bold text-sm text-slate-900 disabled:opacity-50"
            />
            <span className="block text-[10.5px] text-slate-400 font-medium">
              e.g. 1 (default), 50, or 100
            </span>
          </div>
        </div>
      </div>

      {/* Volume Quantity Discount Matrix */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-3xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h4 className="font-bold text-slate-900 text-[14px] uppercase tracking-wider text-blue-600 flex items-center gap-2">
              <DollarSign className="w-4 h-4" /> Volume Quantity Discount Matrix
            </h4>
            <p className="text-[13px] text-slate-500 mt-0.5">Automatically calculates tiered discounts based on order quantity threshold</p>
          </div>
          <button
            type="button"
            onClick={() => {
              const currentTiers = formData.tieredPricing || [];
              const lastMin = currentTiers.length > 0 ? currentTiers[currentTiers.length - 1].tierMin + 500 : 500;
              const lastPrice = currentTiers.length > 0 ? Math.max(currentTiers[currentTiers.length - 1].pricePerUnit - 0.5, 1) : 4.0;
              setFormData({
                ...formData,
                tieredPricing: [...currentTiers, { tierMin: lastMin, pricePerUnit: lastPrice }]
              });
            }}
            className="px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-600 font-bold text-[13px] flex items-center gap-1.5 border border-blue-200 cursor-pointer shadow-3xs"
          >
            <Plus className="w-3.5 h-3.5" /> Add Tier Rule
          </button>
        </div>

        <div className="space-y-2">
          <div className="grid grid-cols-12 gap-3 px-3 py-2 bg-slate-100/70 rounded-xl text-[10px] font-bold text-slate-500 uppercase tracking-wider">
            <span className="col-span-5">Minimum Quantity (pcs)</span>
            <span className="col-span-5">Price Per Unit (₹)</span>
            <span className="col-span-2 text-right">Action</span>
          </div>

          {(formData.tieredPricing || []).map((tier, idx) => (
            <div key={idx} className="grid grid-cols-12 gap-3 items-center p-2 rounded-xl bg-slate-50 border border-slate-200 hover:border-slate-300 transition">
              <div className="col-span-5">
                <input
                  type="number"
                  min="1"
                  value={tier.tierMin}
                  onChange={(e) => {
                    const newTiers = [...formData.tieredPricing];
                    newTiers[idx].tierMin = parseInt(e.target.value, 10) || 1;
                    setFormData({ ...formData, tieredPricing: newTiers });
                  }}
                  className="w-full p-2 rounded-lg border border-slate-200 bg-white font-bold text-slate-900 text-[14px] focus:outline-none focus:border-blue-500"
                />
              </div>
              <div className="col-span-5">
                <input
                  type="number"
                  step="0.01"
                  value={tier.pricePerUnit}
                  onChange={(e) => {
                    const newTiers = [...formData.tieredPricing];
                    newTiers[idx].pricePerUnit = parseFloat(e.target.value) || 0;
                    setFormData({ ...formData, tieredPricing: newTiers });
                  }}
                  className="w-full p-2 rounded-lg border border-slate-200 bg-white font-bold text-slate-900 text-[14px] focus:outline-none focus:border-blue-500"
                />
              </div>
              <div className="col-span-2 text-right">
                <button
                  type="button"
                  onClick={() => {
                    const newTiers = formData.tieredPricing.filter((_, i) => i !== idx);
                    setFormData({ ...formData, tieredPricing: newTiers });
                  }}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition border-none bg-transparent cursor-pointer"
                  title="Delete Tier"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
