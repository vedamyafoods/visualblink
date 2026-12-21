import React, { useState, useEffect } from 'react';
import {
  subscribeToMegamenuCategories,
  saveMegamenuCategoriesToFirestore,
  subscribeToHeaderNavConfig,
  saveHeaderNavConfigToFirestore,
  DEFAULT_MEGAMENU_CATEGORIES,
  DEFAULT_HEADER_NAV_CONFIG
} from '../../../services/firebase';
import { Plus, Trash2, GripVertical, Settings2, CheckCircle2, ChevronDown, ChevronUp, Sparkles, Layers } from 'lucide-react';

// Infer default slot when a category doesn't have an explicit navSlot saved yet
const inferNavSlot = (cat) => {
  if (cat?.navSlot) return cat.navSlot;
  const t = (cat?.title || '').toLowerCase();
  const id = (cat?.id || '').toLowerCase();
  if (t.includes('printing') || t === 'print' || t.includes('design') || t.includes('invit')) {
    return 'primary';
  }
  if (t.includes('social') || t.includes('digital marketing') || id === 'digital-marketing') {
    return 'highlight';
  }
  return 'more';
};

export const MegamenuManager = () => {
  const [categories, setCategories] = useState([]);
  const [headerConfig, setHeaderConfig] = useState(DEFAULT_HEADER_NAV_CONFIG);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [loading, setLoading] = useState(true);
  const [expandedCat, setExpandedCat] = useState(null);

  useEffect(() => {
    const unsubCats = subscribeToMegamenuCategories((data) => {
      setCategories((data || DEFAULT_MEGAMENU_CATEGORIES).map((c) => ({
        ...c,
        navSlot: inferNavSlot(c)
      })));
      setLoading(false);
    });
    const unsubCfg = subscribeToHeaderNavConfig((cfg) => {
      setHeaderConfig(cfg || DEFAULT_HEADER_NAV_CONFIG);
    });
    return () => {
      unsubCats();
      unsubCfg();
    };
  }, []);

  const handleSave = async () => {
    const cleaned = categories.map((c, cIdx) => ({
      ...c,
      id: c.id || `nav_${cIdx}_${Date.now()}`,
      navSlot: inferNavSlot(c),
      items: (c.items || []).map((item, iIdx) => ({
        ...item,
        id: item.id || (item.name ? item.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') : `sub_${cIdx}_${iIdx}`)
      }))
    }));
    await saveMegamenuCategoriesToFirestore(cleaned);
    await saveHeaderNavConfigToFirestore(headerConfig);
    setCategories(cleaned);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const addCategory = () => {
    const newCat = {
      id: `nav_${Date.now()}`,
      title: 'New Menu',
      categoryQuery: 'new-menu',
      badge: '',
      navSlot: 'more',
      highlightTag: 'Growth Studio',
      items: []
    };
    setCategories([...categories, newCat]);
    setExpandedCat(newCat.id);
  };

  const removeCategory = (id) => {
    setCategories(categories.filter(c => c.id !== id));
  };

  const updateCategory = (id, field, value) => {
    setCategories(categories.map(c => c.id === id ? { ...c, [field]: value } : c));
  };

  const addDropdownItem = (catId) => {
    setCategories(categories.map(c => {
      if (c.id === catId) {
        const subId = `sub_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
        return {
          ...c,
          items: [...(c.items || []), { id: subId, name: 'New Item', search: 'new-item', tag: '' }]
        };
      }
      return c;
    }));
  };

  const updateDropdownItem = (catId, itemIdx, field, value) => {
    setCategories(categories.map(c => {
      if (c.id === catId) {
        const newItems = [...c.items];
        newItems[itemIdx] = { ...newItems[itemIdx], [field]: value };
        return { ...c, items: newItems };
      }
      return c;
    }));
  };

  const removeDropdownItem = (catId, itemIdx) => {
    setCategories(categories.map(c => {
      if (c.id === catId) {
        const newItems = [...c.items];
        newItems.splice(itemIdx, 1);
        return { ...c, items: newItems };
      }
      return c;
    }));
  };

  const moveCategory = (index, direction) => {
    const newCats = [...categories];
    const item = newCats[index];
    newCats.splice(index, 1);
    newCats.splice(index + direction, 0, item);
    setCategories(newCats);
  };

  if (loading) {
    return <div className="p-6 text-center text-slate-500">Loading Navigation Settings...</div>;
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Top Save Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
        <div>
          <h3 className="font-bold text-[16px] text-slate-900 border-b border-slate-100 pb-2 mb-1 flex items-center gap-2">
            <Settings2 className="w-5 h-5 text-blue-600" /> Dynamic Navigation Menu Manager
          </h3>
          <p className="text-[12px] text-slate-500 font-medium m-0">
            Control which items stay on Primary Header Bar, which sit inside &ldquo;&amp; More&rdquo;, and which Highlight after &ldquo;&amp; More&rdquo;.
          </p>
        </div>
        <button
          type="button"
          onClick={handleSave}
          className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-[13px] flex items-center gap-2 shadow-sm transition cursor-pointer border-none"
        >
          {saveSuccess ? <><CheckCircle2 className="w-4 h-4" /> Published!</> : 'Save Menu to Live'}
        </button>
      </div>

      {/* Special Header Slots Config (Templates & More Label) */}
      <div className="bg-blue-50/50 p-5 rounded-2xl border border-blue-200/80 grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
        <div>
          <label className="text-[10.5px] font-bold text-slate-600 uppercase tracking-wider flex items-center gap-1.5 mb-1.5">
            <Layers className="w-3.5 h-3.5 text-blue-600" /> Templates Link (Before &amp; More)
          </label>
          <div className="flex items-center gap-2.5">
            <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 bg-white px-3 py-2 rounded-xl border border-slate-200 cursor-pointer shrink-0">
              <input
                type="checkbox"
                checked={headerConfig.showTemplatesLink !== false}
                onChange={(e) => setHeaderConfig({ ...headerConfig, showTemplatesLink: e.target.checked })}
                className="accent-blue-600"
              />
              Show
            </label>
            <input
              type="text"
              value={headerConfig.templatesLabel ?? 'Templates'}
              onChange={(e) => setHeaderConfig({ ...headerConfig, templatesLabel: e.target.value })}
              placeholder="Templates"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold"
            />
          </div>
        </div>

        <div>
          <label className="text-[10.5px] font-bold text-slate-600 uppercase tracking-wider mb-1.5 block">
            &ldquo;&amp; More&rdquo; Dropdown Label
          </label>
          <input
            type="text"
            value={headerConfig.moreLabel ?? '& More'}
            onChange={(e) => setHeaderConfig({ ...headerConfig, moreLabel: e.target.value })}
            placeholder="& More"
            className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold"
          />
        </div>

        <div className="text-[11.5px] text-slate-600 font-medium bg-white p-3 rounded-xl border border-slate-200">
          <strong className="text-slate-800 block mb-0.5">Live Header Order:</strong>
          Primary Menus → Templates → {headerConfig.moreLabel || '& More'} ▾ → Highlighted Menu (e.g. Social Media)
        </div>
      </div>

      {/* Category Rows */}
      <div className="space-y-4">
        {categories.map((cat, idx) => {
          const slot = inferNavSlot(cat);
          return (
            <div key={cat.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-4 flex flex-wrap items-center gap-4 bg-slate-50 hover:bg-slate-100/70 transition-colors">
                <div className="flex flex-col gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveCategory(idx, -1)}
                    className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30 disabled:cursor-not-allowed border-none bg-transparent cursor-pointer"
                  >
                    <ChevronUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === categories.length - 1}
                    onClick={() => moveCategory(idx, 1)}
                    className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30 disabled:cursor-not-allowed border-none bg-transparent cursor-pointer"
                  >
                    <ChevronDown className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 min-w-[240px]">
                  <div className="lg:col-span-3">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Menu Title</label>
                    <input
                      type="text"
                      value={cat.title || ''}
                      onChange={(e) => updateCategory(cat.id, 'title', e.target.value)}
                      className="w-full mt-1 px-3 py-2 text-[13.5px] font-bold rounded-lg border border-slate-200 bg-white focus:border-blue-500 outline-none"
                    />
                  </div>

                  <div className="lg:col-span-3">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Linked Category Filter</label>
                    <input
                      type="text"
                      value={cat.categoryQuery || ''}
                      onChange={(e) => updateCategory(cat.id, 'categoryQuery', e.target.value)}
                      className="w-full mt-1 px-3 py-2 text-[13.5px] font-semibold rounded-lg border border-slate-200 bg-white focus:border-blue-500 outline-none"
                      placeholder="e.g. Business Cards"
                    />
                  </div>

                  <div className="lg:col-span-3">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Header Placement</label>
                    <select
                      value={slot}
                      onChange={(e) => updateCategory(cat.id, 'navSlot', e.target.value)}
                      className={`w-full mt-1 px-3 py-2 text-[12.5px] font-bold rounded-lg border outline-none cursor-pointer ${
                        slot === 'highlight'
                          ? 'bg-purple-50 border-purple-300 text-purple-800'
                          : slot === 'primary'
                            ? 'bg-blue-50 border-blue-300 text-blue-800'
                            : slot === 'hidden'
                              ? 'bg-slate-100 border-slate-300 text-slate-500'
                              : 'bg-white border-slate-200 text-slate-800'
                      }`}
                    >
                      <option value="primary">Primary Header Bar</option>
                      <option value="more">Inside &ldquo;{headerConfig.moreLabel || '& More'}&rdquo; Dropdown</option>
                      <option value="highlight">Highlighted Button (After &amp; More)</option>
                      <option value="hidden">Hidden from Desktop Bar</option>
                    </select>
                  </div>

                  <div className="lg:col-span-3">
                    <label className="text-[10px] font-bold text-slate-500 uppercase flex items-center gap-1">
                      {slot === 'highlight' ? <><Sparkles className="w-3 h-3 text-purple-600" /> Highlight Sub-Tag</> : 'Optional Badge'}
                    </label>
                    <input
                      type="text"
                      value={slot === 'highlight' ? (cat.highlightTag ?? cat.badge ?? 'Growth Studio') : (cat.badge || '')}
                      onChange={(e) =>
                        updateCategory(cat.id, slot === 'highlight' ? 'highlightTag' : 'badge', e.target.value)
                      }
                      placeholder={slot === 'highlight' ? 'Growth Studio' : 'e.g. HOT, NEW'}
                      className="w-full mt-1 px-3 py-2 text-[12.5px] font-semibold rounded-lg border border-slate-200 bg-white focus:border-blue-500 outline-none"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setExpandedCat(expandedCat === cat.id ? null : cat.id)}
                    className="px-3 py-2 bg-white text-slate-600 rounded-lg border border-slate-200 text-[12px] font-bold shadow-sm cursor-pointer"
                  >
                    {expandedCat === cat.id ? 'Hide Items' : `Edit Items (${(cat.items || []).length})`}
                  </button>

                  <button
                    type="button"
                    onClick={() => removeCategory(cat.id)}
                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition border-none bg-transparent cursor-pointer"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {expandedCat === cat.id && (
                <div className="p-4 bg-white border-t border-slate-100">
                  <div className="space-y-3">
                    <div className="grid grid-cols-12 gap-3 px-2 text-[10px] font-bold uppercase text-slate-400">
                      <div className="col-span-5">Sub-Menu Label</div>
                      <div className="col-span-6">Search Query (Links to catalog search)</div>
                      <div className="col-span-1 text-right">Delete</div>
                    </div>

                    {(cat.items || []).map((item, itemIdx) => (
                      <div key={itemIdx} className="grid grid-cols-12 gap-3 items-center">
                        <div className="col-span-1 text-center text-slate-300">
                          <GripVertical className="w-4 h-4 mx-auto" />
                        </div>
                        <div className="col-span-4">
                          <input
                            type="text"
                            value={item.name || ''}
                            onChange={(e) => updateDropdownItem(cat.id, itemIdx, 'name', e.target.value)}
                            className="w-full px-3 py-2 text-[13px] font-semibold rounded-lg border border-slate-200 focus:border-blue-500 outline-none"
                            placeholder="Label (e.g. Standard Cards)"
                          />
                        </div>
                        <div className="col-span-6">
                          <input
                            type="text"
                            value={item.search || ''}
                            onChange={(e) => updateDropdownItem(cat.id, itemIdx, 'search', e.target.value)}
                            className="w-full px-3 py-2 text-[13px] font-medium text-slate-600 rounded-lg border border-slate-200 focus:border-blue-500 outline-none"
                            placeholder="Search Filter (e.g. Standard)"
                          />
                        </div>
                        <div className="col-span-1 text-right">
                          <button
                            type="button"
                            onClick={() => removeDropdownItem(cat.id, itemIdx)}
                            className="text-red-400 hover:text-red-600 p-1 border-none bg-transparent cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}

                    <button
                      type="button"
                      onClick={() => addDropdownItem(cat.id)}
                      className="mt-3 px-4 py-2 border border-dashed border-slate-300 text-slate-500 hover:text-blue-600 hover:border-blue-400 hover:bg-blue-50 rounded-xl text-[12px] font-bold w-full transition flex items-center justify-center gap-2 cursor-pointer bg-transparent"
                    >
                      <Plus className="w-4 h-4" /> Add Dropdown Link
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <button
        type="button"
        onClick={addCategory}
        className="w-full py-4 border-2 border-dashed border-blue-200 text-blue-600 hover:bg-blue-50 rounded-2xl text-[14px] font-bold flex items-center justify-center gap-2 transition cursor-pointer bg-transparent"
      >
        <Plus className="w-5 h-5" /> Add New Main Menu Category
      </button>
    </div>
  );
};
