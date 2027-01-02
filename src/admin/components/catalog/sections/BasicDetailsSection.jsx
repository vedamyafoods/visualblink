import React, { useState, useMemo } from 'react';
import { Package, Plus, Check, Tag, X, Globe, RefreshCw } from 'lucide-react';

const createSlug = (str) =>
  (str || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const BasicDetailsSection = ({
  formData,
  setFormData,
  products = [],
  catalogCategories = [],
  updateCatalogCategories,
  showInlineCatInput,
  setShowInlineCatInput,
  inlineCatInput,
  setInlineCatInput,
  showInlineSubcatInput,
  setShowInlineSubcatInput,
  inlineSubcatInput,
  setInlineSubcatInput
}) => {
  const [relatedSearch, setRelatedSearch] = useState('');
  const [newKeywordInput, setNewKeywordInput] = useState('');
  const [slugCustomEdited, setSlugCustomEdited] = useState(false);
  const selectedRelatedIds = formData.relatedProductIds || [];

  // Resolve active Main Category object & ONLY its own subcategories
  const activeMainCatObj = useMemo(() => {
    const selectedSlug = createSlug(formData.category);
    if (!selectedSlug) return null;
    return (catalogCategories || []).find(
      (c) =>
        createSlug(c.title) === selectedSlug ||
        createSlug(c.categoryQuery) === selectedSlug ||
        createSlug(c.id) === selectedSlug
    ) || null;
  }, [catalogCategories, formData.category]);

  const dependentSubcategories = useMemo(() => {
    const subs = activeMainCatObj?.items || [];
    const names = subs.map((s) => (typeof s === 'string' ? s : s.name)).filter(Boolean);
    // Preserve existing legacy subcategory if already saved on this product
    if (formData.subcategory && !names.some((n) => createSlug(n) === createSlug(formData.subcategory))) {
      return [formData.subcategory, ...names];
    }
    return names;
  }, [activeMainCatObj, formData.subcategory]);

  const handleAddKeyword = (kwToAdd) => {
    const raw = typeof kwToAdd === 'string' ? kwToAdd : newKeywordInput;
    if (!raw) return;
    const parts = raw.split(',').map(s => s.trim()).filter(Boolean);
    if (parts.length === 0) return;

    const currentLower = (formData.searchAliases || []).map(s => s.toLowerCase());
    const newItems = parts.filter(p => !currentLower.includes(p.toLowerCase()));
    if (newItems.length > 0) {
      setFormData(prev => ({
        ...prev,
        searchAliases: [...(prev.searchAliases || []), ...newItems]
      }));
    }
    setNewKeywordInput('');
  };

  const handleRemoveKeyword = (indexToRemove) => {
    setFormData(prev => ({
      ...prev,
      searchAliases: (prev.searchAliases || []).filter((_, idx) => idx !== indexToRemove)
    }));
  };

  const handleKeywordKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      handleAddKeyword();
    } else if (e.key === 'Backspace' && !newKeywordInput && (formData.searchAliases || []).length > 0) {
      handleRemoveKeyword((formData.searchAliases || []).length - 1);
    }
  };

  const toggleRelatedProduct = (prodId) => {
    const current = [...selectedRelatedIds];
    const idx = current.indexOf(prodId);
    if (idx >= 0) {
      current.splice(idx, 1);
    } else {
      current.push(prodId);
    }
    setFormData({ ...formData, relatedProductIds: current });
  };

  const filteredCatalogProducts = products.filter(
    (p) => p.id !== formData.id && (p.title || '').toLowerCase().includes(relatedSearch.toLowerCase())
  );

  return (
    <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-3xs space-y-4">
      <h4 className="font-bold text-slate-900 text-[14px] uppercase tracking-wider text-blue-600 flex items-center gap-2">
        <Package className="w-4 h-4" /> Basic Details & Classification
      </h4>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="md:col-span-2">
          <label className="block font-bold text-slate-700 mb-1.5 uppercase text-[10px] tracking-wider">Product Title *</label>
          <input
            type="text"
            value={formData.title}
            onChange={(e) => {
              const nextTitle = e.target.value;
              setFormData((prev) => ({
                ...prev,
                title: nextTitle,
                slug: slugCustomEdited ? (prev.slug || '') : createSlug(nextTitle)
              }));
            }}
            required
            className="w-full p-3 rounded-xl border border-slate-200 font-bold text-slate-900 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 text-[14px]"
          />
        </div>

        <div className="md:col-span-2">
          <div className="flex items-center justify-between mb-1">
            <label className="font-bold text-blue-700 uppercase text-[10px] tracking-wider flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5" /> SEO Product URL Slug (Auto-generated &amp; Editable)
            </label>
            <button
              type="button"
              onClick={() => {
                setSlugCustomEdited(false);
                setFormData((prev) => ({ ...prev, slug: createSlug(prev.title) }));
              }}
              className="text-[10.5px] font-bold text-slate-500 hover:text-blue-600 flex items-center gap-1 bg-transparent border-none p-0 cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" /> Auto from Title
            </button>
          </div>
          <input
            type="text"
            value={formData.slug || ''}
            onChange={(e) => {
              setSlugCustomEdited(true);
              const clean = e.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+/, '');
              setFormData((prev) => ({ ...prev, slug: clean }));
            }}
            placeholder="e.g. textured-visiting-card"
            className="w-full p-2.5 rounded-xl border border-blue-200 bg-blue-50/40 font-mono font-bold text-blue-700 text-xs focus:outline-none focus:border-blue-500"
          />
          <span className="text-[10.5px] text-slate-400 font-mono block mt-1 truncate">
            Live Link: visualblink.com/product/{formData.slug || createSlug(formData.title) || 'product-slug'}
          </span>
        </div>

        <div>
          <label className="block font-bold text-slate-700 mb-1.5 uppercase text-[10px] tracking-wider">
            Base Price Per Unit (₹) *
          </label>
          <input
            type="number"
            min="0"
            step="0.01"
            required
            value={formData.basePrice !== undefined && formData.basePrice !== null ? formData.basePrice : ''}
            onChange={(e) => {
              const raw = e.target.value;
              setFormData({
                ...formData,
                basePrice: raw === '' ? '' : Math.max(0, parseFloat(raw) || 0)
              });
            }}
            placeholder="e.g. 1.00"
            className="w-full p-3 rounded-xl border border-slate-200 font-bold text-slate-900 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 text-[14px]"
          />
          <span className="text-[11px] text-slate-400 font-medium mt-1 block">
            Rate per unit (Total = Rate × Selected Qty + add-ons).
          </span>
        </div>

        <div>
          <label className="block font-bold text-slate-700 mb-1.5 uppercase text-[10px] tracking-wider">
            Default Order Quantity *
          </label>
          <input
            type="number"
            min="1"
            step="1"
            required
            value={
              formData.defaultOrderQuantity !== undefined && formData.defaultOrderQuantity !== null
                ? formData.defaultOrderQuantity
                : (formData.minOrderQty !== undefined && formData.minOrderQty !== null ? formData.minOrderQty : 100)
            }
            onChange={(e) => {
              const raw = e.target.value;
              if (raw === '') {
                setFormData({
                  ...formData,
                  defaultOrderQuantity: ''
                });
                return;
              }
              const parsed = Math.max(1, parseInt(raw, 10) || 1);
              setFormData({
                ...formData,
                defaultOrderQuantity: parsed,
                minOrderQty: formData.id ? (formData.minOrderQty ?? parsed) : parsed
              });
            }}
            placeholder="e.g. 100"
            className="w-full p-3 rounded-xl border border-slate-200 font-bold text-slate-900 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 text-[14px]"
          />
          <span className="text-[11px] text-slate-400 font-medium mt-1 block">
            Initial quantity selected on product page (separate from stock).
          </span>
        </div>

        <div>
          <label className="block font-bold text-slate-700 mb-1.5 uppercase text-[10px] tracking-wider">
            Minimum Order Qty (Lock) *
          </label>
          <input
            type="number"
            min="1"
            step="1"
            required
            value={
              formData.minOrderQty !== undefined && formData.minOrderQty !== null && formData.minOrderQty !== ''
                ? formData.minOrderQty
                : (formData.defaultOrderQuantity || 1)
            }
            onChange={(e) => {
              const raw = e.target.value;
              if (raw === '') {
                setFormData({ ...formData, minOrderQty: '' });
                return;
              }
              const parsed = Math.max(1, parseInt(raw, 10) || 1);
              setFormData({
                ...formData,
                minOrderQty: parsed,
                defaultOrderQuantity: Math.max(parsed, parseInt(formData.defaultOrderQuantity, 10) || parsed)
              });
            }}
            placeholder="e.g. 10"
            className="w-full p-3 rounded-xl border border-amber-300 bg-amber-50/30 font-bold text-slate-900 focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-100 text-[14px]"
          />
          <span className="text-[11px] text-amber-700 font-medium mt-1 block">
            Customers cannot reduce quantity below this lock (e.g. 10 pad min).
          </span>
        </div>

        <div>
          <label className="block font-bold text-slate-700 mb-1.5 uppercase text-[10px] tracking-wider">Pricing Unit *</label>
          <input
            type="text"
            value={formData.unit || 'pcs'}
            onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
            placeholder="e.g. pcs, pages, kg, bundle"
            className="w-full p-3 rounded-xl border border-slate-200 font-bold text-slate-900 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 text-[14px]"
          />
        </div>

        {/* Main Category Selector */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block font-bold text-slate-700 uppercase text-[10px] tracking-wider">Main Category *</label>
            <button
              type="button"
              onClick={() => setShowInlineCatInput(!showInlineCatInput)}
              className="text-[10px] font-bold text-blue-600 hover:text-blue-800 bg-blue-50 px-2 py-0.5 rounded-lg flex items-center gap-1 cursor-pointer border-none"
            >
              <Plus className="w-3 h-3" /> Quick Add Category
            </button>
          </div>

          {showInlineCatInput ? (
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={inlineCatInput}
                onChange={(e) => setInlineCatInput(e.target.value)}
                placeholder="e.g. Stickers & Decals"
                className="flex-1 p-2.5 rounded-xl border border-blue-400 font-semibold text-[14px] focus:outline-none focus:border-blue-600 bg-blue-50/50"
              />
              <button
                type="button"
                onClick={async () => {
                  if (inlineCatInput.trim()) {
                    const name = inlineCatInput.trim();
                    const catId = createSlug(name) || `cat_${Date.now()}`;
                    const exists = (catalogCategories || []).some(
                      (c) => createSlug(c.title) === createSlug(name)
                    );
                    if (!exists && updateCatalogCategories) {
                      await updateCatalogCategories([
                        ...(catalogCategories || []),
                        {
                          id: catId,
                          title: name,
                          categoryQuery: name,
                          items: []
                        }
                      ]);
                    }
                    setFormData({ ...formData, category: name, subcategory: '' });
                    setInlineCatInput('');
                    setShowInlineCatInput(false);
                  }
                }}
                className="px-4 py-2.5 rounded-xl bg-blue-600 text-white font-bold text-[14px] hover:bg-blue-700 cursor-pointer border-none shrink-0 shadow-3xs"
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => setShowInlineCatInput(false)}
                className="px-2 py-2 text-slate-400 hover:text-slate-600 border-none bg-transparent cursor-pointer shrink-0"
              >
                ✕
              </button>
            </div>
          ) : (
            <select
              value={formData.category}
              onChange={(e) => {
                const newCat = e.target.value;
                setFormData({ ...formData, category: newCat, subcategory: '' });
              }}
              className="w-full p-3 rounded-xl border border-slate-200 font-bold text-slate-800 focus:outline-none focus:border-blue-500 bg-white text-[14px]"
            >
              {Array.from(new Set([
                ...(catalogCategories && catalogCategories.length > 0
                  ? catalogCategories.map((c) => c.title)
                  : []),
                formData.category
              ].filter(Boolean))).map((catName, idx) => (
                <option key={idx} value={catName}>{catName}</option>
              ))}
            </select>
          )}
        </div>

        {/* Subcategory / Item Type Dropdown (Strictly Filtered by Selected Main Category) */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block font-bold text-slate-700 uppercase text-[10px] tracking-wider">
              Subcategory ({formData.category || 'Select Category First'}) *
            </label>
            <button
              type="button"
              onClick={() => setShowInlineSubcatInput(!showInlineSubcatInput)}
              className="text-[10px] font-bold text-blue-600 hover:text-blue-800 bg-blue-50 px-2 py-0.5 rounded-lg flex items-center gap-1 cursor-pointer border-none"
            >
              <Plus className="w-3 h-3" /> Quick Add Subcategory
            </button>
          </div>

          {showInlineSubcatInput ? (
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={inlineSubcatInput}
                onChange={(e) => setInlineSubcatInput(e.target.value)}
                placeholder={`Add subcategory inside ${formData.category}...`}
                className="flex-1 p-2.5 rounded-xl border border-blue-400 font-semibold text-[14px] focus:outline-none focus:border-blue-600 bg-blue-50/50"
              />
              <button
                type="button"
                onClick={async () => {
                  if (inlineSubcatInput.trim() && formData.category) {
                    const subName = inlineSubcatInput.trim();
                    const catSlug = createSlug(formData.category);
                    let foundCat = false;

                    const updatedCats = (catalogCategories || []).map((c) => {
                      if (
                        createSlug(c.title) === catSlug ||
                        createSlug(c.categoryQuery) === catSlug ||
                        createSlug(c.id) === catSlug
                      ) {
                        foundCat = true;
                        const exists = (c.items || []).some((s) => createSlug(s.name) === createSlug(subName));
                        if (exists) return c;
                        return {
                          ...c,
                          items: [
                            ...(c.items || []),
                            {
                              id: `${c.id}_${createSlug(subName)}`,
                              name: subName,
                              search: subName,
                              tag: 'Print & Custom'
                            }
                          ]
                        };
                      }
                      return c;
                    });

                    // If selected category wasn't in catalogCategories yet, create it cleanly with this subcategory
                    const finalCats = foundCat
                      ? updatedCats
                      : [
                          ...updatedCats,
                          {
                            id: catSlug || `cat_${Date.now()}`,
                            title: formData.category,
                            categoryQuery: formData.category,
                            items: [
                              {
                                id: `${catSlug}_${createSlug(subName)}`,
                                name: subName,
                                search: subName,
                                tag: 'Print & Custom'
                              }
                            ]
                          }
                        ];

                    if (updateCatalogCategories) {
                      await updateCatalogCategories(finalCats);
                    }

                    setFormData({ ...formData, subcategory: subName });
                    setInlineSubcatInput('');
                    setShowInlineSubcatInput(false);
                  }
                }}
                className="px-4 py-2.5 rounded-xl bg-blue-600 text-white font-bold text-[14px] hover:bg-blue-700 cursor-pointer border-none shrink-0 shadow-3xs"
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => setShowInlineSubcatInput(false)}
                className="px-2 py-2 text-slate-400 hover:text-slate-600 border-none bg-transparent cursor-pointer shrink-0"
              >
                ✕
              </button>
            </div>
          ) : (
            <select
              value={formData.subcategory || ''}
              onChange={(e) => setFormData({ ...formData, subcategory: e.target.value })}
              className="w-full p-3 rounded-xl border border-slate-200 font-bold text-slate-800 focus:outline-none focus:border-blue-500 bg-white text-[14px]"
            >
              <option value="">
                {dependentSubcategories.length > 0
                  ? `-- Select Subcategory (${dependentSubcategories.length} in ${formData.category}) --`
                  : `-- No Subcategory in ${formData.category} (Use Quick Add) --`}
              </option>
              {dependentSubcategories.map((subName, i) => (
                <option key={`${subName}-${i}`} value={subName}>{subName}</option>
              ))}
            </select>
          )}
        </div>

        {/* Short Product Summary */}
        <div className="md:col-span-2">
          <label className="block font-bold text-slate-700 mb-1.5 uppercase text-[10px] tracking-wider">Short Product Summary *</label>
          <textarea
            rows={2}
            value={formData.summary}
            onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
            className="w-full p-3 rounded-xl border border-slate-200 font-medium text-slate-800 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 text-[14px]"
            placeholder="Brief description visible on product page..."
          />
        </div>

        {/* Point-Wise Product Description & Overview Editor */}
        <div className="md:col-span-2 bg-slate-50/80 p-4 rounded-2xl border border-slate-200/80 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <label className="block font-bold text-slate-800 uppercase text-[10.5px] tracking-wider">
                Product Description &amp; Overview (Point-Wise / Paragraph)
              </label>
              <span className="text-[11px] text-slate-500 font-medium">
                Add bullet points below to display clean point-wise highlights inside &ldquo;Product Description &amp; Overview&rdquo;.
              </span>
            </div>
            <button
              type="button"
              onClick={() =>
                setFormData((prev) => ({
                  ...prev,
                  descriptionPoints: [...(Array.isArray(prev.descriptionPoints) ? prev.descriptionPoints : []), '']
                }))
              }
              className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-1 border-none cursor-pointer shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" /> Add Bullet Point
            </button>
          </div>

          {/* Bullet Points List */}
          {Array.isArray(formData.descriptionPoints) && formData.descriptionPoints.length > 0 && (
            <div className="space-y-2">
              {formData.descriptionPoints.map((pt, pIdx) => (
                <div key={pIdx} className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-700 font-bold text-[11px] flex items-center justify-center shrink-0">
                    {pIdx + 1}
                  </span>
                  <input
                    type="text"
                    value={pt}
                    onChange={(e) => {
                      const next = [...formData.descriptionPoints];
                      next[pIdx] = e.target.value;
                      setFormData({ ...formData, descriptionPoints: next });
                    }}
                    placeholder={`Point ${pIdx + 1} (e.g. 100 Sheets per pad with sharp multicolor print)`}
                    className="flex-1 p-2.5 rounded-xl border border-slate-200 bg-white text-[13px] font-medium text-slate-800 focus:outline-none focus:border-blue-500"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const next = formData.descriptionPoints.filter((_, idx) => idx !== pIdx);
                      setFormData({ ...formData, descriptionPoints: next });
                    }}
                    className="p-2 rounded-lg text-rose-500 hover:bg-rose-50 border-none bg-transparent cursor-pointer"
                    title="Remove point"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Optional Intro / Multi-Line Textarea */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] font-bold uppercase text-slate-500">
                Additional Overview Paragraph or Multi-Line Points (One line per point)
              </span>
              {formData.description && formData.description.includes('\n') && (
                <button
                  type="button"
                  onClick={() => {
                    const lines = formData.description
                      .split(/\r?\n/)
                      .map((l) => l.replace(/^[-•*\d.)\s]+/, '').trim())
                      .filter(Boolean);
                    if (lines.length > 0) {
                      setFormData((prev) => ({
                        ...prev,
                        descriptionPoints: [...(Array.isArray(prev.descriptionPoints) ? prev.descriptionPoints : []), ...lines],
                        description: ''
                      }));
                    }
                  }}
                  className="text-[10.5px] font-bold text-blue-600 hover:underline bg-transparent border-none cursor-pointer p-0"
                >
                  Convert lines to bullet points ↑
                </button>
              )}
            </div>
            <textarea
              rows={3}
              value={formData.description || ''}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full p-3 rounded-xl border border-slate-200 bg-white font-medium text-slate-800 focus:outline-none focus:border-blue-500 text-[13.5px]"
              placeholder="Write detailed overview or press Enter between lines to auto-format as points..."
            />
          </div>
        </div>

        {/* Search Keywords / Aliases Input */}
        <div className="md:col-span-2 space-y-2">
          <div className="flex items-center justify-between">
            <label className="block font-bold text-slate-700 uppercase text-[10px] tracking-wider flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-blue-600" /> Search Keywords / Aliases (e.g. parcha, pamplet, rasid book, flex)
            </label>
            <span className="text-[11px] text-slate-400 font-semibold">
              {(formData.searchAliases || []).length} keywords active
            </span>
          </div>

          {/* Active Keywords Container */}
          <div className="min-h-[48px] p-2 bg-slate-50 border border-slate-200 rounded-xl flex flex-wrap items-center gap-1.5 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100 focus-within:bg-white transition">
            {(formData.searchAliases || []).map((alias, idx) => (
              <span
                key={`${alias}-${idx}`}
                className="inline-flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 bg-blue-50 border border-blue-200 text-blue-900 text-[12.5px] font-bold rounded-lg shadow-3xs"
              >
                <span>{alias}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveKeyword(idx)}
                  className="w-4 h-4 rounded-full hover:bg-red-100 text-slate-400 hover:text-red-600 flex items-center justify-center transition border-none cursor-pointer"
                  title={`Remove "${alias}"`}
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}

            {/* Keyword Input Box */}
            <div className="flex-1 flex items-center gap-1 min-w-[220px]">
              <input
                type="text"
                value={newKeywordInput}
                onChange={(e) => setNewKeywordInput(e.target.value)}
                onKeyDown={handleKeywordKeyDown}
                placeholder={(formData.searchAliases || []).length === 0 ? "Type keyword (e.g. parcha) and press Enter or comma..." : "Type and press Enter to add..."}
                className="w-full px-2 py-1 bg-transparent text-[13px] font-semibold text-slate-900 placeholder-slate-400 focus:outline-none"
              />
              {newKeywordInput.trim() && (
                <button
                  type="button"
                  onClick={() => handleAddKeyword()}
                  className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-[12px] font-bold rounded-lg shrink-0 cursor-pointer border-none shadow-3xs transition"
                >
                  + Add
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
            <span className="text-[11px] text-slate-500 font-medium">
              💡 Type a keyword and press <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-300 rounded text-[10px] font-mono font-bold text-slate-700">Enter</kbd> or <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-300 rounded text-[10px] font-mono font-bold text-slate-700">,</kbd> to add. Paste comma-separated text to add multiple at once.
            </span>
            <div className="flex items-center gap-1 text-[11px] text-slate-500">
              <span className="text-slate-400 font-medium">Quick add:</span>
              {['parcha', 'pamplet', 'visiting card', 'rasid book', 'flex'].filter(q => !(formData.searchAliases || []).map(s => s.toLowerCase()).includes(q.toLowerCase())).slice(0, 4).map(suggested => (
                <button
                  key={suggested}
                  type="button"
                  onClick={() => handleAddKeyword(suggested)}
                  className="px-2 py-0.5 rounded-md bg-white hover:bg-blue-50 hover:text-blue-600 text-slate-600 text-[10.5px] font-bold border border-slate-200 transition cursor-pointer shadow-3xs"
                >
                  +{suggested}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Industry / Built for Your Business Selection */}
        <div className="md:col-span-2">
          <label className="block font-bold text-slate-700 mb-1.5 uppercase text-[10px] tracking-wider">
            Industry / 'Built for Your Business' Assignment
          </label>
          <div className="flex flex-wrap gap-2">
            {['Startups', 'Restaurant', 'Events', 'Corporate'].map(industry => {
              const isSelected = (formData.industries || []).includes(industry);
              return (
                <button
                  key={industry}
                  type="button"
                  onClick={() => {
                    const current = formData.industries || [];
                    if (isSelected) {
                      setFormData({ ...formData, industries: current.filter(i => i !== industry) });
                    } else {
                      setFormData({ ...formData, industries: [...current, industry] });
                    }
                  }}
                  className={`px-3 py-1.5 rounded-lg border text-sm font-bold transition-all ${isSelected
                    ? 'bg-blue-600 text-white border-blue-600 shadow-md'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:border-slate-300'
                    }`}
                >
                  {isSelected ? '✓ ' : '+ '}{industry}
                </button>
              );
            })}
          </div>
          <span className="text-[10px] text-slate-400 font-medium mt-1 block">
            Click to assign this product to one or more industry categories shown on the homepage.
          </span>
        </div>

        {/* Related Products Selection Card Scroller */}
        <div className="md:col-span-2 pt-3 border-t border-slate-100 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <label className="block font-bold text-slate-900 text-[13px] uppercase tracking-wider text-blue-600">
                Related Products Selection (Cross-sell on Detail Page)
              </label>
              <p className="text-[11px] text-slate-500 font-medium">
                Click any product card below to select or deselect it. Selected products will show under "Related products" on storefront.
              </p>
            </div>
            <div className="flex items-center gap-2">
              {selectedRelatedIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, relatedProductIds: [] })}
                  className="text-[10px] font-bold text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 px-2.5 py-1 rounded-lg border border-red-200 cursor-pointer transition border-none"
                >
                  Clear All ({selectedRelatedIds.length})
                </button>
              )}
              <span className="text-[10.5px] font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-200">
                {selectedRelatedIds.length} Selected
              </span>
            </div>
          </div>

          {/* Horizontal Scroller Box Container */}
          <div className="bg-slate-50/80 border border-slate-200/90 rounded-2xl p-3 space-y-2">
            {products.filter(p => p.id !== formData.id).length > 4 && (
              <div className="relative">
                <input
                  type="text"
                  value={relatedSearch}
                  onChange={(e) => setRelatedSearch(e.target.value)}
                  placeholder="Type to search/filter catalog products..."
                  className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-[12px] font-medium focus:outline-none focus:border-blue-500 text-slate-800"
                />
              </div>
            )}

            <div className="flex items-center gap-3 overflow-x-auto pb-2 pt-1 custom-scrollbar">
              {filteredCatalogProducts.length === 0 ? (
                <div className="p-4 text-slate-400 font-bold text-[12px] italic text-center w-full">
                  No other products found in catalog.
                </div>
              ) : (
                filteredCatalogProducts.map((p) => {
                  const isSelected = selectedRelatedIds.includes(p.id);
                  const imgSrc = p.images?.[0] || p.image;

                  return (
                    <div
                      key={p.id}
                      onClick={() => toggleRelatedProduct(p.id)}
                      className={`w-48 shrink-0 rounded-2xl border-2 transition-all cursor-pointer overflow-hidden bg-white group select-none flex flex-col justify-between ${isSelected
                        ? 'border-blue-600 bg-blue-50/40 ring-2 ring-blue-500/20 shadow-md scale-[1.02]'
                        : 'border-slate-200/90 hover:border-blue-300 hover:shadow-sm'
                        }`}
                    >
                      {/* Product Thumbnail & Badges */}
                      <div className="h-28 bg-slate-100 relative overflow-hidden">
                        {imgSrc ? (
                          <img
                            src={imgSrc}
                            alt={p.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                          />
                        ) : (
                          <div className="w-full h-full bg-slate-100 flex flex-col items-center justify-center text-slate-400">
                            <Package className="w-6 h-6 text-slate-300" />
                          </div>
                        )}

                        {/* Top-Right Selection Badge */}
                        <div className={`absolute top-2 right-2 w-6 h-6 rounded-full flex items-center justify-center shadow-md transition-all ${isSelected ? 'bg-blue-600 text-white scale-110 font-bold text-xs' : 'bg-white/90 text-slate-400 text-[10px] border border-slate-300'
                          }`}>
                          {isSelected ? '✓' : '○'}
                        </div>

                        {/* Category Pill Tag */}
                        <span className="absolute bottom-1.5 left-1.5 px-2 py-0.5 rounded-md bg-slate-900/80 backdrop-blur-xs text-white font-bold text-[9px] uppercase tracking-wider">
                          {p.category || 'SKU'}
                        </span>
                      </div>

                      {/* Product Info */}
                      <div className="p-2.5 space-y-1">
                        <h5 className="font-bold text-[12.5px] text-slate-900 line-clamp-1 group-hover:text-blue-600 transition-colors">
                          {p.title}
                        </h5>
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-bold text-blue-600">Base ₹{p.basePrice || p.price || 0}</span>
                          {isSelected && (
                            <span className="text-[9px] font-bold uppercase text-blue-700 bg-blue-100 px-1.5 py-0.5 rounded">
                              Selected
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
