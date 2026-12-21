import React, { useState } from 'react';
import {
  Sparkles,
  Image as ImageIcon,
  Upload,
  Save,
  CheckCircle2,
  Grid,
  Plus,
  Trash2,
  Eye,
  Layers,
  Type,
  Star,
  ArrowRight,
  RefreshCw,
  Sliders
} from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import { uploadToCloudinary } from '../../../services/cloudinary';
import { StatsManager } from './StatsManager';
import { TestimonialsManager } from './TestimonialsManager';
import { BlogsManager } from './BlogsManager';
import { HomepageCategoriesManager } from './HomepageCategoriesManager';
import { MegamenuManager } from './MegamenuManager';
import { PromoBannerSliderManager } from './PromoBannerSliderManager';
import { HeroBannerSliderManager } from './HeroBannerSliderManager';

export const HomepageManager = () => {
  const { homepageSettings, updateHomepageSettings } = useAdmin();

  const [formData, setFormData] = useState(homepageSettings || {});
  const [activeTab, setActiveTab] = useState('navigation'); // 'hero', 'categories', 'navigation', 'preview'
  const [uploadingField, setUploadingField] = useState(null);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Sync state if context changes
  React.useEffect(() => {
    if (homepageSettings) {
      setFormData(homepageSettings);
    }
  }, [homepageSettings]);

  // Cloudinary image upload handler for category card images
  const handleCatImageUpload = async (e, catIndex) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploadingField(`catImage_${catIndex}`);
    const res = await uploadToCloudinary(file, 'homepage_categories');
    if (res.success) {
      setFormData(prev => {
        const updatedCats = [...(prev.categoriesSection?.categories || [])];
        updatedCats[catIndex] = {
          ...updatedCats[catIndex],
          img: res.url
        };
        return {
          ...prev,
          categoriesSection: {
            ...prev.categoriesSection,
            categories: updatedCats
          }
        };
      });
    }
    setUploadingField(null);
  };

  const handleSave = async () => {
    await updateHomepageSettings(formData);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const addCategoryCard = () => {
    const currentCats = formData.categoriesSection?.categories || [];
    const newCat = {
      id: `cat_${Date.now()}`,
      name: 'New Custom Category',
      sub: 'Custom high-precision print products & packaging',
      img: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=600',
      iconName: 'FiBox'
    };
    setFormData(prev => ({
      ...prev,
      categoriesSection: {
        ...prev.categoriesSection,
        categories: [...currentCats, newCat]
      }
    }));
  };

  const removeCategoryCard = (index) => {
    setFormData(prev => ({
      ...prev,
      categoriesSection: {
        ...prev.categoriesSection,
        categories: prev.categoriesSection.categories.filter((_, idx) => idx !== index)
      }
    }));
  };

  return (
    <div className="space-y-6 text-slate-800 font-sans pb-12">
      {/* Top Banner & Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 p-6 rounded-3xl text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-1">
            <span className="px-3 py-0.5 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-300 text-[10px] font-bold uppercase tracking-widest backdrop-blur-md">
              Storefront Customization Studio
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight flex items-center gap-2 text-white">
            <Sparkles className="w-6 h-6 text-amber-400" />
            Homepage Banner & Category Manager
          </h2>
          <p className="text-[14px] text-slate-300 max-w-2xl mt-1 font-medium">
            Customize hero headline banners, Cloudinary showcase images, and Category section cards synced directly with Firebase real-time database.
          </p>
        </div>

        <div className="flex items-center gap-3 relative z-10">
          <button
            type="button"
            onClick={handleSave}
            className="px-6 py-3 rounded-2xl bg-[#025afc] hover:bg-[#6a32f0] text-white font-bold text-[14px] flex items-center gap-2 shadow-lg shadow-[#025afc]/30 transition cursor-pointer border-none"
          >
            {saveSuccess ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-white" /> Saved to Firebase!
              </>
            ) : (
              <>
                <Save className="w-4 h-4" /> Save & Publish Live
              </>
            )}
          </button>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="bg-white p-2 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-2 overflow-x-auto whitespace-nowrap scrollbar-hide">
        <button
          type="button"
          onClick={() => setActiveTab('hero')}
          className={`px-5 py-2.5 rounded-xl text-[14px] font-bold transition flex items-center gap-2 cursor-pointer border ${activeTab === 'hero'
            ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
            : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
            }`}
        >
          <ImageIcon className="w-4 h-4" /> 1. Hero Banner Slider
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('categories')}
          className={`px-5 py-2.5 rounded-xl text-[14px] font-bold transition flex items-center gap-2 cursor-pointer border shrink-0 ${activeTab === 'categories'
            ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
            : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
            }`}
        >
          <Grid className="w-4 h-4" /> 2. Category Section Studio
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('navigation')}
          className={`px-5 py-2.5 rounded-xl text-[14px] font-bold transition flex items-center gap-2 cursor-pointer border shrink-0 ${activeTab === 'navigation'
            ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
            : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
            }`}
        >
          <Layers className="w-4 h-4" /> 3. Header Navigation (Megamenu)
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('promo_slider')}
          className={`px-5 py-2.5 rounded-xl text-[14px] font-bold transition flex items-center gap-2 cursor-pointer border shrink-0 ${activeTab === 'promo_slider'
            ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
            : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
            }`}
        >
          <Sliders className="w-4 h-4" /> 4. Mid-Page Promo Slider
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('stats')}
          className={`px-5 py-2.5 rounded-xl text-[14px] font-bold transition flex items-center gap-2 cursor-pointer border shrink-0 ${activeTab === 'stats'
            ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
            : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
            }`}
        >
          <Sparkles className="w-4 h-4" /> 5. Built for Business Stats
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('testimonials')}
          className={`px-5 py-2.5 rounded-xl text-[14px] font-bold transition flex items-center gap-2 cursor-pointer border shrink-0 ${activeTab === 'testimonials'
            ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
            : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
            }`}
        >
          <Star className="w-4 h-4" /> 6. Customer Testimonials
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('blogs')}
          className={`px-5 py-2.5 rounded-xl text-[14px] font-bold transition flex items-center gap-2 cursor-pointer border shrink-0 ${activeTab === 'blogs'
            ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
            : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
            }`}
        >
          <Type className="w-4 h-4" /> 7. Latest Blog Posts
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('preview')}
          className={`px-5 py-2.5 rounded-xl text-[14px] font-bold transition flex items-center gap-2 cursor-pointer border shrink-0 ${activeTab === 'preview'
            ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
            : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
            }`}
        >
          <Eye className="w-4 h-4" /> Live Customer Storefront Preview
        </button>
      </div>

      {/* TAB 1: HERO BANNER SLIDER STUDIO */}
      {activeTab === 'hero' && (
        <HeroBannerSliderManager
          formData={formData}
          setFormData={setFormData}
          onSave={async (nextForm) => {
            await updateHomepageSettings(nextForm);
            setSaveSuccess(true);
            setTimeout(() => setSaveSuccess(false), 3000);
          }}
        />
      )}

      {/* TAB 2: CATEGORY SECTION STUDIO */}
      {activeTab === 'categories' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
            <h3 className="font-bold text-sm text-slate-900 uppercase tracking-wider text-blue-600 flex items-center gap-2 border-b border-slate-100 pb-3">
              <Grid className="w-4 h-4" /> Category Section Titles & Description
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-[14px]">
              <div>
                <label className="block font-bold text-slate-700 mb-1.5 uppercase text-[10px] tracking-wider">Section Eyebrow Badge</label>
                <input
                  type="text"
                  value={formData.categoriesSection?.badgeText || ''}
                  onChange={(e) => setFormData({
                    ...formData,
                    categoriesSection: { ...formData.categoriesSection, badgeText: e.target.value }
                  })}
                  className="w-full p-3 rounded-xl border border-slate-200 font-semibold focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1.5 uppercase text-[10px] tracking-wider">Heading Prefix</label>
                <input
                  type="text"
                  value={formData.categoriesSection?.headingLine1 || ''}
                  onChange={(e) => setFormData({
                    ...formData,
                    categoriesSection: { ...formData.categoriesSection, headingLine1: e.target.value }
                  })}
                  className="w-full p-3 rounded-xl border border-slate-200 font-bold focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1.5 uppercase text-[10px] tracking-wider">Heading Highlight (Orange)</label>
                <input
                  type="text"
                  value={formData.categoriesSection?.headingHighlight || ''}
                  onChange={(e) => setFormData({
                    ...formData,
                    categoriesSection: { ...formData.categoriesSection, headingHighlight: e.target.value }
                  })}
                  className="w-full p-3 rounded-xl border border-slate-200 font-bold text-[#025afc] focus:outline-none focus:border-[#025afc]"
                />
              </div>

              <div className="md:col-span-3">
                <label className="block font-bold text-slate-700 mb-1.5 uppercase text-[10px] tracking-wider">Section Subtitle Description</label>
                <textarea
                  rows={2}
                  value={formData.categoriesSection?.description || ''}
                  onChange={(e) => setFormData({
                    ...formData,
                    categoriesSection: { ...formData.categoriesSection, description: e.target.value }
                  })}
                  className="w-full p-3 rounded-xl border border-slate-200 font-medium focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>
          </div>

          <HomepageCategoriesManager />
        </div>
      )}

      {/* TAB: HEADER NAVIGATION STUDIO */}
      {activeTab === 'navigation' && (
        <MegamenuManager />
      )}

      {/* TAB 3: LIVE CUSTOMER STOREFRONT PREVIEW */}
      {activeTab === 'preview' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="bg-slate-900 rounded-3xl p-6 text-white border border-slate-800 shadow-2xl space-y-8">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse"></span>
                <span className="font-bold text-[14px] text-slate-300 uppercase tracking-widest">
                  Live Customer View Mockup
                </span>
              </div>
              <span className="text-[14px] text-slate-400 font-mono">Real-time preview mode</span>
            </div>

            {/* Mock Hero Banner Slider Section */}
            <div className="rounded-2xl overflow-hidden h-56 border border-white/20 relative bg-slate-800">
              <img
                src={(formData.hero?.slides?.[0]?.image) || formData.hero?.bannerImage}
                alt="Hero banner showcase"
                className="w-full h-full object-cover"
              />
              {((formData.hero?.slides?.length || 1) > 1) && (
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 bg-black/40 px-2.5 py-1 rounded-full">
                  {formData.hero.slides.map((s, idx) => (
                    <span
                      key={s.id || idx}
                      className={`h-2 rounded-full ${idx === 0 ? 'w-5 bg-white' : 'w-2 bg-white/50'}`}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Mock Categories Section */}
            <div className="space-y-4">
              <div>
                <span className="text-[#025afc] text-[10px] font-bold uppercase tracking-widest">
                  {formData.categoriesSection?.badgeText}
                </span>
                <h2 className="text-xl font-bold text-white">
                  {formData.categoriesSection?.headingLine1} <span className="text-[#025afc]">{formData.categoriesSection?.headingHighlight}</span>
                </h2>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {(formData.categoriesSection?.categories || []).map((cat, i) => (
                  <div key={i} className="bg-slate-800 rounded-xl p-2.5 border border-slate-700 space-y-2">
                    <div className="h-24 rounded-lg overflow-hidden bg-slate-900">
                      <img src={cat.img} alt={cat.name} className="w-full h-full object-cover" />
                    </div>
                    <p className="font-bold text-[14px] text-white truncate">{cat.name}</p>
                    <p className="text-[10px] text-slate-400 line-clamp-1">{cat.sub}</p>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      )}

      {/* TAB 4: MID-PAGE PROMO BANNER SLIDER */}
      {activeTab === 'promo_slider' && (
        <PromoBannerSliderManager
          formData={formData}
          setFormData={setFormData}
          onSave={handleSave}
          isSaving={uploadingField !== null}
        />
      )}

      {/* TAB 5: STATS */}
      {activeTab === 'stats' && <StatsManager />}

      {/* TAB 5: TESTIMONIALS */}
      {activeTab === 'testimonials' && <TestimonialsManager />}

      {/* TAB 6: BLOGS */}
      {activeTab === 'blogs' && <BlogsManager />}

    </div>
  );
};
