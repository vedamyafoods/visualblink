import React, { useState } from 'react';
import {
  Grid,
  Plus,
  Trash2,
  CheckCircle2,
  Search,
  FolderPlus,
  Layers,
  Sparkles
} from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import { DEFAULT_CATALOG_CATEGORIES } from '../../../services/firebase';

const createSlug = (str) =>
  (str || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const CategoryManager = () => {
  const { catalogCategories = [], updateCatalogCategories } = useAdmin();
  const [searchTerm, setSearchTerm] = useState('');
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  // Add Main Category Modal State
  const [showAddCatModal, setShowAddCatModal] = useState(false);
  const [newCatTitle, setNewCatTitle] = useState('');

  // Dedicated Add Subcategory Modal State (Choose Parent Category!)
  const [showAddSubcatModal, setShowAddSubcatModal] = useState(false);
  const [targetParentCatId, setTargetParentCatId] = useState('');
  const [modalSubcatName, setModalSubcatName] = useState('');
  const [modalSubcatTag, setModalSubcatTag] = useState('');

  // Inline Quick Add Subcategory per Card
  const [activeSubcatInput, setActiveSubcatInput] = useState(null);
  const [newSubcatName, setNewSubcatName] = useState('');
  const [newSubcatTag, setNewSubcatTag] = useState('');

  const triggerToast = (msg) => {
    setToastMsg(msg);
    setShowSuccessToast(true);
    setTimeout(() => setShowSuccessToast(false), 3000);
  };

  const categories = catalogCategories && catalogCategories.length > 0
    ? catalogCategories
    : DEFAULT_CATALOG_CATEGORIES;

  // Merge standard 14 print categories without wiping existing custom ones
  const handleLoad14Preset = async () => {
    const existingBySlug = new Map();
    categories.forEach((c) => existingBySlug.set(createSlug(c.title), c));

    const merged = [...categories];
    DEFAULT_CATALOG_CATEGORIES.forEach((presetCat) => {
      const slug = createSlug(presetCat.title);
      const found = existingBySlug.get(slug);
      if (!found) {
        merged.push(presetCat);
      } else {
        const existingSubs = new Set((found.items || []).map((s) => createSlug(s.name)));
        const missingSubs = (presetCat.items || []).filter((s) => !existingSubs.has(createSlug(s.name)));
        if (missingSubs.length > 0) {
          const idx = merged.findIndex((x) => x.id === found.id);
          if (idx >= 0) {
            merged[idx] = {
              ...merged[idx],
              items: [...(merged[idx].items || []), ...missingSubs]
            };
          }
        }
      }
    });

    await updateCatalogCategories(merged);
    triggerToast('Merged standard 14 print categories & subcategories cleanly.');
  };

  // Add New Main Category
  const handleAddMainCategory = async () => {
    if (!newCatTitle.trim()) return;
    const title = newCatTitle.trim();
    const catId = createSlug(title) || `cat_${Date.now()}`;

    if (categories.some((c) => createSlug(c.title) === createSlug(title))) {
      alert(`Category "${title}" already exists.`);
      return;
    }

    const updated = [
      ...categories,
      {
        id: catId,
        title,
        categoryQuery: title,
        items: []
      }
    ];
    await updateCatalogCategories(updated);
    setNewCatTitle('');
    setShowAddCatModal(false);
    triggerToast(`Added Main Category "${title}". Now you can add subcategories inside it!`);
  };

  // Save Subcategory inside chosen Parent Category (Modal or Inline)
  const addSubcategoryToParent = async (parentIdOrTitle, subNameRaw, tagRaw) => {
    const subName = (subNameRaw || '').trim();
    if (!subName || !parentIdOrTitle) return false;

    let added = false;
    const updatedCategories = categories.map((cat) => {
      if (cat.id === parentIdOrTitle || cat.title === parentIdOrTitle) {
        const currentItems = cat.items || [];
        if (currentItems.some((s) => createSlug(s.name) === createSlug(subName))) {
          return cat;
        }
        added = true;
        return {
          ...cat,
          items: [
            ...currentItems,
            {
              id: `${cat.id}_${createSlug(subName)}`,
              name: subName,
              search: subName,
              tag: (tagRaw || '').trim() || 'Print & Custom'
            }
          ]
        };
      }
      return cat;
    });

    if (!added) {
      alert(`Subcategory "${subName}" already exists in that category.`);
      return false;
    }

    await updateCatalogCategories(updatedCategories);
    triggerToast(`Added subcategory "${subName}" cleanly.`);
    return true;
  };

  const handleDeleteMainCategory = async (catId, catTitle) => {
    if (window.confirm(`Delete Main Category "${catTitle}" and its subcategory list?`)) {
      const updated = categories.filter((c) => c.id !== catId && c.title !== catTitle);
      await updateCatalogCategories(updated);
      triggerToast(`Deleted category "${catTitle}".`);
    }
  };

  const handleDeleteSubcategory = async (catId, subIdx, subName) => {
    const updated = categories.map((cat) => {
      if (cat.id === catId) {
        return { ...cat, items: (cat.items || []).filter((_, idx) => idx !== subIdx) };
      }
      return cat;
    });
    await updateCatalogCategories(updated);
    triggerToast(`Removed subcategory "${subName}".`);
  };

  const filteredCategories = categories.filter((cat) => {
    const q = searchTerm.toLowerCase().trim();
    if (!q) return true;
    const matchesTitle = (cat.title || '').toLowerCase().includes(q);
    const matchesSubs = (cat.items || []).some((sub) => (sub.name || '').toLowerCase().includes(q));
    return matchesTitle || matchesSubs;
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-200 pb-12">
      {showSuccessToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#07152F] text-white px-5 py-3 rounded-2xl shadow-2xl border border-blue-500/40 flex items-center gap-3 text-[13.5px] font-bold">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-gradient-to-r from-[#07152F] via-[#0b1d3f] to-slate-900 p-6 rounded-3xl text-white shadow-xl border border-slate-800">
        <div>
          <span className="px-3 py-0.5 rounded-full bg-blue-500/20 text-blue-300 text-[10px] font-bold border border-blue-400/30 uppercase tracking-widest inline-block mb-1.5">
            Catalog Taxonomy (Separate from Header Menus)
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight flex items-center gap-2.5 m-0">
            <Grid className="w-6 h-6 text-[#025afc]" />
            Main Categories &amp; Dependent Subcategories
          </h2>
          <p className="text-[13.5px] text-slate-300 max-w-2xl mt-1 mb-0">
            Har Subcategory apni Main Category ke andar save hoti hai. Product add karte waqt ya website par Category choose karne par sirf usi ke subcategories open honge.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleLoad14Preset}
            className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs flex items-center gap-1.5 border border-white/20 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300" /> Load Standard 14 Categories
          </button>

          <button
            type="button"
            onClick={() => {
              setTargetParentCatId(categories[0]?.id || '');
              setModalSubcatName('');
              setModalSubcatTag('');
              setShowAddSubcatModal(true);
            }}
            className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 border-none cursor-pointer shadow-md"
          >
            <Layers className="w-3.5 h-3.5" /> + Add Subcategory
          </button>

          <button
            type="button"
            onClick={() => setShowAddCatModal(true)}
            className="px-4 py-2.5 rounded-xl bg-[#025afc] hover:bg-[#6a32f0] text-white font-bold text-xs flex items-center gap-1.5 border-none cursor-pointer shadow-lg"
          >
            <Plus className="w-4 h-4" /> + Add Main Category
          </button>
        </div>
      </div>

      {/* Search & Summary */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="relative flex-1 min-w-[220px] max-w-md">
          <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search categories or subcategories..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-[13.5px] font-semibold focus:outline-none focus:border-[#025afc] text-slate-800"
          />
        </div>

        <div className="text-[13.5px] text-slate-500 font-bold">
          Main Categories: <strong className="text-slate-900">{categories.length}</strong> | Subcategories:{' '}
          <strong className="text-[#025afc]">{categories.reduce((acc, c) => acc + (c.items?.length || 0), 0)}</strong>
        </div>
      </div>

      {/* Category Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredCategories.map((category) => {
          const subitems = category.items || [];
          return (
            <div
              key={category.id || category.title}
              className="bg-white rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-all flex flex-col justify-between overflow-hidden"
            >
              <div className="p-4 bg-slate-50 border-b border-slate-200/80 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-[#025afc] shrink-0">
                    <Grid className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-bold text-sm text-slate-900 truncate m-0">{category.title}</h3>
                    <span className="text-[11px] text-slate-400 font-semibold block">
                      {subitems.length} subcategories
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleDeleteMainCategory(category.id, category.title)}
                  className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition border-none bg-transparent cursor-pointer"
                  title="Delete Category"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="p-4 space-y-2 flex-1">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    Subcategories
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveSubcatInput(activeSubcatInput === category.id ? null : category.id)}
                    className="text-[12px] font-bold text-[#025afc] hover:underline flex items-center gap-1 cursor-pointer border-none bg-transparent"
                  >
                    <Plus className="w-3.5 h-3.5" /> Quick Add
                  </button>
                </div>

                {activeSubcatInput === category.id && (
                  <div className="p-3 bg-blue-50/70 border border-blue-200 rounded-xl space-y-2 mb-2">
                    <input
                      type="text"
                      value={newSubcatName}
                      onChange={(e) => setNewSubcatName(e.target.value)}
                      placeholder="Subcategory Name (e.g. Spot UV)"
                      className="w-full p-2 rounded-lg border border-blue-300 bg-white text-xs font-bold focus:outline-none"
                    />
                    <input
                      type="text"
                      value={newSubcatTag}
                      onChange={(e) => setNewSubcatTag(e.target.value)}
                      placeholder="Short Tag (optional)"
                      className="w-full p-2 rounded-lg border border-blue-200 bg-white text-xs font-medium focus:outline-none"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setActiveSubcatInput(null)}
                        className="px-2.5 py-1 text-xs font-semibold text-slate-500 bg-white border border-slate-200 rounded-lg cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          const ok = await addSubcategoryToParent(category.id, newSubcatName, newSubcatTag);
                          if (ok) {
                            setNewSubcatName('');
                            setNewSubcatTag('');
                            setActiveSubcatInput(null);
                          }
                        }}
                        className="px-3 py-1 text-xs font-bold text-white bg-[#025afc] rounded-lg cursor-pointer border-none"
                      >
                        Save
                      </button>
                    </div>
                  </div>
                )}

                <div className="space-y-1.5 max-h-[220px] overflow-y-auto custom-scrollbar">
                  {subitems.length === 0 ? (
                    <div className="p-3 text-center text-xs text-slate-400 font-medium italic bg-slate-50 rounded-xl">
                      No subcategories yet.
                    </div>
                  ) : (
                    subitems.map((sub, idx) => (
                      <div
                        key={sub.id || idx}
                        className="flex items-center justify-between p-2 rounded-xl bg-slate-50 border border-slate-200/70 hover:bg-slate-100/60 transition"
                      >
                        <div className="min-w-0">
                          <span className="text-[13px] font-bold text-slate-800 block truncate">{sub.name}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteSubcategory(category.id, idx, sub.name)}
                          className="p-1 text-slate-400 hover:text-red-600 border-none bg-transparent cursor-pointer shrink-0"
                          title="Remove Subcategory"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal 1: Add New Main Category */}
      {showAddCatModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
                <FolderPlus className="w-5 h-5 text-[#025afc]" />
                <span>Add New Main Category</span>
              </div>
              <button
                type="button"
                onClick={() => setShowAddCatModal(false)}
                className="w-7 h-7 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center border-none cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1.5 uppercase text-[10px] tracking-wider">
                Main Category Name *
              </label>
              <input
                type="text"
                value={newCatTitle}
                onChange={(e) => setNewCatTitle(e.target.value)}
                placeholder="e.g. Visiting Cards or Packaging & Branding"
                className="w-full p-3 rounded-xl border border-slate-200 font-bold text-sm focus:outline-none focus:border-[#025afc]"
              />
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddCatModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-600 font-bold text-xs cursor-pointer border-none"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleAddMainCategory}
                className="px-5 py-2 rounded-xl bg-[#025afc] hover:bg-[#6a32f0] text-white font-bold text-xs cursor-pointer border-none shadow-md"
              >
                Save Main Category
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal 2: Add Subcategory & Choose Parent Category */}
      {showAddSubcatModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
                <Layers className="w-5 h-5 text-emerald-600" />
                <span>Add Subcategory</span>
              </div>
              <button
                type="button"
                onClick={() => setShowAddSubcatModal(false)}
                className="w-7 h-7 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center border-none cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1 uppercase text-[10px] tracking-wider">
                  Select Parent Main Category *
                </label>
                <select
                  value={targetParentCatId}
                  onChange={(e) => setTargetParentCatId(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-200 font-bold text-sm bg-white focus:outline-none focus:border-emerald-500"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.title}
                    </option>
                  ))}
                </select>
                <span className="text-[11px] text-slate-400 font-medium mt-1 block">
                  Ye subcategory sirf isi chosen Main Category ke andar dikhegi.
                </span>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1 uppercase text-[10px] tracking-wider">
                  Subcategory Name *
                </label>
                <input
                  type="text"
                  value={modalSubcatName}
                  onChange={(e) => setModalSubcatName(e.target.value)}
                  placeholder="e.g. Spot UV / Bill Books / Paper Bags"
                  className="w-full p-3 rounded-xl border border-slate-200 font-bold text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1 uppercase text-[10px] tracking-wider">
                  Short Tag (Optional)
                </label>
                <input
                  type="text"
                  value={modalSubcatTag}
                  onChange={(e) => setModalSubcatTag(e.target.value)}
                  placeholder="e.g. Offset Print"
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddSubcatModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-600 font-bold text-xs cursor-pointer border-none"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  const ok = await addSubcategoryToParent(targetParentCatId, modalSubcatName, modalSubcatTag);
                  if (ok) {
                    setShowAddSubcatModal(false);
                  }
                }}
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs cursor-pointer border-none shadow-md"
              >
                Save Subcategory
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
