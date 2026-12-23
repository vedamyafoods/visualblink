import React, { useState } from 'react';
import {
  Share2,
  Plus,
  Edit3,
  Trash2,
  Upload,
  CheckCircle2,
  Search,
  Sparkles,
  Tag,
  Clock,
  Image as ImageIcon,
  Eye,
  EyeOff,
  Percent,
  Zap,
  Cloud
} from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import { uploadToCloudinary } from '../../../services/cloudinary';
import { CloudinaryMediaPickerModal } from '../cloudinary/CloudinaryMediaPickerModal';

const SERVICE_CATEGORIES = [
  {
    key: 'header-social-media-marketing',
    label: 'Social Media Marketing (Highlighted Header Menu)',
    menuId: 'social-media-marketing',
    menuTitle: 'Social Media Marketing',
    submenuId: 'social-media-marketing',
    submenuTitle: 'Social Media Marketing'
  },
  {
    key: 'designing-social-media-design',
    label: 'Designing → Social Media Design',
    menuId: 'designing',
    menuTitle: 'Designing',
    submenuId: 'social-media-design',
    submenuTitle: 'Social Media Design'
  },
  {
    key: 'digital-social-media-marketing',
    label: 'Digital Marketing → Social Media Marketing',
    menuId: 'digital-marketing',
    menuTitle: 'Digital Marketing',
    submenuId: 'social-media-marketing',
    submenuTitle: 'Social Media Marketing'
  },
  {
    key: 'digital-google-business',
    label: 'Digital Marketing → Google Business',
    menuId: 'digital-marketing',
    menuTitle: 'Digital Marketing',
    submenuId: 'google-business',
    submenuTitle: 'Google Business Profile'
  },
  {
    key: 'digital-whatsapp-marketing',
    label: 'Digital Marketing → WhatsApp Marketing',
    menuId: 'digital-marketing',
    menuTitle: 'Digital Marketing',
    submenuId: 'whatsapp-marketing',
    submenuTitle: 'WhatsApp Marketing'
  },
  {
    key: 'digital-meta-ads',
    label: 'Digital Marketing → Meta Ads',
    menuId: 'digital-marketing',
    menuTitle: 'Digital Marketing',
    submenuId: 'meta-ads',
    submenuTitle: 'Meta Ads Management'
  },
  {
    key: 'video-reel-editing',
    label: 'Video & AI Studio → Reel Editing',
    menuId: 'video-ai-studio',
    menuTitle: 'Video & AI Studio',
    submenuId: 'reel-editing',
    submenuTitle: 'Reel Editing'
  },
  {
    key: 'website-development',
    label: 'Website & Business Setup → Website Development',
    menuId: 'website-business-setup',
    menuTitle: 'Website & Business Setup',
    submenuId: 'website-development',
    submenuTitle: 'Website Development'
  },
  {
    key: 'packages-growth-kit',
    label: 'Business Packages → Business Software Development',
    menuId: 'business-packages',
    menuTitle: 'Business Packages',
    submenuId: 'business-growth-kit',
    submenuTitle: 'Business Software Development'
  }
];

const PLATFORMS = ['Instagram', 'Facebook', 'YouTube', 'LinkedIn', 'WhatsApp', 'Google', 'All Platforms'];
const DESIGN_TYPES = [
  'Post Design',
  'Story Design',
  'Banner / Cover',
  'Carousel',
  'Animated / Motion',
  'Profile Branding',
  'Reel / Video',
  'Ad Campaign'
];

const EMPTY_FORM = {
  title: '',
  slug: '',
  categoryKey: 'header-social-media-marketing',
  navigationMenuId: 'social-media-marketing',
  navigationMenuTitle: 'Social Media Marketing',
  navigationSubmenuId: 'social-media-marketing',
  navigationSubmenuTitle: 'Social Media Marketing',
  platform: 'Instagram',
  platforms: ['Instagram'],
  designType: 'Post Design',
  price: 299,
  discount: 0,
  discountType: 'percent', // 'percent' | 'flat'
  deliveryTime: '24-48 Hours',
  revisions: '2 Revisions Included',
  deliverables: 'High-Res PNG/JPG + Print/Web Ready Formats',
  summary: '',
  description: '',
  images: [],
  image: '',
  featured: false,
  active: true
};

const QUICK_TEMPLATES = [
  {
    title: 'Instagram Post Design',
    platform: 'Instagram',
    platforms: ['Instagram'],
    designType: 'Post Design',
    price: 399,
    discount: 25,
    discountType: 'percent',
    deliveryTime: '24-48 Hours',
    revisions: '2 Revisions Included',
    summary: 'Engaging & branded post design tailored for Instagram.',
    description: 'Custom branded Instagram post creative designed in 1080×1080 or 1080×1350 portrait size with brand colors, typography, and call-to-action.',
    categoryKey: 'social-media-design'
  },
  {
    title: 'Carousel Design - 5 Slides',
    platform: 'Instagram',
    platforms: ['Instagram', 'LinkedIn'],
    designType: 'Carousel',
    price: 999,
    discount: 20,
    discountType: 'percent',
    deliveryTime: '48 Hours',
    revisions: '3 Revisions Included',
    summary: 'Tell a complete story in a multi-slide swipeable carousel (5 slides).',
    description: 'High-converting 5-slide seamless carousel creative for product launches, educational tips, or brand storytelling.',
    categoryKey: 'social-media-design'
  },
  {
    title: 'Monthly Social Media Marketing',
    platform: 'All Platforms',
    platforms: ['Instagram', 'Facebook', 'LinkedIn'],
    designType: 'Ad Campaign',
    price: 4999,
    discount: 20,
    discountType: 'percent',
    deliveryTime: 'Monthly Plan',
    revisions: 'Unlimited Minor Edits',
    summary: 'Complete monthly social media posts, reels, captions & page growth.',
    description: 'Includes 12 custom posts, 4 reels, hashtag strategy, festive creatives, and account scheduling across Instagram & Facebook.',
    categoryKey: 'social-media-marketing'
  },
  {
    title: 'Instagram Reel Editing',
    platform: 'Instagram',
    platforms: ['Instagram', 'YouTube'],
    designType: 'Reel / Video',
    price: 699,
    discount: 15,
    discountType: 'percent',
    deliveryTime: '24-48 Hours',
    revisions: '2 Revisions Included',
    summary: 'Dynamic short-form video editing with captions, transitions & trending audio.',
    description: 'Professional vertical 9:16 video editing with kinetic captions, color grading, sound effects, and hook optimization.',
    categoryKey: 'reel-editing'
  }
];

export const SocialMediaServicesManager = () => {
  const {
    socialMediaServices = [],
    saveSocialMediaService,
    removeSocialMediaService
  } = useAdmin();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [saving, setSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterPlatform, setFilterPlatform] = useState('All');
  const [newImgUrl, setNewImgUrl] = useState('');
  const [mediaPickerOpen, setMediaPickerOpen] = useState(false);

  const computeFinalPrice = (priceVal, discountVal, discountType) => {
    const p = Math.max(0, Number(priceVal) || 0);
    const d = Math.max(0, Number(discountVal) || 0);
    if (discountType === 'flat') {
      return Math.max(0, Math.round((p - Math.min(p, d)) * 100) / 100);
    }
    const pct = Math.min(100, d);
    return Math.max(0, Math.round((p - (p * pct) / 100) * 100) / 100);
  };

  const openCreateModal = () => {
    setEditingService(null);
    setFormData(EMPTY_FORM);
    setIsModalOpen(true);
  };

  const openEditModal = (srv) => {
    const matchedCat = SERVICE_CATEGORIES.find(
      (c) => c.key === srv.categoryKey || (c.menuId === srv.navigationMenuId && c.submenuId === srv.navigationSubmenuId) || c.submenuId === srv.navigationSubmenuId
    ) || SERVICE_CATEGORIES[0];

    const imgs = Array.isArray(srv.images) && srv.images.length > 0
      ? srv.images
      : (srv.image ? [srv.image] : []);

    setEditingService(srv);
    setFormData({
      ...EMPTY_FORM,
      ...srv,
      categoryKey: matchedCat.key,
      navigationMenuId: srv.navigationMenuId || matchedCat.menuId,
      navigationMenuTitle: srv.navigationMenuTitle || matchedCat.menuTitle,
      navigationSubmenuId: srv.navigationSubmenuId || matchedCat.submenuId,
      navigationSubmenuTitle: srv.navigationSubmenuTitle || matchedCat.submenuTitle,
      platforms: Array.isArray(srv.platforms) && srv.platforms.length > 0
        ? srv.platforms
        : (srv.platform ? [srv.platform] : ['Instagram']),
      images: imgs,
      image: imgs[0] || srv.image || ''
    });
    setIsModalOpen(true);
  };

  const handleCategoryChange = (selectedKey) => {
    const found = SERVICE_CATEGORIES.find((c) => c.key === selectedKey || c.submenuId === selectedKey) || SERVICE_CATEGORIES[0];
    setFormData((prev) => ({
      ...prev,
      categoryKey: found.key,
      navigationMenuId: found.menuId,
      navigationMenuTitle: found.menuTitle,
      navigationSubmenuId: found.submenuId,
      navigationSubmenuTitle: found.submenuTitle
    }));
  };

  const applyTemplate = (tpl) => {
    const matchedCat = SERVICE_CATEGORIES.find((c) => c.key === tpl.categoryKey || c.submenuId === tpl.categoryKey) || SERVICE_CATEGORIES[0];
    setFormData((prev) => ({
      ...prev,
      ...tpl,
      categoryKey: matchedCat.key,
      slug: tpl.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
      navigationMenuId: matchedCat.menuId,
      navigationMenuTitle: matchedCat.menuTitle,
      navigationSubmenuId: matchedCat.submenuId,
      navigationSubmenuTitle: matchedCat.submenuTitle
    }));
  };

  const togglePlatform = (plat) => {
    setFormData((prev) => {
      const current = Array.isArray(prev.platforms) ? prev.platforms : [];
      const exists = current.includes(plat);
      const next = exists ? current.filter((p) => p !== plat) : [...current, plat];
      const finalList = next.length > 0 ? next : [plat];
      return {
        ...prev,
        platforms: finalList,
        platform: finalList[0]
      };
    });
  };

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploadingImage(true);
    setUploadProgress(0);

    const uploaded = [];
    for (let i = 0; i < files.length; i++) {
      try {
        const res = await uploadToCloudinary(files[i], 'social_media_services', (pct) => {
          setUploadProgress(Math.round(((i + pct / 100) / files.length) * 100));
        });
        if (res && (res.secureUrl || res.url)) {
          uploaded.push(res.secureUrl || res.url);
        } else {
          alert(res?.error || 'Image upload failed. Please try again.');
        }
      } catch (err) {
        console.warn('Service image upload failed:', err.message);
        alert(`Image upload failed: ${err.message}`);
      }
    }

    if (uploaded.length > 0) {
      setFormData((prev) => {
        const merged = [...(prev.images || []), ...uploaded];
        return {
          ...prev,
          images: merged,
          image: merged[0] || prev.image || ''
        };
      });
    }
    setUploadingImage(false);
    setUploadProgress(0);
    e.target.value = '';
  };

  const handleAddImageUrl = () => {
    const val = newImgUrl.trim();
    if (!val) return;
    setFormData((prev) => {
      const merged = [...(prev.images || []), val];
      return {
        ...prev,
        images: merged,
        image: merged[0] || val
      };
    });
    setNewImgUrl('');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      alert('Please enter a Service Name.');
      return;
    }

    setSaving(true);
    try {
      const cleanImages = (formData.images || []).filter(Boolean);
      const payload = {
        ...formData,
        title: formData.title.trim(),
        name: formData.title.trim(),
        slug: formData.slug || formData.title.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
        images: cleanImages,
        image: cleanImages[0] || formData.image || '',
        platform: formData.platforms?.[0] || formData.platform || 'Instagram'
      };
      await saveSocialMediaService(payload);
      setIsModalOpen(false);
      setEditingService(null);
    } catch (err) {
      alert(`Failed to save service: ${err?.message || 'Please check your connection and login.'}`);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (srv) => {
    if (window.confirm(`Delete "${srv.title || srv.name}"? It will be removed from the website immediately.`)) {
      await removeSocialMediaService(srv.id);
    }
  };

  const handleToggleActive = async (srv) => {
    await saveSocialMediaService({ ...srv, active: srv.active === false });
  };

  const filteredServices = socialMediaServices.filter((s) => {
    const matchesSearch =
      (s.title || s.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (s.navigationSubmenuTitle || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (s.summary || s.description || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesPlatform =
      filterPlatform === 'All' ||
      s.platform === filterPlatform ||
      (Array.isArray(s.platforms) && s.platforms.includes(filterPlatform));
    return matchesSearch && matchesPlatform;
  });

  const liveFinalPrice = computeFinalPrice(formData.price, formData.discount, formData.discountType);

  return (
    <div className="space-y-6 pb-12 font-sans text-slate-900">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#4f46e5] via-[#6d28d9] to-[#db2777] p-6 rounded-3xl text-white shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-3 py-0.5 rounded-full bg-white/15 border border-white/25 text-white text-[10px] font-bold uppercase tracking-widest">
              Dedicated Service Studio
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight flex items-center gap-2.5 text-white">
            <Share2 className="w-6 h-6 text-pink-200" />
            Social Media &amp; Digital Services Manager
          </h2>
          <p className="text-[13.5px] text-purple-100 max-w-2xl mt-1 font-medium">
            Add &amp; manage Social Media Design, Social Media Marketing, Reel Editing, Meta Ads &amp; Digital packages. Syncs live to the header &amp; ?page=products#catalog!
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="px-5 py-3 rounded-2xl bg-white hover:bg-purple-50 text-[#4f46e5] font-bold text-[14px] flex items-center gap-2 shadow-lg transition cursor-pointer border-none active:scale-95"
        >
          <Plus className="w-4 h-4" /> Add Social Media Service
        </button>
      </div>

      {/* Stats Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <div className="text-2xl font-bold text-slate-900">{socialMediaServices.length}</div>
          <div className="text-[13px] font-semibold text-slate-500">Total Digital Services</div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <div className="text-2xl font-bold text-emerald-600">
            {socialMediaServices.filter((s) => s.active !== false).length}
          </div>
          <div className="text-[13px] font-semibold text-slate-500">Live on Website</div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <div className="text-2xl font-bold text-purple-600">
            {socialMediaServices.filter((s) => Number(s.discount) > 0).length}
          </div>
          <div className="text-[13px] font-semibold text-slate-500">Active Discount Offers</div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <div className="text-2xl font-bold text-blue-600">
            {new Set(socialMediaServices.map((s) => s.navigationSubmenuTitle || s.platform)).size}
          </div>
          <div className="text-[13px] font-semibold text-slate-500">Active Service Channels</div>
        </div>
      </div>

      {/* Search & Platform Filters */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search social media services..."
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-[14px] font-semibold focus:outline-none focus:border-purple-500 text-slate-800"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
          {['All', ...PLATFORMS].map((plat) => (
            <button
              key={plat}
              type="button"
              onClick={() => setFilterPlatform(plat)}
              className={`px-3 py-1.5 rounded-xl font-bold text-[13px] shrink-0 cursor-pointer transition border ${filterPlatform === plat
                ? 'bg-purple-600 text-white border-purple-600 shadow-xs'
                : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-slate-300'
                }`}
            >
              {plat}
            </button>
          ))}
        </div>
      </div>

      {/* Services Grid */}
      {filteredServices.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border-2 border-dashed border-slate-200 space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center mx-auto">
            <Sparkles className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-slate-900">No Social Media Services Added Yet</h3>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            Click <strong>Add Social Media Service</strong> above to easily upload your first service with pricing, discount, description, and showcase images.
          </p>
          <button
            type="button"
            onClick={openCreateModal}
            className="px-6 py-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-sm cursor-pointer border-none shadow-md"
          >
            + Create First Service
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredServices.map((srv) => {
            const imgSrc = srv.images?.[0] || srv.image;
            const origPrice = Number(srv.price || 0);
            const finalP = srv.finalPrice !== undefined
              ? Number(srv.finalPrice)
              : computeFinalPrice(origPrice, srv.discount, srv.discountType);
            const hasDiscount = Number(srv.discount) > 0 && finalP < origPrice;

            return (
              <div
                key={srv.id}
                className={`bg-white rounded-2xl border overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between group ${srv.active === false ? 'border-slate-200 opacity-70' : 'border-slate-200/90'}`}
              >
                <div>
                  <div className="aspect-[16/10] bg-slate-100 relative overflow-hidden">
                    {imgSrc ? (
                      <img src={imgSrc} alt={srv.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-slate-400">
                        <ImageIcon className="w-8 h-8 mb-1 text-slate-300" />
                        <span className="text-[11px] font-bold">No Image</span>
                      </div>
                    )}

                    <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-white/95 text-purple-700 font-bold text-[10.5px] border border-purple-200 shadow-2xs">
                      {srv.platform || srv.platforms?.[0] || 'Social Media'}
                    </span>

                    {hasDiscount && (
                      <span className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full bg-emerald-500 text-white font-bold text-[10.5px] shadow-2xs">
                        {srv.discountType === 'flat' ? `₹${srv.discount} OFF` : `${srv.discount}% OFF`}
                      </span>
                    )}
                  </div>

                  <div className="p-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10.5px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md truncate">
                        {srv.navigationSubmenuTitle || srv.designType || 'Social Media Design'}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleToggleActive(srv)}
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1 border cursor-pointer ${srv.active !== false
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-slate-100 text-slate-500 border-slate-200'
                          }`}
                      >
                        {srv.active !== false ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                        {srv.active !== false ? 'Live' : 'Hidden'}
                      </button>
                    </div>

                    <h3 className="font-bold text-base text-slate-900 line-clamp-1">{srv.title}</h3>
                    <p className="text-[13px] text-slate-500 line-clamp-2 leading-relaxed">
                      {srv.summary || srv.description || 'Custom social media & digital creative service.'}
                    </p>

                    <div className="pt-1 flex items-baseline justify-between gap-2">
                      <div className="flex items-baseline gap-2">
                        <span className="text-lg font-bold text-[#025afc]">₹{finalP.toLocaleString()}</span>
                        {hasDiscount && (
                          <span className="text-xs font-semibold text-slate-400 line-through">
                            ₹{origPrice.toLocaleString()}
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {srv.deliveryTime || '24-48 Hours'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="p-4 pt-3 border-t border-slate-100 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEditModal(srv)}
                    className="flex-1 py-2 px-3 rounded-xl bg-slate-100 hover:bg-purple-50 hover:text-purple-700 font-bold text-[13px] flex items-center justify-center gap-1.5 text-slate-700 transition-colors border-none cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" /> Edit Service
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(srv)}
                    className="py-2 px-3 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold text-[13px] flex items-center justify-center gap-1 transition-colors border-none cursor-pointer"
                    title="Delete Service"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Simple Add / Edit Service Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 animate-in fade-in duration-200">
          <form
            onSubmit={handleSave}
            className="bg-white rounded-3xl w-full max-w-3xl shadow-2xl border border-slate-200 flex flex-col max-h-[92vh] overflow-hidden"
          >
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-white shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center border border-purple-100">
                  <Share2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base sm:text-lg text-slate-900">
                    {editingService ? `Edit Service: ${formData.title}` : 'Add New Social Media / Digital Service'}
                  </h3>
                  <p className="text-[12.5px] text-slate-500 font-medium">
                    Simple upload — set service name, pricing, discount, description &amp; showcase images.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold flex items-center justify-center border-none cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Quick 1-Click Templates (Create mode only) */}
            {!editingService && (
              <div className="bg-purple-50/70 px-6 py-2.5 border-b border-purple-100 flex items-center gap-2 flex-wrap shrink-0">
                <span className="text-xs font-bold text-purple-900 flex items-center gap-1 mr-1">
                  <Zap className="w-3.5 h-3.5 text-purple-600" /> Quick Fill:
                </span>
                {QUICK_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.title}
                    type="button"
                    onClick={() => applyTemplate(tpl)}
                    className="px-2.5 py-1 rounded-lg bg-white hover:bg-purple-600 hover:text-white text-slate-700 font-bold text-[11.5px] border border-purple-200 transition cursor-pointer"
                  >
                    + {tpl.title}
                  </button>
                ))}
              </div>
            )}

            {/* Modal Body */}
            <div className="p-6 space-y-5 overflow-y-auto flex-1 custom-scrollbar bg-slate-50/40">
              {/* Row 1: Service Name & Category */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block font-bold text-slate-700 mb-1.5 uppercase text-[10px] tracking-wider">
                      Service Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.title}
                      onChange={(e) => setFormData({
                        ...formData,
                        title: e.target.value,
                        slug: e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
                      })}
                      placeholder="e.g. Instagram Post Design / Monthly Social Media Marketing"
                      className="w-full p-3 rounded-xl border border-slate-200 font-bold text-slate-900 focus:outline-none focus:border-purple-500 text-[14px]"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1.5 uppercase text-[10px] tracking-wider">
                      Header Menu &amp; Category Placement *
                    </label>
                    <select
                      value={formData.categoryKey}
                      onChange={(e) => handleCategoryChange(e.target.value)}
                      className="w-full p-3 rounded-xl border border-slate-200 font-bold text-slate-800 bg-white focus:outline-none focus:border-purple-500 text-[13.5px]"
                    >
                      {SERVICE_CATEGORIES.map((c) => (
                        <option key={c.key} value={c.key}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1.5 uppercase text-[10px] tracking-wider">
                      Design / Service Type
                    </label>
                    <select
                      value={formData.designType}
                      onChange={(e) => setFormData({ ...formData, designType: e.target.value })}
                      className="w-full p-3 rounded-xl border border-slate-200 font-bold text-slate-800 bg-white focus:outline-none focus:border-purple-500 text-[13.5px]"
                    >
                      {DESIGN_TYPES.map((dt) => (
                        <option key={dt} value={dt}>{dt}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Platforms Pills */}
                <div>
                  <label className="block font-bold text-slate-700 mb-1.5 uppercase text-[10px] tracking-wider">
                    Target Social Platform(s)
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {PLATFORMS.map((plat) => {
                      const selected = (formData.platforms || []).includes(plat);
                      return (
                        <button
                          key={plat}
                          type="button"
                          onClick={() => togglePlatform(plat)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${selected
                            ? 'bg-purple-600 text-white border-purple-600 shadow-xs'
                            : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                            }`}
                        >
                          {selected ? '✓ ' : '+ '}{plat}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Row 2: Price, Discount & Live Final Price */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-4">
                <h4 className="font-bold text-xs uppercase tracking-wider text-purple-700 flex items-center gap-1.5">
                  <Percent className="w-4 h-4" /> Pricing &amp; Discount Setup
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1.5 uppercase text-[10px] tracking-wider">
                      Original Price (₹) *
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      required
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value === '' ? '' : Math.max(0, Number(e.target.value)) })}
                      className="w-full p-3 rounded-xl border border-slate-200 font-bold text-slate-900 focus:outline-none focus:border-purple-500 text-[14px]"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1.5 uppercase text-[10px] tracking-wider">
                      Discount ({formData.discountType === 'flat' ? '₹' : '%'})
                    </label>
                    <div className="flex gap-1.5">
                      <input
                        type="number"
                        min="0"
                        step="1"
                        value={formData.discount}
                        onChange={(e) => setFormData({ ...formData, discount: e.target.value === '' ? '' : Math.max(0, Number(e.target.value)) })}
                        className="w-full p-3 rounded-xl border border-slate-200 font-bold text-slate-900 focus:outline-none focus:border-purple-500 text-[14px]"
                      />
                      <button
                        type="button"
                        onClick={() => setFormData({ ...formData, discountType: formData.discountType === 'percent' ? 'flat' : 'percent' })}
                        className="px-3 rounded-xl bg-purple-50 text-purple-700 border border-purple-200 font-bold text-xs shrink-0 cursor-pointer"
                        title="Switch between % and Flat ₹ discount"
                      >
                        {formData.discountType === 'flat' ? '₹' : '%'}
                      </button>
                    </div>
                  </div>

                  <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 flex flex-col justify-center">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                      Final Website Price
                    </span>
                    <div className="flex items-baseline gap-2 mt-0.5">
                      <span className="text-xl font-bold text-emerald-700">₹{liveFinalPrice.toLocaleString()}</span>
                      {Number(formData.discount) > 0 && (
                        <span className="text-xs font-semibold text-slate-400 line-through">
                          ₹{Number(formData.price || 0).toLocaleString()}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1.5 uppercase text-[10px] tracking-wider">
                      Delivery / Turnaround Time
                    </label>
                    <input
                      type="text"
                      value={formData.deliveryTime}
                      onChange={(e) => setFormData({ ...formData, deliveryTime: e.target.value })}
                      placeholder="e.g. 24-48 Hours / Monthly"
                      className="w-full p-3 rounded-xl border border-slate-200 font-semibold text-slate-800 focus:outline-none focus:border-purple-500 text-[13.5px]"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1.5 uppercase text-[10px] tracking-wider">
                      Revisions / Key Highlight
                    </label>
                    <input
                      type="text"
                      value={formData.revisions}
                      onChange={(e) => setFormData({ ...formData, revisions: e.target.value })}
                      placeholder="e.g. 2 Revisions Included"
                      className="w-full p-3 rounded-xl border border-slate-200 font-semibold text-slate-800 focus:outline-none focus:border-purple-500 text-[13.5px]"
                    />
                  </div>
                </div>
              </div>

              {/* Row 3: Description & Deliverables */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1.5 uppercase text-[10px] tracking-wider">
                    Short Tagline / Summary
                  </label>
                  <input
                    type="text"
                    value={formData.summary}
                    onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
                    placeholder="One-line overview shown on service cards..."
                    className="w-full p-3 rounded-xl border border-slate-200 font-medium text-slate-800 focus:outline-none focus:border-purple-500 text-[13.5px]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1.5 uppercase text-[10px] tracking-wider">
                    Detailed Description &amp; What's Included
                  </label>
                  <textarea
                    rows={3}
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Describe deliverables, post sizes, ad setup details, or campaign scope..."
                    className="w-full p-3 rounded-xl border border-slate-200 font-medium text-slate-800 focus:outline-none focus:border-purple-500 text-[13.5px]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1.5 uppercase text-[10px] tracking-wider">
                    Deliverable File Formats / Scope
                  </label>
                  <input
                    type="text"
                    value={formData.deliverables}
                    onChange={(e) => setFormData({ ...formData, deliverables: e.target.value })}
                    placeholder="e.g. High-Res PNG, PDF, MP4 Reel + Source Files"
                    className="w-full p-3 rounded-xl border border-slate-200 font-medium text-slate-800 focus:outline-none focus:border-purple-500 text-[13.5px]"
                  />
                </div>
              </div>

              {/* Row 4: Showcase Images Upload */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-4">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-purple-700 flex items-center gap-1.5">
                    <ImageIcon className="w-4 h-4" /> Service Showcase Images ({formData.images?.length || 0})
                  </h4>
                  <button
                    type="button"
                    onClick={() => setMediaPickerOpen(true)}
                    className="px-3.5 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs border border-blue-200 flex items-center gap-1.5 cursor-pointer transition"
                  >
                    <Cloud className="w-3.5 h-3.5" /> Select from Cloudinary
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {(formData.images || []).map((imgUrl, i) => (
                    <div key={i} className="relative aspect-square rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 group">
                      <img src={imgUrl} alt={`Sample ${i + 1}`} className="w-full h-full object-cover" />
                      {i === 0 ? (
                        <span className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-md bg-purple-600 text-white font-bold text-[9px] uppercase">
                          Cover
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            const reordered = [imgUrl, ...formData.images.filter((_, idx) => idx !== i)];
                            setFormData((prev) => ({ ...prev, images: reordered, image: reordered[0] }));
                          }}
                          className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-md bg-slate-900/80 text-white font-bold text-[9px] border-none cursor-pointer opacity-0 group-hover:opacity-100 transition"
                        >
                          Set Cover
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          const remaining = formData.images.filter((_, idx) => idx !== i);
                          setFormData((prev) => ({ ...prev, images: remaining, image: remaining[0] || '' }));
                        }}
                        className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-rose-600 text-white flex items-center justify-center border-none cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}

                  <label className="aspect-square rounded-2xl border-2 border-dashed border-purple-200 hover:border-purple-500 bg-purple-50/30 hover:bg-purple-50 flex flex-col items-center justify-center text-purple-600 cursor-pointer transition p-3 text-center">
                    {uploadingImage ? (
                      <div className="w-full px-2 space-y-1.5">
                        <div className="w-6 h-6 border-2 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto" />
                        <span className="text-xs font-bold font-mono block">{uploadProgress}%</span>
                      </div>
                    ) : (
                      <>
                        <Upload className="w-6 h-6 mb-1" />
                        <span className="text-xs font-bold text-slate-800">Upload Images</span>
                        <span className="text-[10px] text-slate-500 font-semibold">Multiple OK</span>
                      </>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      disabled={uploadingImage}
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>

                  <button
                    type="button"
                    onClick={() => setMediaPickerOpen(true)}
                    className="aspect-square rounded-2xl border-2 border-dashed border-blue-200 hover:border-blue-500 bg-blue-50/30 hover:bg-blue-50 flex flex-col items-center justify-center text-blue-600 cursor-pointer transition p-3 text-center"
                  >
                    <Cloud className="w-6 h-6 mb-1" />
                    <span className="text-xs font-bold text-slate-800">Cloudinary Media</span>
                    <span className="text-[10px] text-slate-500 font-semibold">Pick Existing</span>
                  </button>
                </div>

                <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-dashed border-slate-200">
                  <input
                    type="url"
                    value={newImgUrl}
                    onChange={(e) => setNewImgUrl(e.target.value)}
                    placeholder="Or paste image URL (https://...)..."
                    className="flex-1 p-2.5 rounded-xl border border-slate-200 text-xs font-medium bg-slate-50 focus:outline-none focus:border-purple-500"
                  />
                  <button
                    type="button"
                    onClick={handleAddImageUrl}
                    className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs border border-slate-200 cursor-pointer"
                  >
                    + Add URL
                  </button>
                </div>
              </div>

              {/* Status Toggles */}
              <div className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-4">
                <label className="flex items-center gap-2.5 cursor-pointer font-bold text-sm text-slate-800">
                  <input
                    type="checkbox"
                    checked={formData.active !== false}
                    onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                    className="w-4 h-4 accent-purple-600"
                  />
                  <span>Published &amp; Live on Storefront</span>
                </label>

                <label className="flex items-center gap-2.5 cursor-pointer font-bold text-sm text-slate-800">
                  <input
                    type="checkbox"
                    checked={Boolean(formData.featured)}
                    onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                    className="w-4 h-4 accent-purple-600"
                  />
                  <span>Mark as Popular / Featured</span>
                </label>
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-3.5 border-t border-slate-200 bg-white flex items-center justify-end gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm border-none cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving || uploadingImage}
                className="px-6 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-sm flex items-center gap-2 border-none cursor-pointer shadow-md disabled:opacity-50"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{saving ? 'Saving...' : 'Save Service'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Cloudinary Already-Uploaded Media Picker Modal */}
      <CloudinaryMediaPickerModal
        isOpen={mediaPickerOpen}
        onClose={() => setMediaPickerOpen(false)}
        initialType="image"
        multiple={true}
        uploadFolder="social_media_services"
        title="Select Showcase Images from Cloudinary"
        onSelect={(pickedAssets) => {
          const urls = (Array.isArray(pickedAssets) ? pickedAssets : [pickedAssets])
            .map((a) => a?.url || a?.secureUrl)
            .filter(Boolean);
          if (urls.length > 0) {
            setFormData((prev) => {
              const merged = Array.from(new Set([...(prev.images || []), ...urls]));
              return {
                ...prev,
                images: merged,
                image: merged[0] || prev.image || ''
              };
            });
          }
        }}
      />
    </div>
  );
};
