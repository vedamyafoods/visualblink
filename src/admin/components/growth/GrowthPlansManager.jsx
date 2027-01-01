import React, { useState } from 'react';
import {
  Sparkles,
  Plus,
  Edit3,
  Trash2,
  CheckCircle2,
  ArrowUp,
  ArrowDown,
  Copy,
  Layers,
  Tag,
  Check,
  X,
  Eye,
  EyeOff,
  Rocket,
  Gem,
  Crown,
  Users,
  Zap,
  TrendingUp,
  Settings
} from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import { DEFAULT_GROWTH_PLANS_CONFIG } from '../../../services/firebase';

const ICON_OPTIONS = [
  { id: 'rocket', label: 'Rocket', Icon: Rocket },
  { id: 'diamond', label: 'Diamond', Icon: Gem },
  { id: 'crown', label: 'Crown', Icon: Crown },
  { id: 'users', label: 'Team / Users', Icon: Users },
  { id: 'zap', label: 'Lightning', Icon: Zap },
  { id: 'trending', label: 'Growth Chart', Icon: TrendingUp }
];

const PERIOD_SUGGESTIONS = ['/mo', '/yr', '/6 months', '/quarter', '/combo', '/project'];

const EMPTY_PLAN = {
  id: '',
  tabId: 'monthly',
  name: '',
  description: '',
  price: 1999,
  originalPrice: 2999,
  periodLabel: '/mo',
  taxNote: 'Inclusive of all taxes',
  badgeText: '',
  icon: 'rocket',
  cardTheme: 'light',
  ctaStyle: 'outline',
  ctaText: 'Get Started',
  active: true,
  features: ['']
};

export const GrowthPlansManager = () => {
  const { growthPlansConfig, updateGrowthPlansConfig } = useAdmin();
  const config = growthPlansConfig || DEFAULT_GROWTH_PLANS_CONFIG;
  const tabs = Array.isArray(config.tabs) && config.tabs.length > 0 ? config.tabs : DEFAULT_GROWTH_PLANS_CONFIG.tabs;
  const plans = Array.isArray(config.plans) ? config.plans : [];

  const [sectionView, setSectionView] = useState('plans'); // 'plans' | 'settings'
  const [filterTabId, setFilterTabId] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPlanId, setEditingPlanId] = useState(null);
  const [planForm, setPlanForm] = useState(EMPTY_PLAN);
  const [newFeatureLine, setNewFeatureLine] = useState('');
  const [toast, setToast] = useState('');
  const [newTabLabel, setNewTabLabel] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const persistConfig = async (nextConfig, toastMsg = '') => {
    await updateGrowthPlansConfig(nextConfig);
    if (toastMsg) showToast(toastMsg);
  };

  const openCreatePlan = () => {
    const defaultTab = filterTabId !== 'all' ? filterTabId : (tabs[0]?.id || 'monthly');
    setEditingPlanId(null);
    setPlanForm({
      ...EMPTY_PLAN,
      id: `plan_${Date.now()}`,
      tabId: defaultTab,
      features: [
        'Custom Social Media Designs',
        'High-Retention Reels & Editing',
        'WhatsApp & Priority Support'
      ]
    });
    setNewFeatureLine('');
    setIsModalOpen(true);
  };

  const openEditPlan = (plan) => {
    setEditingPlanId(plan.id);
    setPlanForm({
      ...EMPTY_PLAN,
      ...plan,
      features: Array.isArray(plan.features) && plan.features.length > 0 ? [...plan.features] : ['']
    });
    setNewFeatureLine('');
    setIsModalOpen(true);
  };

  const handleSavePlan = async (e) => {
    e.preventDefault();
    if (!planForm.name.trim()) {
      alert('Please enter a Plan Name (e.g. Basic, Standard, Premium).');
      return;
    }

    const cleanFeatures = (planForm.features || []).map((f) => String(f || '').trim()).filter(Boolean);
    const cleanedPlan = {
      ...planForm,
      id: planForm.id || `plan_${Date.now()}`,
      name: planForm.name.trim(),
      description: (planForm.description || '').trim(),
      price: Math.max(0, Number(planForm.price) || 0),
      originalPrice: planForm.originalPrice !== '' && Number(planForm.originalPrice) > 0
        ? Math.max(0, Number(planForm.originalPrice))
        : '',
      periodLabel: (planForm.periodLabel || '/mo').trim(),
      taxNote: (planForm.taxNote || 'Inclusive of all taxes').trim(),
      badgeText: (planForm.badgeText || '').trim(),
      ctaText: (planForm.ctaText || `Get ${planForm.name.trim()}`).trim(),
      features: cleanFeatures
    };

    const exists = plans.some((p) => p.id === editingPlanId);
    const nextPlans = exists
      ? plans.map((p) => (p.id === editingPlanId ? cleanedPlan : p))
      : [...plans, cleanedPlan];

    await persistConfig({ ...config, plans: nextPlans }, `Saved "${cleanedPlan.name}" plan.`);
    setIsModalOpen(false);
    setEditingPlanId(null);
  };

  const handleDuplicatePlan = async (plan) => {
    const copy = {
      ...plan,
      id: `plan_${Date.now()}`,
      name: `${plan.name} (Copy)`
    };
    await persistConfig({ ...config, plans: [...plans, copy] }, `Duplicated "${plan.name}".`);
  };

  const handleDeletePlan = async (plan) => {
    if (!window.confirm(`Delete "${plan.name}" plan?`)) return;
    await persistConfig(
      { ...config, plans: plans.filter((p) => p.id !== plan.id) },
      `Deleted "${plan.name}".`
    );
  };

  const handleMovePlan = async (planId, direction) => {
    const idx = plans.findIndex((p) => p.id === planId);
    if (idx < 0) return;
    const targetIdx = idx + direction;
    if (targetIdx < 0 || targetIdx >= plans.length) return;
    const reordered = [...plans];
    [reordered[idx], reordered[targetIdx]] = [reordered[targetIdx], reordered[idx]];
    await persistConfig({ ...config, plans: reordered });
  };

  const handleToggleActive = async (plan) => {
    const nextPlans = plans.map((p) =>
      p.id === plan.id ? { ...p, active: p.active === false } : p
    );
    await persistConfig({ ...config, plans: nextPlans });
  };

  const visiblePlans = filterTabId === 'all' ? plans : plans.filter((p) => p.tabId === filterTabId);

  return (
    <div className="space-y-6 pb-12 font-sans text-slate-900">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#07152F] via-[#1d2b64] to-[#6a32f0] p-6 rounded-3xl text-white shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-white/15 border border-white/25 text-white text-[10px] font-bold uppercase tracking-widest mb-1.5">
            <Sparkles className="w-3 h-3" /> Social Media Growth Studio
          </span>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white m-0">
            Growth Plans &amp; Subscription Pricing Manager
          </h2>
          <p className="text-[13.5px] text-blue-100 max-w-2xl mt-1 font-medium">
            Customize the packages, descriptions, billing periods, strikethrough prices, and bullet highlights displayed on the website&rsquo;s <strong>&ldquo;Choose the Perfect Plan&rdquo;</strong> page.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setSectionView(sectionView === 'plans' ? 'settings' : 'plans')}
            className="px-4 py-2.5 rounded-2xl bg-white/15 hover:bg-white/25 text-white font-bold text-[13px] flex items-center gap-2 border border-white/25 transition cursor-pointer"
          >
            <Settings className="w-4 h-4" /> {sectionView === 'plans' ? 'Tabs & Header Settings' : 'Back to Plans'}
          </button>

          <button
            type="button"
            onClick={openCreatePlan}
            className="px-5 py-2.5 rounded-2xl bg-white hover:bg-blue-50 text-[#07152F] font-bold text-[13.5px] flex items-center gap-2 shadow-lg transition cursor-pointer border-none"
          >
            <Plus className="w-4 h-4" /> Add Pricing Plan
          </button>
        </div>
      </div>

      {toast && (
        <div className="px-4 py-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 font-bold text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {sectionView === 'settings' ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Header & Copy Config */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
            <h3 className="font-bold text-base text-slate-900 border-b border-slate-100 pb-3 m-0">
              Page Heading &amp; Subtitle
            </h3>
            <div className="space-y-3">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">Eyebrow Text</label>
                <input
                  type="text"
                  value={config.eyebrow || ''}
                  onChange={(e) => persistConfig({ ...config, eyebrow: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-sm font-bold"
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">Title Prefix</label>
                  <input
                    type="text"
                    value={config.headingPrefix || ''}
                    onChange={(e) => persistConfig({ ...config, headingPrefix: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-sm font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">Gradient Word</label>
                  <input
                    type="text"
                    value={config.headingHighlight || ''}
                    onChange={(e) => persistConfig({ ...config, headingHighlight: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-sm font-bold text-[#025afc]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">Title Suffix</label>
                  <input
                    type="text"
                    value={config.headingSuffix || ''}
                    onChange={(e) => persistConfig({ ...config, headingSuffix: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-sm font-bold"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">Subtitle</label>
                <textarea
                  rows={2}
                  value={config.subtitle || ''}
                  onChange={(e) => persistConfig({ ...config, subtitle: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-sm font-medium"
                />
              </div>
            </div>
          </div>

          {/* Pricing Tabs & Trust Bar Config */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
            <h3 className="font-bold text-base text-slate-900 border-b border-slate-100 pb-3 m-0">
              Pricing Switcher Tabs (e.g. Monthly, Combos, Long term)
            </h3>

            <div className="flex gap-2">
              <input
                type="text"
                value={newTabLabel}
                onChange={(e) => setNewTabLabel(e.target.value)}
                placeholder="Add new tab (e.g. Annual / Yearly)..."
                className="flex-1 p-2.5 rounded-xl border border-slate-200 text-xs font-bold bg-slate-50"
              />
              <button
                type="button"
                onClick={async () => {
                  const lbl = newTabLabel.trim();
                  if (!lbl) return;
                  const id = lbl.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
                  if (tabs.some((t) => t.id === id)) return;
                  await persistConfig({ ...config, tabs: [...tabs, { id, label: lbl }] }, `Added "${lbl}" tab.`);
                  setNewTabLabel('');
                }}
                className="px-4 py-2 rounded-xl bg-purple-600 text-white font-bold text-xs border-none cursor-pointer"
              >
                + Add Tab
              </button>
            </div>

            <div className="space-y-2">
              {tabs.map((t, idx) => (
                <div key={t.id} className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                  <input
                    type="text"
                    value={t.label}
                    onChange={(e) => {
                      const nextTabs = tabs.map((x, i) => (i === idx ? { ...x, label: e.target.value } : x));
                      persistConfig({ ...config, tabs: nextTabs });
                    }}
                    className="flex-1 p-1.5 rounded-lg border border-slate-200 bg-white text-xs font-bold"
                  />
                  <span className="text-[10px] font-mono text-slate-400">{t.id}</span>
                  {tabs.length > 1 && (
                    <button
                      type="button"
                      onClick={() => persistConfig({ ...config, tabs: tabs.filter((_, i) => i !== idx) }, `Removed "${t.label}" tab.`)}
                      className="p-1 text-rose-500 hover:text-rose-700 bg-transparent border-none cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  if (window.confirm('Reset all Growth Plans & settings to factory starter presets?')) {
                    persistConfig(DEFAULT_GROWTH_PLANS_CONFIG, 'Reset Growth Plans to starter presets.');
                  }
                }}
                className="text-xs font-bold text-slate-500 hover:text-rose-600 underline bg-transparent border-none cursor-pointer"
              >
                Restore Starter Presets
              </button>
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* Filter Pills by Tab */}
          <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setFilterTabId('all')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition ${
                  filterTabId === 'all' ? 'bg-[#07152F] text-white border-[#07152F]' : 'bg-slate-50 text-slate-600 border-slate-200'
                }`}
              >
                All Plans ({plans.length})
              </button>
              {tabs.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setFilterTabId(t.id)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition ${
                    filterTabId === t.id ? 'bg-purple-600 text-white border-purple-600' : 'bg-slate-50 text-slate-600 border-slate-200'
                  }`}
                >
                  {t.label} ({plans.filter((p) => p.tabId === t.id).length})
                </button>
              ))}
            </div>
          </div>

          {/* Plans Cards Preview Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
            {visiblePlans.map((plan) => {
              const IconObj = ICON_OPTIONS.find((x) => x.id === plan.icon) || ICON_OPTIONS[0];
              const CardIcon = IconObj.Icon;
              const isDark = plan.cardTheme === 'dark';
              const tabLabel = tabs.find((t) => t.id === plan.tabId)?.label || plan.tabId;

              return (
                <div
                  key={plan.id}
                  className={`rounded-3xl border p-5 flex flex-col justify-between transition ${
                    isDark
                      ? 'bg-gradient-to-b from-[#071a42] via-[#0b1f54] to-[#1e1b6e] text-white border-[#3b2fd9]'
                      : 'bg-white text-slate-900 border-slate-200 shadow-xs'
                  } ${plan.active === false ? 'opacity-60' : ''}`}
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                        isDark ? 'bg-white/15 text-cyan-300' : 'bg-blue-50 text-[#025afc]'
                      }`}>
                        <CardIcon className="w-5 h-5" />
                      </div>
                      <div className="flex items-center gap-1.5 flex-wrap justify-end">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          isDark ? 'bg-white/15 text-white' : 'bg-slate-100 text-slate-600'
                        }`}>
                          {tabLabel}
                        </span>
                        {plan.badgeText && (
                          <span className="px-2 py-0.5 rounded-full bg-purple-600 text-white text-[10px] font-extrabold uppercase">
                            {plan.badgeText}
                          </span>
                        )}
                      </div>
                    </div>

                    <div>
                      <h3 className={`text-lg font-bold m-0 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                        {plan.name}
                      </h3>
                      <p className={`text-xs mt-1 line-clamp-2 ${isDark ? 'text-blue-100/80' : 'text-slate-500'}`}>
                        {plan.description}
                      </p>
                    </div>

                    <div className="flex items-baseline gap-1.5 flex-wrap">
                      <span className={`text-2xl font-extrabold ${isDark ? 'text-white' : 'text-[#0B1633]'}`}>
                        ₹{Number(plan.price || 0).toLocaleString()}
                      </span>
                      <span className={`text-xs font-bold ${isDark ? 'text-blue-200' : 'text-slate-500'}`}>
                        {plan.periodLabel || '/mo'}
                      </span>
                      {plan.originalPrice && Number(plan.originalPrice) > Number(plan.price) && (
                        <span className={`text-xs line-through ${isDark ? 'text-blue-300/60' : 'text-slate-400'}`}>
                          ₹{Number(plan.originalPrice).toLocaleString()}
                        </span>
                      )}
                    </div>

                    <div className="space-y-1 pt-1">
                      {(plan.features || []).slice(0, 4).map((ft, idx) => (
                        <div key={idx} className={`flex items-start gap-1.5 text-xs ${isDark ? 'text-blue-50' : 'text-slate-600'}`}>
                          <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                          <span className="line-clamp-1">{ft}</span>
                        </div>
                      ))}
                      {(plan.features || []).length > 4 && (
                        <div className={`text-[11px] font-bold ${isDark ? 'text-cyan-300' : 'text-purple-600'}`}>
                          +{plan.features.length - 4} more features
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Admin Controls */}
                  <div className={`pt-4 mt-4 border-t flex flex-wrap items-center justify-between gap-1.5 ${isDark ? 'border-white/15' : 'border-slate-100'}`}>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleMovePlan(plan.id, -1)}
                        className={`p-1.5 rounded-lg border-none cursor-pointer ${isDark ? 'bg-white/10 text-white hover:bg-white/20' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                        title="Move Earlier"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMovePlan(plan.id, 1)}
                        className={`p-1.5 rounded-lg border-none cursor-pointer ${isDark ? 'bg-white/10 text-white hover:bg-white/20' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                        title="Move Later"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleActive(plan)}
                        className={`p-1.5 rounded-lg border-none cursor-pointer ${isDark ? 'bg-white/10 text-white' : 'bg-slate-100 text-slate-700'}`}
                        title={plan.active !== false ? 'Hide Plan' : 'Show Plan'}
                      >
                        {plan.active !== false ? <Eye className="w-3.5 h-3.5 text-emerald-500" /> : <EyeOff className="w-3.5 h-3.5 text-rose-500" />}
                      </button>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditPlan(plan)}
                        className="px-2.5 py-1.5 rounded-lg bg-[#025afc] text-white text-xs font-bold border-none cursor-pointer flex items-center gap-1"
                      >
                        <Edit3 className="w-3 h-3" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDuplicatePlan(plan)}
                        className={`p-1.5 rounded-lg border-none cursor-pointer ${isDark ? 'bg-white/10 text-white' : 'bg-slate-100 text-slate-600'}`}
                        title="Duplicate"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeletePlan(plan)}
                        className="p-1.5 rounded-lg bg-rose-500/15 text-rose-500 hover:bg-rose-500 hover:text-white border-none cursor-pointer"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* Add / Edit Growth Plan Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
          <form
            onSubmit={handleSavePlan}
            className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl border border-slate-200 flex flex-col max-h-[92vh] overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-white shrink-0">
              <h3 className="font-bold text-lg text-slate-900 m-0">
                {editingPlanId ? `Edit Plan: ${planForm.name}` : 'Create New Growth Plan'}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 border-none cursor-pointer flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 overflow-y-auto flex-1 bg-slate-50/50">
              <div className="bg-white p-4 rounded-2xl border border-slate-200 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                      Plan Title * (e.g. Basic, Standard, Premium)
                    </label>
                    <input
                      type="text"
                      required
                      value={planForm.name}
                      onChange={(e) => setPlanForm({ ...planForm, name: e.target.value })}
                      placeholder="Basic"
                      className="w-full p-2.5 rounded-xl border border-slate-200 text-sm font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                      Pricing Tab Category *
                    </label>
                    <select
                      value={planForm.tabId}
                      onChange={(e) => setPlanForm({ ...planForm, tabId: e.target.value })}
                      className="w-full p-2.5 rounded-xl border border-slate-200 text-sm font-bold bg-white"
                    >
                      {tabs.map((t) => (
                        <option key={t.id} value={t.id}>{t.label}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Short Paragraph Description
                  </label>
                  <textarea
                    rows={2}
                    value={planForm.description}
                    onChange={(e) => setPlanForm({ ...planForm, description: e.target.value })}
                    placeholder="Essential growth creatives & reels for startups and local businesses..."
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-sm font-medium"
                  />
                </div>
              </div>

              {/* Price, Original Price, Period & Tax Note */}
              <div className="bg-white p-4 rounded-2xl border border-slate-200 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                      Offer Price (₹) *
                    </label>
                    <input
                      type="number"
                      min="0"
                      required
                      value={planForm.price}
                      onChange={(e) => setPlanForm({ ...planForm, price: e.target.value === '' ? '' : Number(e.target.value) })}
                      className="w-full p-2.5 rounded-xl border border-slate-200 text-sm font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                      Original Price (Strikethrough ₹)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={planForm.originalPrice}
                      onChange={(e) => setPlanForm({ ...planForm, originalPrice: e.target.value === '' ? '' : Number(e.target.value) })}
                      placeholder="Optional e.g. 2999"
                      className="w-full p-2.5 rounded-xl border border-slate-200 text-sm font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                      Billing Period Label
                    </label>
                    <input
                      type="text"
                      value={planForm.periodLabel}
                      onChange={(e) => setPlanForm({ ...planForm, periodLabel: e.target.value })}
                      placeholder="/mo or /yr"
                      className="w-full p-2.5 rounded-xl border border-slate-200 text-sm font-bold"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {PERIOD_SUGGESTIONS.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPlanForm({ ...planForm, periodLabel: p })}
                      className={`px-2.5 py-0.5 rounded-md text-[10.5px] font-bold border cursor-pointer ${
                        planForm.periodLabel === p ? 'bg-purple-600 text-white border-purple-600' : 'bg-slate-50 text-slate-600 border-slate-200'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                      Tax / Pricing Note Pill
                    </label>
                    <input
                      type="text"
                      value={planForm.taxNote}
                      onChange={(e) => setPlanForm({ ...planForm, taxNote: e.target.value })}
                      placeholder="Inclusive of all taxes"
                      className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-bold text-emerald-700"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                      Highlight Badge (Optional)
                    </label>
                    <input
                      type="text"
                      value={planForm.badgeText}
                      onChange={(e) => setPlanForm({ ...planForm, badgeText: e.target.value })}
                      placeholder="e.g. POPULAR or MOST POPULAR"
                      className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-bold"
                    />
                  </div>
                </div>
              </div>

              {/* Card Style & CTA */}
              <div className="bg-white p-4 rounded-2xl border border-slate-200 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                      Card Visual Theme
                    </label>
                    <select
                      value={planForm.cardTheme}
                      onChange={(e) => setPlanForm({ ...planForm, cardTheme: e.target.value })}
                      className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-bold bg-white"
                    >
                      <option value="light">Clean White Card</option>
                      <option value="dark">Highlighted Dark Navy Card</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                      Button Style
                    </label>
                    <select
                      value={planForm.ctaStyle}
                      onChange={(e) => setPlanForm({ ...planForm, ctaStyle: e.target.value })}
                      className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-bold bg-white"
                    >
                      <option value="outline">Light Outline Pill</option>
                      <option value="gradient">Blue-Purple Gradient</option>
                      <option value="white">White Solid (Dark Card)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                      Button CTA Text
                    </label>
                    <input
                      type="text"
                      value={planForm.ctaText}
                      onChange={(e) => setPlanForm({ ...planForm, ctaText: e.target.value })}
                      placeholder="Get Basic"
                      className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-bold"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Plan Icon
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {ICON_OPTIONS.map((ic) => {
                      const Ic = ic.Icon;
                      const active = planForm.icon === ic.id;
                      return (
                        <button
                          key={ic.id}
                          type="button"
                          onClick={() => setPlanForm({ ...planForm, icon: ic.id })}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1.5 cursor-pointer ${
                            active ? 'bg-[#025afc] text-white border-[#025afc]' : 'bg-slate-50 text-slate-700 border-slate-200'
                          }`}
                        >
                          <Ic className="w-3.5 h-3.5" /> {ic.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Bullet Features List */}
              <div className="bg-white p-4 rounded-2xl border border-slate-200 space-y-3">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 m-0">
                  Included Deliverables (Bullet Points) *
                </label>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newFeatureLine}
                    onChange={(e) => setNewFeatureLine(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && newFeatureLine.trim()) {
                        e.preventDefault();
                        setPlanForm((prev) => ({
                          ...prev,
                          features: [...(prev.features || []), newFeatureLine.trim()]
                        }));
                        setNewFeatureLine('');
                      }
                    }}
                    placeholder="Type bullet deliverable (e.g. 12 Custom Branded Posts) & click Add..."
                    className="flex-1 p-2.5 rounded-xl border border-slate-200 text-xs font-medium bg-slate-50"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newFeatureLine.trim()) return;
                      setPlanForm((prev) => ({
                        ...prev,
                        features: [...(prev.features || []), newFeatureLine.trim()]
                      }));
                      setNewFeatureLine('');
                    }}
                    className="px-4 py-2 rounded-xl bg-purple-600 text-white text-xs font-bold border-none cursor-pointer"
                  >
                    + Add Point
                  </button>
                </div>

                <div className="space-y-2">
                  {(planForm.features || []).map((ft, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <span className="text-emerald-600 font-bold text-xs">✓</span>
                      <input
                        type="text"
                        value={ft}
                        onChange={(e) => {
                          const next = [...(planForm.features || [])];
                          next[idx] = e.target.value;
                          setPlanForm({ ...planForm, features: next });
                        }}
                        className="flex-1 p-2 rounded-xl border border-slate-200 text-xs font-semibold bg-slate-50 focus:bg-white"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setPlanForm((prev) => ({
                            ...prev,
                            features: (prev.features || []).filter((_, i) => i !== idx)
                          }))
                        }
                        className="p-1.5 text-rose-500 hover:text-rose-700 bg-transparent border-none cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-slate-200 bg-white flex items-center justify-end gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-bold text-sm border-none cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2 rounded-xl bg-[#025afc] hover:bg-[#6a32f0] text-white font-bold text-sm border-none cursor-pointer shadow-md"
              >
                Save Plan
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
