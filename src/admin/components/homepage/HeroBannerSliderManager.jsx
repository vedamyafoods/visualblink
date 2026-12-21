import React, { useState, useMemo } from 'react';
import {
  Image as ImageIcon,
  Upload,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Eye,
  Sliders,
  Smartphone,
  Monitor,
  Link as LinkIcon,
  RefreshCw,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { uploadToCloudinary } from '../../../services/cloudinary';
import heroBannerFallback from '../../../assets/hero_banner.webp';

const LINK_PRESETS = [
  { label: 'No Click Link (Display Only)', value: '' },
  { label: 'All Products Catalog (/?page=products)', value: 'products' },
  { label: 'Social Media Marketing', value: 'products?menu=digital_marketing' },
  { label: 'Social Media Design', value: 'products?menu=designing&submenu=social-media-design' },
  { label: 'Business Cards', value: 'products?category=Business Cards' },
  { label: 'Printing Services', value: 'products?category=Printing' },
  { label: 'Get Custom Quote', value: 'quote' }
];

const resolvePreviewSrc = (src) => {
  if (!src || src === '/hero_banner.png') return heroBannerFallback;
  return src;
};

export const HeroBannerSliderManager = ({ formData, setFormData, onSave }) => {
  const [uploadingKey, setUploadingKey] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [previewIdx, setPreviewIdx] = useState(0);
  const [previewMode, setPreviewMode] = useState('desktop'); // 'desktop' | 'mobile'

  const heroConfig = formData?.hero || {};

  // Build slides array cleanly with backward-compatibility for single bannerImage
  const slides = useMemo(() => {
    if (Array.isArray(heroConfig.slides) && heroConfig.slides.length > 0) {
      return heroConfig.slides;
    }
    return [
      {
        id: 'hero_slide_1',
        title: heroConfig.productTitle || 'VisualBlink Showcase Banner',
        image: heroConfig.bannerImage || '/hero_banner.png',
        mobileImage: '',
        linkUrl: 'products',
        badgeText: '',
        active: true
      }
    ];
  }, [heroConfig]);

  const autoPlay = heroConfig.autoPlay !== false;
  const autoPlayInterval = Number(heroConfig.autoPlayInterval) || 4500;

  const commitHeroUpdate = async (nextSlides, extraHero = {}, autoPersist = false) => {
    const firstActive = nextSlides.find((s) => s.active !== false) || nextSlides[0];
    const nextForm = {
      ...(formData || {}),
      hero: {
        ...heroConfig,
        ...extraHero,
        bannerImage: firstActive?.image || heroConfig.bannerImage || '/hero_banner.png',
        slides: nextSlides
      }
    };
    setFormData(nextForm);
    if (autoPersist && typeof onSave === 'function') {
      await onSave(nextForm);
    }
  };

  const handleAddSlide = () => {
    const nextSlide = {
      id: `hero_slide_${Date.now()}`,
      title: `Banner Slide ${slides.length + 1}`,
      image: heroConfig.bannerImage || '/hero_banner.png',
      mobileImage: '',
      linkUrl: 'products',
      badgeText: '',
      active: true
    };
    const updated = [...slides, nextSlide];
    commitHeroUpdate(updated);
    setPreviewIdx(updated.length - 1);
  };

  const handleDeleteSlide = (index) => {
    if (slides.length <= 1) {
      alert('At least 1 banner slide is required.');
      return;
    }
    const updated = slides.filter((_, idx) => idx !== index);
    commitHeroUpdate(updated);
    setPreviewIdx(Math.max(0, Math.min(previewIdx, updated.length - 1)));
  };

  const handleMoveSlide = (index, dir) => {
    const target = index + dir;
    if (target < 0 || target >= slides.length) return;
    const updated = [...slides];
    const temp = updated[target];
    updated[target] = updated[index];
    updated[index] = temp;
    commitHeroUpdate(updated);
    setPreviewIdx(target);
  };

  const handleSlideField = (index, field, value) => {
    const updated = slides.map((s, idx) => (idx === index ? { ...s, [field]: value } : s));
    commitHeroUpdate(updated);
  };

  const handleUploadImage = async (e, index, field = 'image') => {
    const file = e.target.files?.[0];
    if (!file) return;
    const uploadId = `${index}_${field}`;
    setUploadingKey(uploadId);
    setUploadProgress(0);

    try {
      const res = await uploadToCloudinary(file, 'homepage', (pct) => {
        setUploadProgress(pct);
      });
      if (res && (res.secureUrl || res.url)) {
        const uploadedUrl = res.secureUrl || res.url;
        const updated = slides.map((s, idx) => (idx === index ? { ...s, [field]: uploadedUrl } : s));
        await commitHeroUpdate(updated, {}, true);
      }
    } catch (err) {
      console.warn('Hero banner slide upload failed:', err);
    } finally {
      setUploadingKey(null);
      setUploadProgress(0);
      e.target.value = '';
    }
  };

  const safePreviewIdx = Math.min(previewIdx, Math.max(0, slides.length - 1));
  const activePreviewSlide = slides[safePreviewIdx] || slides[0];

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Top Controls Card */}
      <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200/80 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-700 text-[10px] font-bold uppercase tracking-wider">
              Banner-Only Homepage Hero (Max 400px Height)
            </span>
          </div>
          <h3 className="font-bold text-base sm:text-lg text-slate-900 flex items-center gap-2 m-0">
            <Sliders className="w-5 h-5 text-blue-600" /> Hero Banner Slider ({slides.length} {slides.length === 1 ? 'Slide' : 'Slides'})
          </h3>
          <p className="text-[13px] text-slate-500 font-medium mt-0.5 mb-0">
            Clean full-width banner slider (max 400px desktop height, swipeable carousel on mobile). Add multiple slides below.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <label className="flex items-center gap-2 bg-slate-100 px-3 py-2 rounded-xl border border-slate-200 cursor-pointer text-[12px] font-bold text-slate-700">
            <input
              type="checkbox"
              checked={autoPlay}
              onChange={(e) => commitHeroUpdate(slides, { autoPlay: e.target.checked })}
              className="accent-blue-600"
            />
            Auto-Slide
          </label>

          <select
            value={autoPlayInterval}
            onChange={(e) => commitHeroUpdate(slides, { autoPlayInterval: Number(e.target.value) || 4500 })}
            disabled={!autoPlay}
            className="bg-slate-100 px-3 py-2 rounded-xl border border-slate-200 font-bold text-[12px] text-blue-700 focus:outline-none cursor-pointer disabled:opacity-50"
          >
            <option value={3000}>3 Seconds</option>
            <option value={4500}>4.5 Seconds</option>
            <option value={6000}>6 Seconds</option>
            <option value={8000}>8 Seconds</option>
          </select>

          <button
            type="button"
            onClick={handleAddSlide}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-[12.5px] flex items-center gap-1.5 cursor-pointer border-none shadow-sm transition"
          >
            <Plus className="w-4 h-4" /> Add Banner Slide
          </button>
        </div>
      </div>

      {/* Interactive Live Preview */}
      <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <Eye className="w-4 h-4 text-blue-600" />
            <span className="font-bold text-xs uppercase tracking-wider text-slate-700">
              Live Banner Slider Preview
            </span>
          </div>

          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
            <button
              type="button"
              onClick={() => setPreviewMode('desktop')}
              className={`px-3 py-1.5 rounded-lg text-[11.5px] font-bold flex items-center gap-1.5 cursor-pointer border-none transition ${
                previewMode === 'desktop'
                  ? 'bg-white text-blue-700 shadow-2xs'
                  : 'bg-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" /> Desktop (Max 400px)
            </button>
            <button
              type="button"
              onClick={() => setPreviewMode('mobile')}
              className={`px-3 py-1.5 rounded-lg text-[11.5px] font-bold flex items-center gap-1.5 cursor-pointer border-none transition ${
                previewMode === 'mobile'
                  ? 'bg-white text-blue-700 shadow-2xs'
                  : 'bg-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" /> Mobile Slider
            </button>
          </div>
        </div>

        <div className="flex justify-center bg-slate-50 rounded-2xl p-4 border border-slate-200/70">
          <div
            className={`relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-md transition-all duration-300 ${
              previewMode === 'mobile'
                ? 'w-[340px] max-w-full h-[195px]'
                : 'w-full max-w-5xl h-[280px] sm:h-[360px] max-h-[400px]'
            }`}
          >
            <img
              src={resolvePreviewSrc(
                previewMode === 'mobile' && activePreviewSlide?.mobileImage
                  ? activePreviewSlide.mobileImage
                  : activePreviewSlide?.image
              )}
              alt={activePreviewSlide?.title || 'Preview Slide'}
              className="w-full h-full object-cover object-center"
            />

            {activePreviewSlide?.badgeText && (
              <div className="absolute top-3 right-3 bg-slate-900/80 text-white text-[10px] font-bold px-2.5 py-1 rounded-full">
                {activePreviewSlide.badgeText}
              </div>
            )}

            {slides.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => setPreviewIdx((prev) => (prev - 1 + slides.length) % slides.length)}
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 text-slate-800 shadow flex items-center justify-center border-none cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewIdx((prev) => (prev + 1) % slides.length)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 text-slate-800 shadow flex items-center justify-center border-none cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-slate-950/35 px-2.5 py-1 rounded-full">
                  {slides.map((s, idx) => (
                    <button
                      key={s.id || idx}
                      type="button"
                      onClick={() => setPreviewIdx(idx)}
                      className={`h-2 rounded-full border-none cursor-pointer transition-all ${
                        idx === safePreviewIdx ? 'w-5 bg-white' : 'w-2 bg-white/55'
                      }`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Individual Slide Editors */}
      <div className="space-y-4">
        {slides.map((slide, idx) => {
          const isUploadingDesktop = uploadingKey === `${idx}_image`;
          const isUploadingMobile = uploadingKey === `${idx}_mobileImage`;

          return (
            <div
              key={slide.id || idx}
              className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200/90 shadow-xs space-y-5"
            >
              {/* Slide Header Row */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
                <div className="flex items-center gap-2.5">
                  <span className="w-7 h-7 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center">
                    {idx + 1}
                  </span>
                  <span className="font-bold text-slate-900 text-sm">
                    {slide.title || `Banner Slide ${idx + 1}`}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                      slide.active !== false
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {slide.active !== false ? 'Visible' : 'Hidden'}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <label className="flex items-center gap-1.5 text-xs font-bold text-slate-600 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={slide.active !== false}
                      onChange={(e) => handleSlideField(idx, 'active', e.target.checked)}
                      className="accent-blue-600"
                    />
                    Show on Site
                  </label>

                  <button
                    type="button"
                    onClick={() => handleMoveSlide(idx, -1)}
                    disabled={idx === 0}
                    title="Move Up"
                    className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 disabled:opacity-40 border-none cursor-pointer"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleMoveSlide(idx, 1)}
                    disabled={idx === slides.length - 1}
                    title="Move Down"
                    className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 disabled:opacity-40 border-none cursor-pointer"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeleteSlide(idx)}
                    disabled={slides.length <= 1}
                    title="Delete Slide"
                    className="p-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 disabled:opacity-40 border-none cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Desktop & Mobile Image Upload Columns */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {/* Desktop Banner Upload */}
                <div className="bg-slate-50/70 p-4 rounded-2xl border border-slate-200/80 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                      <Monitor className="w-3.5 h-3.5 text-blue-600" /> Main / Desktop Banner *
                    </span>
                    <span className="text-[10.5px] font-semibold text-slate-400">Rec: 1600×400px</span>
                  </div>

                  <div className="h-36 rounded-xl overflow-hidden border border-slate-200 bg-white relative flex items-center justify-center">
                    <img
                      src={resolvePreviewSrc(slide.image)}
                      alt={`Slide ${idx + 1} Desktop`}
                      className="w-full h-full object-cover"
                    />
                    {isUploadingDesktop && (
                      <div className="absolute inset-0 bg-slate-950/75 flex flex-col items-center justify-center text-white gap-2 p-3">
                        <RefreshCw className="w-5 h-5 animate-spin text-blue-400" />
                        <span className="text-xs font-bold font-mono">{uploadProgress}% Uploaded</span>
                        <div className="w-32 bg-slate-800 rounded-full h-1.5 overflow-hidden">
                          <div
                            className="bg-blue-500 h-1.5 rounded-full transition-all"
                            style={{ width: `${uploadProgress}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <label className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs transition">
                      <Upload className="w-3.5 h-3.5" />
                      {isUploadingDesktop ? `Uploading ${uploadProgress}%...` : 'Upload Desktop Image'}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleUploadImage(e, idx, 'image')}
                        disabled={Boolean(uploadingKey)}
                        className="hidden"
                      />
                    </label>
                    <input
                      type="text"
                      value={slide.image || ''}
                      onChange={(e) => handleSlideField(idx, 'image', e.target.value)}
                      placeholder="https://res.cloudinary.com/..."
                      className="flex-1 min-w-[180px] px-3 py-2 rounded-xl border border-slate-200 bg-white font-mono text-xs text-slate-800 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                {/* Mobile Banner Override Upload */}
                <div className="bg-slate-50/70 p-4 rounded-2xl border border-slate-200/80 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                      <Smartphone className="w-3.5 h-3.5 text-purple-600" /> Mobile Banner (Optional)
                    </span>
                    <span className="text-[10.5px] font-semibold text-slate-400">Uses Desktop if blank</span>
                  </div>

                  <div className="h-36 rounded-xl overflow-hidden border border-slate-200 bg-white relative flex items-center justify-center">
                    {slide.mobileImage ? (
                      <img
                        src={resolvePreviewSrc(slide.mobileImage)}
                        alt={`Slide ${idx + 1} Mobile`}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="text-center px-4 text-slate-400 space-y-1">
                        <ImageIcon className="w-6 h-6 mx-auto opacity-50" />
                        <p className="text-[11px] font-semibold m-0">Using Desktop Banner on Mobile</p>
                      </div>
                    )}
                    {isUploadingMobile && (
                      <div className="absolute inset-0 bg-slate-950/75 flex flex-col items-center justify-center text-white gap-2 p-3">
                        <RefreshCw className="w-5 h-5 animate-spin text-purple-400" />
                        <span className="text-xs font-bold font-mono">{uploadProgress}% Uploaded</span>
                        <div className="w-32 bg-slate-800 rounded-full h-1.5 overflow-hidden">
                          <div
                            className="bg-purple-500 h-1.5 rounded-full transition-all"
                            style={{ width: `${uploadProgress}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <label className="px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs transition">
                      <Upload className="w-3.5 h-3.5" />
                      {isUploadingMobile ? `Uploading ${uploadProgress}%...` : 'Upload Mobile Image'}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleUploadImage(e, idx, 'mobileImage')}
                        disabled={Boolean(uploadingKey)}
                        className="hidden"
                      />
                    </label>
                    <input
                      type="text"
                      value={slide.mobileImage || ''}
                      onChange={(e) => handleSlideField(idx, 'mobileImage', e.target.value)}
                      placeholder="Optional mobile-specific banner URL..."
                      className="flex-1 min-w-[180px] px-3 py-2 rounded-xl border border-slate-200 bg-white font-mono text-xs text-slate-800 focus:outline-none focus:border-purple-500"
                    />
                    {slide.mobileImage && (
                      <button
                        type="button"
                        onClick={() => handleSlideField(idx, 'mobileImage', '')}
                        className="px-2.5 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold border-none cursor-pointer"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Metadata & Click Destination Row */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
                <div>
                  <label className="block font-bold text-slate-700 mb-1 uppercase text-[10px] tracking-wider">
                    Slide Name / Alt Text
                  </label>
                  <input
                    type="text"
                    value={slide.title || ''}
                    onChange={(e) => handleSlideField(idx, 'title', e.target.value)}
                    placeholder="e.g. A4 Pamphlet Printing Offer"
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1 uppercase text-[10px] tracking-wider flex items-center gap-1">
                    <LinkIcon className="w-3 h-3" /> Banner Click Destination
                  </label>
                  <select
                    value={LINK_PRESETS.some((p) => p.value === (slide.linkUrl || '')) ? (slide.linkUrl || '') : '__custom__'}
                    onChange={(e) => {
                      if (e.target.value !== '__custom__') {
                        handleSlideField(idx, 'linkUrl', e.target.value);
                      }
                    }}
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-semibold bg-white focus:outline-none focus:border-blue-500 mb-1.5"
                  >
                    {LINK_PRESETS.map((p) => (
                      <option key={p.label} value={p.value}>{p.label}</option>
                    ))}
                    <option value="__custom__">Custom Path / URL...</option>
                  </select>
                  <input
                    type="text"
                    value={slide.linkUrl || ''}
                    onChange={(e) => handleSlideField(idx, 'linkUrl', e.target.value)}
                    placeholder="e.g. products?category=Printing or https://..."
                    className="w-full p-2 rounded-lg border border-slate-200 font-mono text-[11px] text-slate-600 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1 uppercase text-[10px] tracking-wider">
                    Corner Badge Pill (Optional)
                  </label>
                  <input
                    type="text"
                    value={slide.badgeText || ''}
                    onChange={(e) => handleSlideField(idx, 'badgeText', e.target.value)}
                    placeholder="Leave empty for clean pure banner"
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
