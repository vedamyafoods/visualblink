import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiArrowRight,
  FiCheck,
  FiShield,
  FiZap,
  FiHeadphones,
  FiHeart,
  FiTrendingUp,
  FiUsers,
  FiAward,
  FiLayers
} from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import {
  subscribeToGrowthPlansConfig,
  DEFAULT_GROWTH_PLANS_CONFIG
} from '../services/firebase';
import { APP_CONFIG } from '../config/appConfig';

const ICON_MAP = {
  rocket: FiZap,
  diamond: FiLayers,
  crown: FiAward,
  users: FiUsers,
  zap: FiZap,
  trending: FiTrendingUp
};

const TRUST_ICON_MAP = {
  shield: FiShield,
  zap: FiZap,
  headphones: FiHeadphones,
  heart: FiHeart
};

export function GrowthPlansPage({ setCurrentPage }) {
  const [config, setConfig] = useState(DEFAULT_GROWTH_PLANS_CONFIG);

  useEffect(() => {
    document.title = 'Choose the Perfect Plan | Social Media Growth Studio | VisualBlink';
    const unsub = subscribeToGrowthPlansConfig((data) => {
      if (data) setConfig(data);
    });
    return () => {
      if (typeof unsub === 'function') unsub();
    };
  }, []);

  const tabs = useMemo(
    () => (Array.isArray(config.tabs) && config.tabs.length > 0 ? config.tabs : DEFAULT_GROWTH_PLANS_CONFIG.tabs),
    [config.tabs]
  );

  const [activeTabId, setActiveTabId] = useState(() => tabs[0]?.id || 'monthly');

  useEffect(() => {
    if (tabs.length > 0 && !tabs.some((t) => t.id === activeTabId)) {
      setActiveTabId(tabs[0].id);
    }
  }, [tabs, activeTabId]);

  const activePlans = useMemo(() => {
    const list = (config.plans || []).filter((p) => p && p.active !== false && p.tabId === activeTabId);
    return list;
  }, [config.plans, activeTabId]);

  const activeTabLabel = tabs.find((t) => t.id === activeTabId)?.label || 'Growth Plan';

  const openWhatsAppForPlan = (plan) => {
    const msg = [
      `Hello Visual Blink Growth Studio Team,`,
      `I want to choose/book the *${plan.name}* (${activeTabLabel}) plan.`,
      `Price: ₹${Number(plan.price || 0).toLocaleString()}${plan.periodLabel || '/mo'} (${plan.taxNote || 'Inclusive of all taxes'})`,
      `Please share onboarding details!`
    ].join('\n');
    const url = `https://wa.me/${APP_CONFIG.WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#eef3ff] via-[#f7f9ff] to-white text-[#0B1633] font-sans relative overflow-hidden py-10 sm:py-14 pb-20">
      {/* Subtle Ambient Background Orbs matching Screenshot 3 */}
      <div className="absolute -top-24 -left-24 w-[420px] h-[420px] rounded-full bg-blue-300/20 blur-[110px] pointer-events-none" />
      <div className="absolute top-12 -right-24 w-[420px] h-[420px] rounded-full bg-purple-300/20 blur-[110px] pointer-events-none" />
      <div className="absolute bottom-0 left-1/3 w-[380px] h-[300px] rounded-full bg-cyan-200/20 blur-[100px] pointer-events-none" />

      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-8 sm:space-y-10">
        {/* Top Row: Centered Pricing Period Switcher + Right Quick Action */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="hidden sm:block sm:w-36" />

          {/* Pill Tab Switcher */}
          <div className="inline-flex items-center p-1.5 rounded-full bg-white/85 backdrop-blur-md border border-slate-200/80 shadow-sm">
            {tabs.map((tab) => {
              const isSelected = tab.id === activeTabId;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTabId(tab.id)}
                  className={`relative px-5 sm:px-6 py-2 rounded-full text-xs sm:text-[13.5px] font-bold transition-colors border-none cursor-pointer ${
                    isSelected ? 'text-[#0B1633]' : 'text-slate-500 hover:text-slate-800 bg-transparent'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="growthTabPill"
                      transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                      className="absolute inset-0 rounded-full bg-white shadow-xs border border-slate-200/70 -z-10"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                  {isSelected && (
                    <span className="absolute left-1/2 -translate-x-1/2 bottom-0.5 w-8 h-[2.5px] rounded-full bg-gradient-to-r from-[#025afc] to-[#6a32f0]" />
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            {setCurrentPage && (
              <button
                type="button"
                onClick={() => setCurrentPage('products', { view: 'social', category: 'Social Media Marketing' }, '#catalog')}
                className="px-4 py-2 rounded-full bg-white/90 hover:bg-white text-slate-700 hover:text-[#025afc] border border-slate-200 font-bold text-xs shadow-2xs cursor-pointer transition"
              >
                Explore Services
              </button>
            )}
            <a
              href={`https://wa.me/${APP_CONFIG.WHATSAPP_NUMBER}?text=${encodeURIComponent('Hello Visual Blink, I want help choosing a Growth Studio plan.')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-2 rounded-full bg-gradient-to-r from-[#025afc] to-[#6a32f0] hover:brightness-110 text-white font-bold text-xs sm:text-[13px] inline-flex items-center gap-1.5 shadow-md transition no-underline"
            >
              <span>{config.topCtaText || 'Get Started'}</span>
              <FiArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Hero Heading Block */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="text-center space-y-2.5 max-w-2xl mx-auto"
        >
          <div className="flex items-center justify-center gap-3">
            <span className="h-px w-10 bg-slate-300" />
            <span className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.2em] text-[#475569]">
              {config.eyebrow || 'FLEXIBLE PLANS FOR YOUR GROWTH'}
            </span>
            <span className="h-px w-10 bg-slate-300" />
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#07152F] m-0 leading-tight">
            {config.headingPrefix || 'Choose the'}{' '}
            <span className="text-gradient">{config.headingHighlight || 'Perfect'}</span>{' '}
            {config.headingSuffix || 'Plan'}
          </h1>

          <p className="text-sm sm:text-base text-slate-600 font-medium m-0 leading-relaxed">
            {config.subtitle || 'Powerful solutions for freelancers, businesses and teams.'}
          </p>
        </motion.div>

        {/* Pricing Cards Grid */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTabId}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
            className={`grid grid-cols-1 md:grid-cols-2 ${
              activePlans.length >= 4
                ? 'xl:grid-cols-4'
                : activePlans.length === 3
                  ? 'xl:grid-cols-3 max-w-5xl mx-auto'
                  : 'xl:grid-cols-2 max-w-3xl mx-auto'
            } gap-5 items-stretch`}
          >
            {activePlans.length === 0 ? (
              <div className="col-span-full bg-white rounded-3xl p-12 text-center border border-slate-200 shadow-xs space-y-3">
                <h3 className="text-lg font-bold text-slate-900">No Plans Added Under &ldquo;{activeTabLabel}&rdquo; Yet</h3>
                <p className="text-sm text-slate-500">Ask the admin to add plans for this category in Admin → Growth Studio Plans, or connect with our team on WhatsApp for a custom quote.</p>
                <a
                  href={`https://wa.me/${APP_CONFIG.WHATSAPP_NUMBER}?text=${encodeURIComponent(`Hi Visual Blink, please share custom pricing for ${activeTabLabel} Social Media plans.`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#16A34A] text-white font-bold text-xs no-underline shadow-md"
                >
                  <FaWhatsapp className="w-4 h-4" /> Connect on WhatsApp
                </a>
              </div>
            ) : (
              activePlans.map((plan, idx) => {
                const isDark = plan.cardTheme === 'dark';
                const CardIcon = ICON_MAP[plan.icon] || FiZap;

                let btnClass = '';
                if (plan.ctaStyle === 'white' || isDark) {
                  btnClass = 'bg-white hover:bg-blue-50 text-[#0B1633] shadow-md border-none';
                } else if (plan.ctaStyle === 'gradient') {
                  btnClass = 'bg-gradient-to-r from-[#025afc] to-[#6a32f0] hover:brightness-110 text-white shadow-md shadow-blue-500/20 border-none';
                } else {
                  btnClass = 'bg-white hover:bg-blue-50/70 text-[#0B1633] border border-[#6a32f0]/40 hover:border-[#025afc]';
                }

                return (
                  <motion.div
                    key={plan.id}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05, duration: 0.3 }}
                    whileHover={{ y: -5 }}
                    className={`rounded-[26px] p-6 flex flex-col justify-between transition-shadow duration-300 relative ${
                      isDark
                        ? 'bg-gradient-to-b from-[#071a42] via-[#0c2360] to-[#231978] text-white border border-[#4338ca]/60 shadow-2xl'
                        : 'bg-white/95 backdrop-blur-xs text-[#0B1633] border border-slate-200/85 shadow-md hover:shadow-xl'
                    }`}
                  >
                    <div className="space-y-4">
                      {/* Icon + Title & Badge */}
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                            isDark
                              ? 'bg-white/12 border border-white/20 text-cyan-300'
                              : 'bg-blue-50 border border-blue-100 text-[#025afc]'
                          }`}>
                            <CardIcon className="w-5 h-5" />
                          </div>
                          <h2 className={`text-xl font-extrabold m-0 truncate ${isDark ? 'text-white' : 'text-[#07152F]'}`}>
                            {plan.name}
                          </h2>
                        </div>

                        {plan.badgeText && (
                          <span className={`px-2.5 py-1 rounded-full text-[9.5px] font-extrabold uppercase tracking-wider shrink-0 ${
                            isDark
                              ? 'bg-gradient-to-r from-[#6a32f0] to-[#9333ea] text-white shadow-sm'
                              : 'bg-blue-100 text-[#025afc] border border-blue-200'
                          }`}>
                            {plan.badgeText}
                          </span>
                        )}
                      </div>

                      {/* Short Description Paragraph */}
                      {plan.description && (
                        <p className={`text-[13px] leading-relaxed m-0 min-h-[38px] ${
                          isDark ? 'text-blue-100/85' : 'text-slate-500'
                        }`}>
                          {plan.description}
                        </p>
                      )}

                      {/* Pricing & Period & Inclusive Tax Note */}
                      <div className={`pt-2 pb-4 border-b ${isDark ? 'border-white/15' : 'border-slate-100'}`}>
                        <div className="flex items-baseline gap-1.5 flex-wrap">
                          <span className={`text-3xl sm:text-[34px] font-extrabold tracking-tight ${
                            isDark ? 'text-white' : 'text-[#07152F]'
                          }`}>
                            ₹{Number(plan.price || 0).toLocaleString()}
                          </span>
                          {plan.periodLabel && (
                            <span className={`text-sm font-bold ${isDark ? 'text-blue-200' : 'text-slate-500'}`}>
                              {plan.periodLabel}
                            </span>
                          )}
                          {plan.originalPrice && Number(plan.originalPrice) > Number(plan.price) && (
                            <span className={`text-sm font-semibold line-through ml-1 ${
                              isDark ? 'text-blue-300/60' : 'text-slate-400'
                            }`}>
                              ₹{Number(plan.originalPrice).toLocaleString()}
                            </span>
                          )}
                        </div>

                        <div className="mt-2">
                          <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold ${
                            isDark
                              ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/30'
                              : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          }`}>
                            {plan.taxNote || 'Inclusive of all taxes'}
                          </span>
                        </div>
                      </div>

                      {/* Bullet Points */}
                      <ul className="space-y-2.5 m-0 p-0 list-none">
                        {(plan.features || []).map((feat, fIdx) => (
                          <li key={fIdx} className="flex items-start gap-2.5 text-[13px] font-medium">
                            <FiCheck className={`w-4 h-4 shrink-0 mt-0.5 ${
                              isDark ? 'text-cyan-300' : 'text-[#025afc]'
                            }`} />
                            <span className={isDark ? 'text-blue-50' : 'text-slate-700'}>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Action Button */}
                    <div className="pt-6 mt-4">
                      <button
                        type="button"
                        onClick={() => openWhatsAppForPlan(plan)}
                        className={`w-full py-3 px-4 rounded-full font-bold text-[13.5px] flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-[0.98] ${btnClass}`}
                      >
                        <span>{plan.ctaText || `Get ${plan.name}`}</span>
                        <FiArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.div>
                );
              })
            )}
          </motion.div>
        </AnimatePresence>

        {/* Bottom Trust Strip */}
        <div className="max-w-4xl mx-auto pt-2">
          <div className="bg-white/80 backdrop-blur-md border border-slate-200/80 rounded-2xl px-6 py-4 shadow-xs grid grid-cols-2 sm:grid-cols-4 gap-4">
            {(config.trustItems || DEFAULT_GROWTH_PLANS_CONFIG.trustItems).map((item) => {
              const TrustIcon = TRUST_ICON_MAP[item.icon] || FiShield;
              return (
                <div key={item.id || item.label} className="flex items-center justify-center gap-2 text-xs font-bold text-slate-700">
                  <TrustIcon className="w-4 h-4 text-[#025afc] shrink-0" />
                  <span>{item.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
