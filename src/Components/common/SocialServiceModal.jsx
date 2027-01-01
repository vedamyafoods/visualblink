import { useState, useEffect, useMemo } from 'react';
import {
  FiX,
  FiClock,
  FiCheck,
  FiCheckCircle,
  FiPhoneCall,
  FiLayers,
  FiRepeat,
  FiFileText,
  FiZap
} from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';

const WHATSAPP_NUMBER = '919669155225';

/**
 * Dedicated popup modal for Social Media & Digital Services.
 * Keeps digital service inquiries streamlined with customizable packages,
 * optional add-ons, clear "Starting at ₹..." pricing scope, and instant WhatsApp connect.
 */
export function SocialServiceModal({ service, onClose }) {
  const images = useMemo(() => {
    if (!service) return [];
    const list = Array.isArray(service.images) && service.images.length > 0
      ? service.images.filter(Boolean)
      : (service.image ? [service.image] : []);
    return list.length > 0
      ? list
      : ['https://images.unsplash.com/photo-1611162617474-5b21e879e113?q=80&w=800'];
  }, [service]);

  const tiers = useMemo(
    () => (Array.isArray(service?.serviceTiers) ? service.serviceTiers.filter((t) => t && t.label) : []),
    [service]
  );

  const addons = useMemo(
    () => (Array.isArray(service?.serviceAddons) ? service.serviceAddons.filter((a) => a && a.label) : []),
    [service]
  );

  const highlights = useMemo(() => {
    if (Array.isArray(service?.highlights) && service.highlights.length > 0) {
      return service.highlights.filter(Boolean);
    }
    return [];
  }, [service]);

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedTierIdx, setSelectedTierIdx] = useState(0);
  const [selectedAddonIds, setSelectedAddonIds] = useState([]);
  const [requirementNote, setRequirementNote] = useState('');

  useEffect(() => {
    setActiveImageIdx(0);
    setSelectedTierIdx(0);
    setSelectedAddonIds([]);
    setRequirementNote('');
  }, [service?.id]);

  useEffect(() => {
    if (!service) return undefined;
    const handleEsc = (e) => {
      if (e.key === 'Escape' && onClose) onClose();
    };
    window.addEventListener('keydown', handleEsc);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleEsc);
      document.body.style.overflow = prevOverflow;
    };
  }, [service, onClose]);

  if (!service) return null;

  const baseFinalPrice = Math.max(0, Number(service.basePrice ?? service.price ?? 0) || 0);
  const origPrice = Math.max(0, Number(service.originalPrice ?? service.price ?? 0) || 0);
  const activeTier = tiers.length > 0 ? (tiers[selectedTierIdx] || tiers[0]) : null;
  const tierPrice = activeTier ? Math.max(0, Number(activeTier.price) || 0) : baseFinalPrice;

  const selectedAddons = addons.filter((a, idx) =>
    selectedAddonIds.includes(a.id || `addon_${idx}`)
  );
  const addonsTotal = selectedAddons.reduce((sum, a) => sum + (Number(a.price) || 0), 0);
  const estimatedPrice = tierPrice + addonsTotal;

  const pricePrefix = (service.pricePrefix || 'Starting at').trim();
  const activeScopeLabel = (activeTier?.unitLabel || service.priceUnitLabel || '').trim();
  const platforms = Array.isArray(service.platforms) && service.platforms.length > 0
    ? service.platforms
    : (service.platform ? [service.platform] : []);

  const categoryLabel = service.socialCategory || service.category || 'Social Media Service';
  const subcategoryLabel = service.socialSubcategory || service.subcategory || service.designType || '';
  const ctaLabel = (service.whatsAppCtaLabel || 'Connect on WhatsApp').trim();

  const toggleAddon = (addonKey) => {
    setSelectedAddonIds((prev) =>
      prev.includes(addonKey) ? prev.filter((id) => id !== addonKey) : [...prev, addonKey]
    );
  };

  const buildWhatsAppUrl = () => {
    const lines = [
      `Hello Visual Blink Team,`,
      `I want to enquire / book: *${service.title || service.name}*`,
      `Category: ${categoryLabel}${subcategoryLabel ? ` (${subcategoryLabel})` : ''}`
    ];

    if (activeTier) {
      lines.push(
        `Selected Package: *${activeTier.label}* — ₹${Number(activeTier.price || 0).toLocaleString()}${activeTier.unitLabel ? ` (${activeTier.unitLabel})` : ''}`
      );
    } else {
      lines.push(
        `Pricing: ${pricePrefix} ₹${baseFinalPrice.toLocaleString()}${activeScopeLabel ? ` ${activeScopeLabel}` : ''}`
      );
    }

    if (selectedAddons.length > 0) {
      const addonSummary = selectedAddons
        .map((a) => `${a.label} (+₹${Number(a.price || 0).toLocaleString()})`)
        .join(', ');
      lines.push(`Selected Add-ons: ${addonSummary}`);
    }

    if (addonsTotal > 0 || activeTier) {
      lines.push(`Estimated Total: *₹${estimatedPrice.toLocaleString()}*`);
    }

    if (requirementNote.trim()) {
      lines.push(`Project Details: ${requirementNote.trim()}`);
    }

    lines.push('Please share next steps to get started!');
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
  };

  return (
    <div
      className="fixed inset-0 z-[120] bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={service.title || 'Service Details'}
    >
      <div
        className="bg-white rounded-3xl max-w-4xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh] my-auto animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="px-5 py-3.5 border-b border-slate-100 bg-slate-50/80 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <span className="px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-700 font-bold text-[10.5px] uppercase tracking-wider shrink-0">
              {categoryLabel}
            </span>
            {subcategoryLabel && subcategoryLabel.toLowerCase() !== categoryLabel.toLowerCase() && (
              <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-[#025afc] font-bold text-[10.5px] border border-blue-100 truncate">
                {subcategoryLabel}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close popup"
            className="w-8 h-8 rounded-full bg-white hover:bg-rose-50 text-slate-500 hover:text-rose-600 border border-slate-200 flex items-center justify-center cursor-pointer transition shrink-0"
          >
            <FiX className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Two-Column Content */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">

            {/* LEFT: Preview Image & Service Specs */}
            <div className="md:col-span-5 space-y-3.5">
              <div className="aspect-[4/3] w-full rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 relative">
                <img
                  src={images[activeImageIdx] || images[0]}
                  alt={service.title}
                  className="w-full h-full object-cover"
                />
                {service.discountSavings > 0 && service.discountValue > 0 && (
                  <span className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full bg-emerald-500 text-white font-bold text-[11px] shadow-sm">
                    {service.discountType === 'flat'
                      ? `₹${service.discountValue} OFF`
                      : `${service.discountValue}% OFF`}
                  </span>
                )}
              </div>

              {images.length > 1 && (
                <div className="grid grid-cols-4 gap-2">
                  {images.map((imgUrl, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveImageIdx(idx)}
                      className={`aspect-square rounded-xl overflow-hidden border-2 cursor-pointer p-0 bg-slate-100 transition ${
                        activeImageIdx === idx ? 'border-[#025afc]' : 'border-slate-200 opacity-75 hover:opacity-100'
                      }`}
                    >
                      <img src={imgUrl} alt={`Preview ${idx + 1}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}

              {/* Quick Info Pills */}
              <div className="bg-slate-50 rounded-2xl p-3.5 border border-slate-200/80 space-y-2 text-xs">
                <div className="flex items-center justify-between gap-2 text-slate-700">
                  <span className="font-semibold text-slate-500 flex items-center gap-1.5">
                    <FiClock className="w-3.5 h-3.5 text-[#025afc]" /> Delivery Time
                  </span>
                  <span className="font-bold text-slate-900">{service.deliveryTime || '24-48 Hours'}</span>
                </div>

                {service.revisions && (
                  <div className="flex items-center justify-between gap-2 text-slate-700">
                    <span className="font-semibold text-slate-500 flex items-center gap-1.5">
                      <FiRepeat className="w-3.5 h-3.5 text-purple-600" /> Revisions
                    </span>
                    <span className="font-bold text-slate-900">{service.revisions}</span>
                  </div>
                )}

                {service.deliverables && (
                  <div className="pt-1.5 border-t border-slate-200/70 text-slate-700">
                    <span className="font-semibold text-slate-500 flex items-center gap-1.5 mb-0.5">
                      <FiFileText className="w-3.5 h-3.5 text-emerald-600" /> Deliverables
                    </span>
                    <span className="font-bold text-slate-800 block leading-snug">{service.deliverables}</span>
                  </div>
                )}

                {platforms.length > 0 && (
                  <div className="pt-1.5 border-t border-slate-200/70 flex flex-wrap gap-1.5">
                    {platforms.map((plat) => (
                      <span
                        key={plat}
                        className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[10.5px] font-bold text-slate-700"
                      >
                        {plat}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* RIGHT: Title, Starting Price, Packages, Add-ons & WhatsApp Connect */}
            <div className="md:col-span-7 space-y-4">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-[#0B1633] leading-tight m-0">
                  {service.title}
                </h2>
                {service.summary && (
                  <p className="text-[13.5px] text-slate-600 font-medium mt-1.5 leading-relaxed">
                    {service.summary}
                  </p>
                )}
              </div>

              {/* Clear Starting Price Banner */}
              <div className="bg-gradient-to-r from-blue-50 via-indigo-50/70 to-purple-50 border border-blue-200/80 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-[10.5px] font-bold uppercase tracking-wider text-purple-700 block">
                    {activeTier ? `${activeTier.label} (${pricePrefix})` : pricePrefix}
                  </span>
                  <div className="flex items-baseline gap-2 flex-wrap mt-0.5">
                    <span className="text-2xl sm:text-3xl font-extrabold text-[#025afc]">
                      ₹{estimatedPrice.toLocaleString()}
                    </span>
                    {!activeTier && service.discountSavings > 0 && origPrice > baseFinalPrice && (
                      <span className="text-sm font-semibold text-slate-400 line-through">
                        ₹{origPrice.toLocaleString()}
                      </span>
                    )}
                    {activeScopeLabel && (
                      <span className="text-xs sm:text-[13px] font-bold text-slate-700 bg-white px-2.5 py-0.5 rounded-full border border-blue-100">
                        {activeScopeLabel}
                      </span>
                    )}
                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 font-bold text-[10px] uppercase tracking-wide">
                      Inclusive of all taxes
                    </span>
                  </div>
                </div>
                {addonsTotal > 0 && (
                  <span className="text-[11px] font-bold text-purple-700 bg-white px-2.5 py-1 rounded-xl border border-purple-200">
                    Includes +₹{addonsTotal.toLocaleString()} Add-ons
                  </span>
                )}
              </div>

              {/* Select Package / Duration Tiers (If configured in Admin) */}
              {tiers.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                      <FiLayers className="w-3.5 h-3.5 text-[#025afc]" /> Select Package / Plan
                    </span>
                    <span className="text-[11px] font-semibold text-slate-400">
                      Tap to customize estimate
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {tiers.map((tier, idx) => {
                      const isSelected = selectedTierIdx === idx;
                      return (
                        <button
                          key={tier.id || idx}
                          type="button"
                          onClick={() => setSelectedTierIdx(idx)}
                          className={`text-left p-3 rounded-2xl border-2 transition cursor-pointer flex flex-col justify-between gap-1 ${
                            isSelected
                              ? 'border-[#025afc] bg-blue-50/70 shadow-xs'
                              : 'border-slate-200 bg-white hover:border-blue-200'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2 w-full">
                            <span className={`font-bold text-[13px] leading-snug ${isSelected ? 'text-[#025afc]' : 'text-slate-900'}`}>
                              {tier.label}
                            </span>
                            <span className="font-extrabold text-[13.5px] text-slate-900 shrink-0">
                              ₹{Number(tier.price || 0).toLocaleString()}
                            </span>
                          </div>
                          {(tier.unitLabel || tier.note) && (
                            <span className="text-[11px] font-medium text-slate-500 leading-tight">
                              {[tier.unitLabel, tier.note].filter(Boolean).join(' • ')}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Optional Add-ons (If configured in Admin) */}
              {addons.length > 0 && (
                <div className="space-y-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                    <FiZap className="w-3.5 h-3.5 text-purple-600" /> Optional Customizations &amp; Extras
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {addons.map((addon, idx) => {
                      const key = addon.id || `addon_${idx}`;
                      const checked = selectedAddonIds.includes(key);
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => toggleAddon(key)}
                          className={`px-3 py-2.5 rounded-xl border text-left transition cursor-pointer flex items-center justify-between gap-2 ${
                            checked
                              ? 'border-purple-500 bg-purple-50 text-purple-900'
                              : 'border-slate-200 bg-slate-50/60 text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          <span className="flex items-center gap-2 text-xs font-bold min-w-0">
                            <span className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 ${
                              checked ? 'bg-purple-600 border-purple-600 text-white' : 'bg-white border-slate-300'
                            }`}>
                              {checked && <FiCheck className="w-3 h-3" />}
                            </span>
                            <span className="truncate">{addon.label}</span>
                          </span>
                          <span className="text-xs font-extrabold text-purple-700 shrink-0">
                            +₹{Number(addon.price || 0).toLocaleString()}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Description & Bullet Highlights */}
              {(highlights.length > 0 || service.description) && (
                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/80 space-y-2.5">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-slate-700 m-0">
                    What&rsquo;s Included in This Service
                  </h4>
                  {highlights.length > 0 && (
                    <ul className="space-y-1.5 m-0 p-0 list-none">
                      {highlights.map((pt, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-[13px] font-medium text-slate-700">
                          <FiCheckCircle className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  {service.description && (
                    <p className="text-[13px] text-slate-600 leading-relaxed m-0 whitespace-pre-line">
                      {service.description}
                    </p>
                  )}
                </div>
              )}

              {/* Optional Brief Requirement */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                  Quick Note / Requirement (Optional)
                </label>
                <textarea
                  rows={2}
                  value={requirementNote}
                  onChange={(e) => setRequirementNote(e.target.value)}
                  placeholder="Share your business name, required video duration, or goal..."
                  className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white text-[13px] font-medium text-slate-800 focus:outline-none focus:border-[#025afc]"
                />
              </div>

              {/* Primary WhatsApp & Call CTAs */}
              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <a
                  href={buildWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-3.5 px-5 rounded-2xl bg-[#16A34A] hover:bg-[#15803D] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md transition no-underline"
                >
                  <FaWhatsapp className="w-5 h-5" />
                  <span>{ctaLabel}</span>
                </a>
                <a
                  href={`tel:+${WHATSAPP_NUMBER}`}
                  className="sm:w-auto py-3.5 px-5 rounded-2xl bg-[#07152F] hover:bg-[#025afc] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition no-underline"
                >
                  <FiPhoneCall className="w-4 h-4" />
                  <span>Call Us</span>
                </a>
              </div>

              <p className="text-[11px] text-slate-400 font-medium text-center sm:text-left m-0">
                Custom quotes &amp; final pricing depend on duration, complexity &amp; requirements. Discuss directly with our team on WhatsApp.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
