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
  Cloud,
  Grid,
  Layers,
  FolderPlus,
  X,
  ListChecks,
  MessageCircle,
  Package,
  Globe,
  RefreshCw
} from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import { uploadToCloudinary } from '../../../services/cloudinary';
import { CloudinaryMediaPickerModal } from '../cloudinary/CloudinaryMediaPickerModal';
import { DEFAULT_SOCIAL_CATEGORIES, DEFAULT_SOCIAL_SERVICE_OPTIONS } from '../../../services/firebase';

const createSlug = (str) =>
  (str || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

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
  pricePrefix: 'Starting at',
  priceUnitLabel: '',
  discount: 0,
  discountType: 'percent', // 'percent' | 'flat'
  deliveryTime: '24-48 Hours',
  revisions: '2 Revisions Included',
  deliverables: 'High-Res PNG/JPG/MP4 Digital Formats',
  socialCategory: '',
  socialSubcategory: '',
  summary: '',
  description: '',
  highlights: [],
  serviceTiers: [],
  serviceAddons: [],
  whatsAppCtaLabel: 'Connect on WhatsApp',
  images: [],
  image: '',
  featured: false,
  active: true
};

const PACKAGE_PRESETS = {
  video: {
    label: 'Video / Reel Editing',
    pricePrefix: 'Starting at',
    priceUnitLabel: 'for 10 sec video',
    serviceTiers: [
      { id: 'tier_10s', label: '10 Sec Basic Reel', price: 299, unitLabel: 'for 10 sec video', note: 'Cuts, music sync & basic captions' },
      { id: 'tier_30s', label: '30 Sec Motion Reel', price: 599, unitLabel: 'for 30 sec video', note: 'Dynamic transitions, SFX & color grade' },
      { id: 'tier_60s', label: '60 Sec Pro Edit', price: 999, unitLabel: 'for 60 sec video', note: 'Storytelling, motion graphics & hook' }
    ],
    serviceAddons: [
      { id: 'addon_vo', label: 'AI / Studio Voiceover', price: 200 },
      { id: 'addon_script', label: 'Script & Hook Writing', price: 150 },
      { id: 'addon_thumb', label: 'Custom Reel Cover / Thumbnail', price: 99 }
    ],
    highlights: [
      'Full HD 1080×1920 Vertical 9:16 Export',
      'Trending BGM & Beat-Synced Cuts',
      'Bold Dynamic Captions & Color Grading'
    ]
  },
  design: {
    label: 'Social Media Design',
    pricePrefix: 'Starting at',
    priceUnitLabel: 'per post',
    serviceTiers: [
      { id: 'tier_single', label: 'Single Static Post', price: 299, unitLabel: 'per post', note: '1080×1080 / 1080×1350 creative' },
      { id: 'tier_carousel', label: '5-Slide Carousel', price: 799, unitLabel: 'for 5 slides', note: 'Swipeable storytelling slides' },
      { id: 'tier_pack10', label: '10 Posts Brand Pack', price: 1999, unitLabel: 'for 10 posts', note: 'Unified brand templates & creatives' }
    ],
    serviceAddons: [
      { id: 'addon_src', label: 'Editable Source File (PSD / CDR)', price: 249 },
      { id: 'addon_fast', label: 'Express 6-Hour Delivery', price: 149 }
    ],
    highlights: [
      'Custom Brand Colors & Typography',
      'Instagram, Facebook & WhatsApp Ready Ratios',
      'High-Resolution PNG & Web-Optimized Formats'
    ]
  },
  marketing: {
    label: 'Monthly Social Media',
    pricePrefix: 'Starting at',
    priceUnitLabel: 'per month',
    serviceTiers: [
      { id: 'tier_starter', label: 'Starter Pack (8 Posts + 2 Reels)', price: 3999, unitLabel: 'per month', note: 'Account handling + festival posts' },
      { id: 'tier_growth', label: 'Growth Pack (12 Posts + 4 Reels)', price: 6999, unitLabel: 'per month', note: 'Captions, hashtags & stories included' },
      { id: 'tier_pro', label: 'Pro Growth (Daily Posts + Ads)', price: 11999, unitLabel: 'per month', note: 'Dedicated manager + ad setup' }
    ],
    serviceAddons: [
      { id: 'addon_meta', label: 'Meta Paid Ad Setup', price: 1000 },
      { id: 'addon_shoot', label: 'Promo Video Motion Teaser', price: 799 }
    ],
    highlights: [
      'Monthly Content Calendar & Strategy',
      'Branded Festival & Offer Creatives',
      'Caption Copywriting & Hashtag Research'
    ]
  },
  ads_web: {
    label: 'Meta Ads / Google / Web',
    pricePrefix: 'Starting at',
    priceUnitLabel: 'per setup',
    serviceTiers: [
      { id: 'tier_setup', label: 'Single Campaign / Basic Setup', price: 999, unitLabel: 'one-time setup', note: 'Audience targeting & launch setup' },
      { id: 'tier_monthly', label: 'Monthly Lead Gen Management', price: 2999, unitLabel: 'per month', note: 'Weekly optimization & creative tweaks' }
    ],
    serviceAddons: [
      { id: 'addon_pixel', label: 'Pixel & Conversion Tracking Setup', price: 499 },
      { id: 'addon_creatives', label: '2 Ad Creative Posters Included', price: 499 }
    ],
    highlights: [
      'Local & Pan-India Audience Targeting Setup',
      'WhatsApp Lead Form & Call Objective Integration',
      'Transparent Ad Spend (Paid Directly to Meta/Google)'
    ]
  }
};

const UNIT_LABEL_SUGGESTIONS = [
  'for 10 sec video',
  'per reel',
  'per post',
  'per month',
  'per campaign',
  'one-time setup',
  'starting package'
];

const QUICK_TEMPLATES = [
  {
    title: 'Instagram Post Design',
    platform: 'Instagram',
    platforms: ['Instagram'],
    designType: 'Post Design',
    price: 299,
    pricePrefix: 'Starting at',
    priceUnitLabel: 'per post',
    discount: 0,
    discountType: 'percent',
    deliveryTime: '24-48 Hours',
    revisions: '2 Revisions Included',
    summary: 'Engaging & branded post design tailored for Instagram & Facebook.',
    description: 'Custom branded social media post creative designed in high-res square or portrait format with brand colors, typography, and call-to-action.',
    highlights: PACKAGE_PRESETS.design.highlights,
    serviceTiers: PACKAGE_PRESETS.design.serviceTiers,
    serviceAddons: PACKAGE_PRESETS.design.serviceAddons,
    categoryKey: 'designing-social-media-design'
  },
  {
    title: 'Carousel Design - 5 Slides',
    platform: 'Instagram',
    platforms: ['Instagram', 'LinkedIn'],
    designType: 'Carousel',
    price: 799,
    pricePrefix: 'Starting at',
    priceUnitLabel: 'for 5 slides',
    discount: 0,
    discountType: 'percent',
    deliveryTime: '48 Hours',
    revisions: '3 Revisions Included',
    summary: 'Tell a complete story in a multi-slide swipeable carousel (5 slides).',
    description: 'High-converting 5-slide seamless carousel creative for product launches, educational tips, or brand storytelling.',
    highlights: PACKAGE_PRESETS.design.highlights,
    serviceTiers: PACKAGE_PRESETS.design.serviceTiers,
    serviceAddons: PACKAGE_PRESETS.design.serviceAddons,
    categoryKey: 'designing-social-media-design'
  },
  {
    title: 'Monthly Social Media Marketing',
    platform: 'All Platforms',
    platforms: ['Instagram', 'Facebook', 'LinkedIn'],
    designType: 'Ad Campaign',
    price: 3999,
    pricePrefix: 'Starting at',
    priceUnitLabel: 'per month',
    discount: 0,
    discountType: 'percent',
    deliveryTime: 'Monthly Plan',
    revisions: 'Unlimited Minor Edits',
    summary: 'Complete monthly social media posts, reels, captions & page growth.',
    description: 'Includes custom branded posts, engaging reels, hashtag strategy, festive creatives, and account scheduling across Instagram & Facebook.',
    highlights: PACKAGE_PRESETS.marketing.highlights,
    serviceTiers: PACKAGE_PRESETS.marketing.serviceTiers,
    serviceAddons: PACKAGE_PRESETS.marketing.serviceAddons,
    categoryKey: 'digital-social-media-marketing'
  },
  {
    title: 'Video & Reel Editing',
    platform: 'Instagram',
    platforms: ['Instagram', 'YouTube'],
    designType: 'Reel / Video',
    price: 299,
    pricePrefix: 'Starting at',
    priceUnitLabel: 'for 10 sec video',
    discount: 0,
    discountType: 'percent',
    deliveryTime: '24-48 Hours',
    revisions: '2 Revisions Included',
    summary: 'Dynamic short-form video editing with captions, transitions & trending audio.',
    description: 'Professional vertical 9:16 video editing with kinetic captions, color grading, sound effects, and hook optimization.',
    highlights: PACKAGE_PRESETS.video.highlights,
    serviceTiers: PACKAGE_PRESETS.video.serviceTiers,
    serviceAddons: PACKAGE_PRESETS.video.serviceAddons,
    categoryKey: 'video-reel-editing'
  },
  {
    title: 'Meta Ads Campaign Setup',
    platform: 'Facebook',
    platforms: ['Facebook', 'Instagram', 'WhatsApp'],
    designType: 'Ad Campaign',
    price: 999,
    pricePrefix: 'Starting at',
    priceUnitLabel: 'per campaign',
    discount: 0,
    discountType: 'percent',
    deliveryTime: '24 Hours Setup',
    revisions: 'Weekly Optimization',
    summary: 'Targeted Instagram & Facebook lead generation campaigns built for real enquiries.',
    description: 'Complete ad manager setup, local/city audience targeting, WhatsApp direct lead integration, and creative guidance.',
    highlights: PACKAGE_PRESETS.ads_web.highlights,
    serviceTiers: PACKAGE_PRESETS.ads_web.serviceTiers,
    serviceAddons: PACKAGE_PRESETS.ads_web.serviceAddons,
    categoryKey: 'digital-meta-ads'
  }
];

export const SocialMediaServicesManager = () => {
  const {
    socialMediaServices = [],
    saveSocialMediaService,
    removeSocialMediaService,
    socialMediaCategories = [],
    updateSocialMediaCategories,
    socialServiceOptions = DEFAULT_SOCIAL_SERVICE_OPTIONS,
    updateSocialServiceOptions,
    megamenuCategories = []
  } = useAdmin();

  const [activeSectionTab, setActiveSectionTab] = useState('services'); // 'services' | 'categories'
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

  // Quick Add Social Category / Subcategory / Type inside Modal
  const [showInlineCat, setShowInlineCat] = useState(false);
  const [inlineCatName, setInlineCatName] = useState('');
  const [showInlineSub, setShowInlineSub] = useState(false);
  const [inlineSubName, setInlineSubName] = useState('');
  const [showInlineType, setShowInlineType] = useState(false);
  const [inlineTypeName, setInlineTypeName] = useState('');

  // Dynamic Dropdown Options (100% Admin Configurable)
  const serviceTypesList = (socialServiceOptions?.serviceTypes && socialServiceOptions.serviceTypes.length > 0)
    ? socialServiceOptions.serviceTypes
    : DESIGN_TYPES;
  const platformsList = (socialServiceOptions?.platforms && socialServiceOptions.platforms.length > 0)
    ? socialServiceOptions.platforms
    : PLATFORMS;

  // Dynamic Header Menu Placements synced from live Admin Megamenu + fallback defaults
  const placementOptions = React.useMemo(() => {
    const map = new Map();
    SERVICE_CATEGORIES.forEach((sc) => map.set(sc.key, sc));
    (megamenuCategories || []).forEach((menu) => {
      const mId = menu.id || createSlug(menu.title);
      if (menu.navSlot === 'highlight' || (menu.title || '').toLowerCase().includes('social') || (menu.title || '').toLowerCase().includes('digital')) {
        const key = `header-${mId}`;
        if (!map.has(key)) {
          map.set(key, {
            key,
            label: `${menu.title} (Highlighted Header Menu)`,
            menuId: mId,
            menuTitle: menu.title,
            submenuId: mId,
            submenuTitle: menu.title
          });
        }
      }
      (menu.items || []).forEach((sub) => {
        const sId = sub.id || createSlug(sub.name);
        const key = `${mId}-${sId}`;
        if (!map.has(key)) {
          map.set(key, {
            key,
            label: `${menu.title} → ${sub.name}`,
            menuId: mId,
            menuTitle: menu.title,
            submenuId: sId,
            submenuTitle: sub.name
          });
        }
      });
    });
    return Array.from(map.values());
  }, [megamenuCategories]);

  // Tab 2: Social Categories, Subcategories & Dropdown Options Master State
  const [catSearch, setCatSearch] = useState('');
  const [showAddCatModal, setShowAddCatModal] = useState(false);
  const [newSocialCatTitle, setNewSocialCatTitle] = useState('');
  const [editingCatId, setEditingCatId] = useState(null);
  const [editingCatTitle, setEditingCatTitle] = useState('');
  const [editingSubRef, setEditingSubRef] = useState(null); // { catId, idx }
  const [editingSubName, setEditingSubName] = useState('');
  const [newServiceTypeInput, setNewServiceTypeInput] = useState('');
  const [newPlatformInput, setNewPlatformInput] = useState('');
  const [showAddSubModal, setShowAddSubModal] = useState(false);
  const [targetParentCatId, setTargetParentCatId] = useState('');
  const [modalSubName, setModalSubName] = useState('');
  const [activeCardSubInput, setActiveCardSubInput] = useState(null);
  const [cardSubName, setCardSubName] = useState('');
  const [catToast, setCatToast] = useState('');
  const [newHighlightText, setNewHighlightText] = useState('');
  const [slugCustomEdited, setSlugCustomEdited] = useState(false);

  const effectiveSocialCategories = socialMediaCategories && socialMediaCategories.length > 0
    ? socialMediaCategories
    : DEFAULT_SOCIAL_CATEGORIES;

  const triggerCatToast = (msg) => {
    setCatToast(msg);
    setTimeout(() => setCatToast(''), 3000);
  };

  // Resolve subcategories belonging ONLY to selected formData.socialCategory
  const selectedModalCatObj = effectiveSocialCategories.find(
    (c) => createSlug(c.title) === createSlug(formData.socialCategory) || createSlug(c.id) === createSlug(formData.socialCategory)
  );
  const modalSubcategories = (selectedModalCatObj?.items || []).map((s) => s.name).filter(Boolean);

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
    const firstCat = effectiveSocialCategories[0];
    setFormData({
      ...EMPTY_FORM,
      socialCategory: firstCat?.title || 'Social Media Design',
      socialSubcategory: firstCat?.items?.[0]?.name || ''
    });
    setSlugCustomEdited(false);
    setShowInlineCat(false);
    setShowInlineSub(false);
    setShowInlineType(false);
    setIsModalOpen(true);
  };

  const openEditModal = (srv) => {
    const matchedCat = placementOptions.find(
      (c) => c.key === srv.categoryKey || (c.menuId === srv.navigationMenuId && c.submenuId === srv.navigationSubmenuId) || c.submenuId === srv.navigationSubmenuId
    ) || placementOptions[0];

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
      socialCategory: srv.socialCategory || srv.category || effectiveSocialCategories[0]?.title || '',
      socialSubcategory: srv.socialSubcategory || srv.subcategory || '',
      platforms: Array.isArray(srv.platforms) && srv.platforms.length > 0
        ? srv.platforms
        : (srv.platform ? [srv.platform] : ['Instagram']),
      pricePrefix: srv.pricePrefix || 'Starting at',
      priceUnitLabel: srv.priceUnitLabel || '',
      highlights: Array.isArray(srv.highlights) ? srv.highlights : [],
      serviceTiers: Array.isArray(srv.serviceTiers) ? srv.serviceTiers : [],
      serviceAddons: Array.isArray(srv.serviceAddons) ? srv.serviceAddons : [],
      whatsAppCtaLabel: srv.whatsAppCtaLabel || 'Connect on WhatsApp',
      images: imgs,
      image: imgs[0] || srv.image || ''
    });
    setSlugCustomEdited(Boolean(srv.slug));
    setShowInlineCat(false);
    setShowInlineSub(false);
    setShowInlineType(false);
    setIsModalOpen(true);
  };

  const handleCategoryChange = (selectedKey) => {
    const found = placementOptions.find((c) => c.key === selectedKey || c.submenuId === selectedKey) || placementOptions[0];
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
    const matchedCat = placementOptions.find((c) => c.key === tpl.categoryKey || c.submenuId === tpl.categoryKey) || placementOptions[0];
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
      const chosenSocialCat = (formData.socialCategory || '').trim() || formData.navigationMenuTitle || 'Social Media Marketing';
      const chosenSocialSub = (formData.socialSubcategory || '').trim() || formData.navigationSubmenuTitle || formData.designType || '';
      const cleanTiers = (formData.serviceTiers || [])
        .filter((t) => t && (t.label || '').trim())
        .map((t, idx) => ({
          id: t.id || `tier_${Date.now()}_${idx}`,
          label: (t.label || '').trim(),
          price: Math.max(0, Number(t.price) || 0),
          unitLabel: (t.unitLabel || '').trim(),
          note: (t.note || '').trim()
        }));
      const cleanAddons = (formData.serviceAddons || [])
        .filter((a) => a && (a.label || '').trim())
        .map((a, idx) => ({
          id: a.id || `addon_${Date.now()}_${idx}`,
          label: (a.label || '').trim(),
          price: Math.max(0, Number(a.price) || 0)
        }));
      const cleanHighlights = (formData.highlights || [])
        .map((h) => String(h || '').trim())
        .filter(Boolean);

      const payload = {
        ...formData,
        title: formData.title.trim(),
        name: formData.title.trim(),
        slug: formData.slug || formData.title.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
        socialCategory: chosenSocialCat,
        socialSubcategory: chosenSocialSub,
        category: chosenSocialCat,
        subcategory: chosenSocialSub,
        pricePrefix: (formData.pricePrefix || 'Starting at').trim(),
        priceUnitLabel: (formData.priceUnitLabel || '').trim(),
        serviceTiers: cleanTiers,
        serviceAddons: cleanAddons,
        highlights: cleanHighlights,
        whatsAppCtaLabel: (formData.whatsAppCtaLabel || 'Connect on WhatsApp').trim(),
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
            Manage Social Media services AND custom Categories / Subcategories synced directly to the website&rsquo;s Social Media Marketing view!
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setActiveSectionTab('categories')}
            className="px-4 py-2.5 rounded-2xl bg-white/15 hover:bg-white/25 text-white font-bold text-[13px] flex items-center gap-2 border border-white/25 transition cursor-pointer"
          >
            <Grid className="w-4 h-4" /> Categories &amp; Dropdowns ({effectiveSocialCategories.length})
          </button>

          <button
            type="button"
            onClick={openCreateModal}
            className="px-5 py-3 rounded-2xl bg-white hover:bg-purple-50 text-[#4f46e5] font-bold text-[14px] flex items-center gap-2 shadow-lg transition cursor-pointer border-none active:scale-95"
          >
            <Plus className="w-4 h-4" /> Add Social Media Service
          </button>
        </div>
      </div>

      {/* Section Switcher Tabs */}
      <div className="bg-white p-1.5 rounded-2xl border border-slate-200 shadow-xs inline-flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => setActiveSectionTab('services')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 border-none cursor-pointer transition ${
            activeSectionTab === 'services'
              ? 'bg-purple-600 text-white shadow-sm'
              : 'bg-transparent text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Share2 className="w-3.5 h-3.5" /> Services Catalog ({socialMediaServices.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveSectionTab('categories')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 border-none cursor-pointer transition ${
            activeSectionTab === 'categories'
              ? 'bg-purple-600 text-white shadow-sm'
              : 'bg-transparent text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Layers className="w-3.5 h-3.5" /> Categories &amp; Subcategories ({effectiveSocialCategories.length})
        </button>
      </div>

      {catToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-xl border border-purple-400/40 flex items-center gap-2.5 text-xs font-bold">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{catToast}</span>
        </div>
      )}

      {activeSectionTab === 'categories' ? (
        <div className="space-y-5">
          {/* Social Categories Toolbar */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 min-w-[200px] max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={catSearch}
                onChange={(e) => setCatSearch(e.target.value)}
                placeholder="Search social media categories or subcategories..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold focus:outline-none focus:border-purple-500"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={async () => {
                  const bySlug = new Map(effectiveSocialCategories.map((c) => [createSlug(c.title), c]));
                  const merged = [...effectiveSocialCategories];
                  DEFAULT_SOCIAL_CATEGORIES.forEach((def) => {
                    if (!bySlug.has(createSlug(def.title))) merged.push(def);
                  });
                  await updateSocialMediaCategories(merged);
                  triggerCatToast('Synced default Social Media categories cleanly.');
                }}
                className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs border border-slate-200 cursor-pointer"
              >
                Load Defaults
              </button>

              <button
                type="button"
                onClick={() => {
                  setTargetParentCatId(effectiveSocialCategories[0]?.id || '');
                  setModalSubName('');
                  setShowAddSubModal(true);
                }}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 border-none cursor-pointer shadow-xs"
              >
                <Layers className="w-3.5 h-3.5" /> + Add Subcategory
              </button>

              <button
                type="button"
                onClick={() => {
                  setNewSocialCatTitle('');
                  setShowAddCatModal(true);
                }}
                className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs flex items-center gap-1.5 border-none cursor-pointer shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" /> + Add Main Category
              </button>
            </div>
          </div>

          {/* Social Categories Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {effectiveSocialCategories
              .filter((c) => {
                const q = catSearch.toLowerCase().trim();
                if (!q) return true;
                return (
                  (c.title || '').toLowerCase().includes(q) ||
                  (c.items || []).some((s) => (s.name || '').toLowerCase().includes(q))
                );
              })
              .map((cat) => {
                const subs = cat.items || [];
                return (
                  <div key={cat.id || cat.title} className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden flex flex-col">
                    <div className="p-4 bg-purple-50/60 border-b border-purple-100 flex items-center justify-between gap-2">
                      {editingCatId === cat.id ? (
                        <div className="flex items-center gap-1.5 flex-1">
                          <input
                            type="text"
                            value={editingCatTitle}
                            onChange={(e) => setEditingCatTitle(e.target.value)}
                            className="flex-1 p-1.5 rounded-lg border border-purple-400 bg-white text-xs font-bold"
                          />
                          <button
                            type="button"
                            onClick={async () => {
                              const nextName = editingCatTitle.trim();
                              if (!nextName) return;
                              const next = effectiveSocialCategories.map((c) =>
                                c.id === cat.id ? { ...c, title: nextName } : c
                              );
                              await updateSocialMediaCategories(next);
                              setEditingCatId(null);
                              triggerCatToast(`Renamed category to "${nextName}".`);
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-purple-600 text-white text-[11px] font-bold border-none cursor-pointer"
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingCatId(null)}
                            className="px-2 py-1.5 rounded-lg bg-slate-200 text-slate-600 text-[11px] font-bold border-none cursor-pointer"
                          >
                            ✕
                          </button>
                        </div>
                      ) : (
                        <>
                          <div className="min-w-0">
                            <h3 className="font-bold text-sm text-slate-900 truncate m-0">{cat.title}</h3>
                            <span className="text-[11px] font-semibold text-purple-700">{subs.length} subcategories</span>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingCatId(cat.id);
                                setEditingCatTitle(cat.title);
                              }}
                              title="Rename Category"
                              className="p-1.5 text-slate-500 hover:text-purple-700 hover:bg-purple-100 rounded-lg border-none bg-transparent cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                if (window.confirm(`Delete Social Media Category "${cat.title}"?`)) {
                                  await updateSocialMediaCategories(effectiveSocialCategories.filter((c) => c.id !== cat.id));
                                  triggerCatToast(`Deleted "${cat.title}".`);
                                }
                              }}
                              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg border-none bg-transparent cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </>
                      )}
                    </div>

                    <div className="p-4 space-y-2 flex-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400">
                          Subcategories
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveCardSubInput(activeCardSubInput === cat.id ? null : cat.id);
                            setCardSubName('');
                          }}
                          className="text-xs font-bold text-purple-600 hover:underline bg-transparent border-none cursor-pointer flex items-center gap-1"
                        >
                          <Plus className="w-3.5 h-3.5" /> Quick Add
                        </button>
                      </div>

                      {activeCardSubInput === cat.id && (
                        <div className="flex items-center gap-1.5 p-2 rounded-xl bg-purple-50 border border-purple-200">
                          <input
                            type="text"
                            value={cardSubName}
                            onChange={(e) => setCardSubName(e.target.value)}
                            placeholder="Subcategory name..."
                            className="flex-1 p-1.5 rounded-lg border border-purple-200 bg-white text-xs font-bold focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={async () => {
                              const sName = cardSubName.trim();
                              if (!sName) return;
                              const next = effectiveSocialCategories.map((c) => {
                                if (c.id !== cat.id) return c;
                                if ((c.items || []).some((x) => createSlug(x.name) === createSlug(sName))) return c;
                                return {
                                  ...c,
                                  items: [
                                    ...(c.items || []),
                                    { id: `${c.id}_${createSlug(sName)}`, name: sName, search: sName, tag: 'Digital Service' }
                                  ]
                                };
                              });
                              await updateSocialMediaCategories(next);
                              setCardSubName('');
                              setActiveCardSubInput(null);
                              triggerCatToast(`Added "${sName}" to ${cat.title}.`);
                            }}
                            className="px-3 py-1.5 rounded-lg bg-purple-600 text-white font-bold text-xs border-none cursor-pointer"
                          >
                            Save
                          </button>
                        </div>
                      )}

                      <div className="space-y-1.5 max-h-56 overflow-y-auto custom-scrollbar">
                        {subs.length === 0 ? (
                          <div className="p-3 text-center text-xs text-slate-400 italic bg-slate-50 rounded-xl">
                            No subcategories yet.
                          </div>
                        ) : (
                          subs.map((sub, idx) => (
                            <div key={sub.id || idx} className="flex items-center justify-between gap-1.5 p-2 rounded-xl bg-slate-50 border border-slate-200/70">
                              {editingSubRef?.catId === cat.id && editingSubRef?.idx === idx ? (
                                <div className="flex items-center gap-1 flex-1">
                                  <input
                                    type="text"
                                    value={editingSubName}
                                    onChange={(e) => setEditingSubName(e.target.value)}
                                    className="flex-1 p-1 rounded-lg border border-purple-400 bg-white text-xs font-bold"
                                  />
                                  <button
                                    type="button"
                                    onClick={async () => {
                                      const nextSub = editingSubName.trim();
                                      if (!nextSub) return;
                                      const next = effectiveSocialCategories.map((c) => {
                                        if (c.id !== cat.id) return c;
                                        return {
                                          ...c,
                                          items: (c.items || []).map((item, sI) =>
                                            sI === idx ? { ...item, name: nextSub, search: nextSub } : item
                                          )
                                        };
                                      });
                                      await updateSocialMediaCategories(next);
                                      setEditingSubRef(null);
                                      triggerCatToast(`Renamed subcategory to "${nextSub}".`);
                                    }}
                                    className="px-2 py-1 rounded-lg bg-purple-600 text-white text-[10px] font-bold border-none cursor-pointer"
                                  >
                                    Save
                                  </button>
                                </div>
                              ) : (
                                <>
                                  <span className="text-xs font-bold text-slate-800 truncate">{sub.name}</span>
                                  <div className="flex items-center gap-0.5 shrink-0">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setEditingSubRef({ catId: cat.id, idx });
                                        setEditingSubName(sub.name);
                                      }}
                                      title="Rename Subcategory"
                                      className="p-1 text-slate-400 hover:text-purple-700 border-none bg-transparent cursor-pointer"
                                    >
                                      <Edit3 className="w-3 h-3" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={async () => {
                                        const next = effectiveSocialCategories.map((c) =>
                                          c.id === cat.id ? { ...c, items: (c.items || []).filter((_, i) => i !== idx) } : c
                                        );
                                        await updateSocialMediaCategories(next);
                                        triggerCatToast(`Removed "${sub.name}".`);
                                      }}
                                      className="p-1 text-slate-400 hover:text-rose-600 border-none bg-transparent cursor-pointer"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </>
                              )}
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>

          {/* Configurable Design Types & Target Platforms Card */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Design / Service Types Manager */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                <div>
                  <h4 className="font-bold text-sm text-slate-900 m-0">Design / Service Types Dropdown</h4>
                  <p className="text-[11px] text-slate-500 m-0">Controls options inside Edit Service → Design / Service Type</p>
                </div>
                <span className="text-xs font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full">
                  {serviceTypesList.length}
                </span>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newServiceTypeInput}
                  onChange={(e) => setNewServiceTypeInput(e.target.value)}
                  placeholder="e.g. YouTube Editing / Motion Poster..."
                  className="flex-1 p-2.5 rounded-xl border border-slate-200 text-xs font-bold bg-slate-50 focus:outline-none focus:border-purple-500"
                />
                <button
                  type="button"
                  onClick={async () => {
                    const val = newServiceTypeInput.trim();
                    if (!val || serviceTypesList.includes(val)) return;
                    await updateSocialServiceOptions({
                      serviceTypes: [...serviceTypesList, val],
                      platforms: platformsList
                    });
                    setNewServiceTypeInput('');
                    triggerCatToast(`Added Service Type "${val}".`);
                  }}
                  className="px-4 py-2 rounded-xl bg-purple-600 text-white text-xs font-bold border-none cursor-pointer"
                >
                  + Add
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {serviceTypesList.map((t) => (
                  <span key={t} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700">
                    <span>{t}</span>
                    <button
                      type="button"
                      onClick={async () => {
                        const next = serviceTypesList.filter((x) => x !== t);
                        if (next.length === 0) return;
                        await updateSocialServiceOptions({ serviceTypes: next, platforms: platformsList });
                        triggerCatToast(`Removed Service Type "${t}".`);
                      }}
                      className="text-slate-400 hover:text-rose-600 bg-transparent border-none p-0 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Target Platforms Manager */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                <div>
                  <h4 className="font-bold text-sm text-slate-900 m-0">Target Platforms Options</h4>
                  <p className="text-[11px] text-slate-500 m-0">Controls platform tags selectable on every service</p>
                </div>
                <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full">
                  {platformsList.length}
                </span>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newPlatformInput}
                  onChange={(e) => setNewPlatformInput(e.target.value)}
                  placeholder="e.g. Pinterest / Moj / Shopify..."
                  className="flex-1 p-2.5 rounded-xl border border-slate-200 text-xs font-bold bg-slate-50 focus:outline-none focus:border-purple-500"
                />
                <button
                  type="button"
                  onClick={async () => {
                    const val = newPlatformInput.trim();
                    if (!val || platformsList.includes(val)) return;
                    await updateSocialServiceOptions({
                      serviceTypes: serviceTypesList,
                      platforms: [...platformsList, val]
                    });
                    setNewPlatformInput('');
                    triggerCatToast(`Added Platform "${val}".`);
                  }}
                  className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold border-none cursor-pointer"
                >
                  + Add
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {platformsList.map((p) => (
                  <span key={p} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700">
                    <span>{p}</span>
                    <button
                      type="button"
                      onClick={async () => {
                        const next = platformsList.filter((x) => x !== p);
                        if (next.length === 0) return;
                        await updateSocialServiceOptions({ serviceTypes: serviceTypesList, platforms: next });
                        triggerCatToast(`Removed Platform "${p}".`);
                      }}
                      className="text-slate-400 hover:text-rose-600 bg-transparent border-none p-0 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <>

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
          {['All', ...platformsList].map((plat) => (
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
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
                      <div className="flex items-baseline gap-1.5 flex-wrap">
                        <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400">
                          {srv.pricePrefix || 'Starting at'}
                        </span>
                        <span className="text-lg font-bold text-[#025afc]">₹{finalP.toLocaleString()}</span>
                        {hasDiscount && (
                          <span className="text-xs font-semibold text-slate-400 line-through">
                            ₹{origPrice.toLocaleString()}
                          </span>
                        )}
                        {srv.priceUnitLabel && (
                          <span className="text-[11px] font-semibold text-slate-500">
                            {srv.priceUnitLabel}
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1 shrink-0">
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
        </>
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
                <div className="flex flex-wrap items-center justify-between gap-2 bg-purple-50/70 border border-purple-100 rounded-xl px-3.5 py-2 text-[11.5px]">
                  <span className="font-semibold text-purple-900">
                    Dropdown values below come directly from your <strong>Categories &amp; Dropdowns</strong> settings (Subcategories filter automatically by selected Category).
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setIsModalOpen(false);
                      setActiveSectionTab('categories');
                    }}
                    className="px-2.5 py-1 rounded-lg bg-purple-600 text-white font-bold text-[10.5px] border-none cursor-pointer shrink-0"
                  >
                    Manage All Dropdowns →
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block font-bold text-slate-700 mb-1.5 uppercase text-[10px] tracking-wider">
                      Service Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.title}
                      onChange={(e) => {
                        const newTitle = e.target.value;
                        setFormData((prev) => ({
                          ...prev,
                          title: newTitle,
                          slug: slugCustomEdited ? prev.slug : createSlug(newTitle)
                        }));
                      }}
                      placeholder="e.g. Instagram Post Design / Monthly Social Media Marketing"
                      className="w-full p-3 rounded-xl border border-slate-200 font-bold text-slate-900 focus:outline-none focus:border-purple-500 text-[14px]"
                    />
                  </div>

                  {/* Editable SEO Slug */}
                  <div className="md:col-span-2">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <label className="flex items-center gap-1.5 font-bold text-slate-700 uppercase text-[10px] tracking-wider">
                        <Globe className="w-3 h-3 text-purple-600" /> SEO Service URL Slug
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setSlugCustomEdited(false);
                          setFormData((prev) => ({ ...prev, slug: createSlug(prev.title) }));
                        }}
                        className="text-[11px] font-bold text-purple-600 hover:underline bg-transparent border-none p-0 cursor-pointer flex items-center gap-1"
                      >
                        <RefreshCw className="w-3 h-3" /> Auto from Title
                      </button>
                    </div>
                    <div className="flex items-center border border-slate-200 rounded-xl bg-slate-50 overflow-hidden focus-within:border-purple-500">
                      <span className="px-3 py-2.5 text-[11.5px] font-bold text-slate-400 border-r border-slate-200 select-none whitespace-nowrap">
                        /product/
                      </span>
                      <input
                        type="text"
                        value={formData.slug || ''}
                        onChange={(e) => {
                          setSlugCustomEdited(true);
                          const cleaned = e.target.value
                            .toLowerCase()
                            .replace(/[^a-z0-9-]+/g, '-')
                            .replace(/^-+/, '');
                          setFormData((prev) => ({ ...prev, slug: cleaned }));
                        }}
                        onBlur={() =>
                          setFormData((prev) => ({
                            ...prev,
                            slug: createSlug(prev.slug || prev.title)
                          }))
                        }
                        placeholder="auto-generated-service-slug"
                        className="w-full px-3 py-2.5 bg-white text-[13px] font-mono font-bold text-slate-900 focus:outline-none border-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1.5 uppercase text-[10px] tracking-wider">
                      Header Menu Placement * (Synced with Nav Menus)
                    </label>
                    <select
                      value={formData.categoryKey}
                      onChange={(e) => handleCategoryChange(e.target.value)}
                      className="w-full p-3 rounded-xl border border-slate-200 font-bold text-slate-800 bg-white focus:outline-none focus:border-purple-500 text-[13.5px]"
                    >
                      {placementOptions.map((c) => (
                        <option key={c.key} value={c.key}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block font-bold text-slate-700 uppercase text-[10px] tracking-wider">
                        Design / Service Type
                      </label>
                      <button
                        type="button"
                        onClick={() => setShowInlineType(!showInlineType)}
                        className="text-[10px] font-bold text-purple-600 hover:text-purple-800 bg-purple-50 px-2 py-0.5 rounded-lg border-none cursor-pointer"
                      >
                        + Quick Add Type
                      </button>
                    </div>
                    {showInlineType ? (
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={inlineTypeName}
                          onChange={(e) => setInlineTypeName(e.target.value)}
                          placeholder="e.g. YouTube Shorts Edit"
                          className="flex-1 p-2.5 rounded-xl border border-purple-400 text-xs font-bold bg-purple-50/40"
                        />
                        <button
                          type="button"
                          onClick={async () => {
                            const val = inlineTypeName.trim();
                            if (!val) return;
                            if (!serviceTypesList.includes(val)) {
                              await updateSocialServiceOptions({
                                serviceTypes: [...serviceTypesList, val],
                                platforms: platformsList
                              });
                            }
                            setFormData({ ...formData, designType: val });
                            setInlineTypeName('');
                            setShowInlineType(false);
                          }}
                          className="px-3 py-2.5 rounded-xl bg-purple-600 text-white text-xs font-bold border-none cursor-pointer"
                        >
                          Save
                        </button>
                      </div>
                    ) : (
                      <select
                        value={formData.designType}
                        onChange={(e) => setFormData({ ...formData, designType: e.target.value })}
                        className="w-full p-3 rounded-xl border border-slate-200 font-bold text-slate-800 bg-white focus:outline-none focus:border-purple-500 text-[13.5px]"
                      >
                        {serviceTypesList.map((dt) => (
                          <option key={dt} value={dt}>{dt}</option>
                        ))}
                      </select>
                    )}
                  </div>

                  {/* Dependent Social Media Category Selector */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block font-bold text-slate-700 uppercase text-[10px] tracking-wider">
                        Social Category *
                      </label>
                      <button
                        type="button"
                        onClick={() => setShowInlineCat(!showInlineCat)}
                        className="text-[10px] font-bold text-purple-600 hover:text-purple-800 bg-purple-50 px-2 py-0.5 rounded-lg border-none cursor-pointer"
                      >
                        + Quick Add Category
                      </button>
                    </div>

                    {showInlineCat ? (
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={inlineCatName}
                          onChange={(e) => setInlineCatName(e.target.value)}
                          placeholder="e.g. Meta Ads Campaigns"
                          className="flex-1 p-2.5 rounded-xl border border-purple-400 text-xs font-bold bg-purple-50/40"
                        />
                        <button
                          type="button"
                          onClick={async () => {
                            const cTitle = inlineCatName.trim();
                            if (!cTitle) return;
                            const exists = effectiveSocialCategories.some((c) => createSlug(c.title) === createSlug(cTitle));
                            if (!exists) {
                              await updateSocialMediaCategories([
                                ...effectiveSocialCategories,
                                { id: `sm_cat_${createSlug(cTitle)}`, title: cTitle, items: [] }
                              ]);
                            }
                            setFormData({ ...formData, socialCategory: cTitle, socialSubcategory: '' });
                            setInlineCatName('');
                            setShowInlineCat(false);
                          }}
                          className="px-3 py-2.5 rounded-xl bg-purple-600 text-white text-xs font-bold border-none cursor-pointer"
                        >
                          Save
                        </button>
                      </div>
                    ) : (
                      <select
                        value={formData.socialCategory || ''}
                        onChange={(e) => setFormData({ ...formData, socialCategory: e.target.value, socialSubcategory: '' })}
                        className="w-full p-3 rounded-xl border border-slate-200 font-bold text-slate-800 bg-white focus:outline-none focus:border-purple-500 text-[13.5px]"
                      >
                        <option value="">-- Select Social Category --</option>
                        {effectiveSocialCategories.map((c) => (
                          <option key={c.id || c.title} value={c.title}>{c.title}</option>
                        ))}
                      </select>
                    )}
                  </div>

                  {/* Dependent Social Media Subcategory Selector */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block font-bold text-slate-700 uppercase text-[10px] tracking-wider">
                        Subcategory ({formData.socialCategory || 'Pick Category'})
                      </label>
                      <button
                        type="button"
                        onClick={() => setShowInlineSub(!showInlineSub)}
                        className="text-[10px] font-bold text-purple-600 hover:text-purple-800 bg-purple-50 px-2 py-0.5 rounded-lg border-none cursor-pointer"
                      >
                        + Quick Add Subcategory
                      </button>
                    </div>

                    {showInlineSub ? (
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={inlineSubName}
                          onChange={(e) => setInlineSubName(e.target.value)}
                          placeholder={`Add inside ${formData.socialCategory || 'category'}...`}
                          className="flex-1 p-2.5 rounded-xl border border-purple-400 text-xs font-bold bg-purple-50/40"
                        />
                        <button
                          type="button"
                          onClick={async () => {
                            const sName = inlineSubName.trim();
                            if (!sName || !formData.socialCategory) return;
                            const nextCats = effectiveSocialCategories.map((c) => {
                              if (createSlug(c.title) !== createSlug(formData.socialCategory)) return c;
                              if ((c.items || []).some((x) => createSlug(x.name) === createSlug(sName))) return c;
                              return {
                                ...c,
                                items: [
                                  ...(c.items || []),
                                  { id: `${c.id}_${createSlug(sName)}`, name: sName, search: sName, tag: 'Digital Service' }
                                ]
                              };
                            });
                            await updateSocialMediaCategories(nextCats);
                            setFormData({ ...formData, socialSubcategory: sName });
                            setInlineSubName('');
                            setShowInlineSub(false);
                          }}
                          className="px-3 py-2.5 rounded-xl bg-purple-600 text-white text-xs font-bold border-none cursor-pointer"
                        >
                          Save
                        </button>
                      </div>
                    ) : (
                      <select
                        value={formData.socialSubcategory || ''}
                        onChange={(e) => setFormData({ ...formData, socialSubcategory: e.target.value })}
                        className="w-full p-3 rounded-xl border border-slate-200 font-bold text-slate-800 bg-white focus:outline-none focus:border-purple-500 text-[13.5px]"
                      >
                        <option value="">
                          {modalSubcategories.length > 0
                            ? `-- Select Subcategory (${modalSubcategories.length}) --`
                            : '-- No Subcategory Yet --'}
                        </option>
                        {modalSubcategories.map((subName, idx) => (
                          <option key={`${subName}-${idx}`} value={subName}>{subName}</option>
                        ))}
                      </select>
                    )}
                  </div>
                </div>

                {/* Platforms Pills */}
                <div>
                  <label className="block font-bold text-slate-700 mb-1.5 uppercase text-[10px] tracking-wider">
                    Target Social Platform(s)
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {platformsList.map((plat) => {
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
                      Final Website Price Display
                    </span>
                    <div className="flex items-baseline gap-1.5 flex-wrap mt-0.5">
                      <span className="text-[10px] font-bold uppercase text-emerald-600">
                        {formData.pricePrefix || 'Starting at'}
                      </span>
                      <span className="text-xl font-bold text-emerald-700">₹{liveFinalPrice.toLocaleString()}</span>
                      {formData.priceUnitLabel && (
                        <span className="text-[11px] font-bold text-emerald-700">{formData.priceUnitLabel}</span>
                      )}
                      {Number(formData.discount) > 0 && (
                        <span className="text-xs font-semibold text-slate-400 line-through">
                          ₹{Number(formData.price || 0).toLocaleString()}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Custom Starting Prefix & Scope Unit Label */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1 border-t border-slate-100">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1.5 uppercase text-[10px] tracking-wider">
                      Price Prefix Label
                    </label>
                    <input
                      type="text"
                      value={formData.pricePrefix ?? 'Starting at'}
                      onChange={(e) => setFormData({ ...formData, pricePrefix: e.target.value })}
                      placeholder="e.g. Starting at"
                      className="w-full p-2.5 rounded-xl border border-slate-200 font-bold text-slate-800 focus:outline-none focus:border-purple-500 text-[13px]"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1.5 uppercase text-[10px] tracking-wider">
                      Pricing Scope / Duration Note (Shown next to ₹Price)
                    </label>
                    <input
                      type="text"
                      value={formData.priceUnitLabel || ''}
                      onChange={(e) => setFormData({ ...formData, priceUnitLabel: e.target.value })}
                      placeholder="e.g. for 10 sec video / per post / per month"
                      className="w-full p-2.5 rounded-xl border border-slate-200 font-bold text-slate-800 focus:outline-none focus:border-purple-500 text-[13px]"
                    />
                    <div className="flex flex-wrap gap-1.5 mt-1.5">
                      {UNIT_LABEL_SUGGESTIONS.map((u) => (
                        <button
                          key={u}
                          type="button"
                          onClick={() => setFormData({ ...formData, priceUnitLabel: u })}
                          className={`px-2 py-0.5 rounded-md text-[10px] font-bold border cursor-pointer transition ${
                            formData.priceUnitLabel === u
                              ? 'bg-purple-600 text-white border-purple-600'
                              : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-purple-50'
                          }`}
                        >
                          {u}
                        </button>
                      ))}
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

              {/* Row 2B: Custom Service Packages / Duration Tiers & Optional Add-ons */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="font-bold text-xs uppercase tracking-wider text-purple-700 flex items-center gap-1.5">
                      <Package className="w-4 h-4" /> Custom Service Packages &amp; Extra Charges (Optional)
                    </h4>
                    <p className="text-[11px] text-slate-500 font-medium mt-0.5">
                      Add duration plans (e.g. 10s / 30s / 60s Reel) or extra add-ons so clients see clear pricing inside the popup.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {Object.entries(PACKAGE_PRESETS).map(([pKey, preset]) => (
                      <button
                        key={pKey}
                        type="button"
                        onClick={() =>
                          setFormData((prev) => ({
                            ...prev,
                            pricePrefix: preset.pricePrefix,
                            priceUnitLabel: preset.priceUnitLabel,
                            price: preset.serviceTiers[0]?.price || prev.price,
                            serviceTiers: preset.serviceTiers.map((t) => ({ ...t })),
                            serviceAddons: preset.serviceAddons.map((a) => ({ ...a })),
                            highlights: [...preset.highlights]
                          }))
                        }
                        className="px-2.5 py-1 rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-700 font-bold text-[10.5px] border border-purple-200 cursor-pointer transition"
                      >
                        ⚡ {preset.label} Preset
                      </button>
                    ))}
                  </div>
                </div>

                {/* Packages / Pricing Variations List */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-700">
                      Service Packages / Durations ({(formData.serviceTiers || []).length})
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setFormData((prev) => ({
                          ...prev,
                          serviceTiers: [
                            ...(prev.serviceTiers || []),
                            { id: `tier_${Date.now()}`, label: '', price: Number(prev.price || 299), unitLabel: prev.priceUnitLabel || '', note: '' }
                          ]
                        }))
                      }
                      className="px-3 py-1 rounded-lg bg-[#07152F] text-white font-bold text-[11px] border-none cursor-pointer flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Package Option
                    </button>
                  </div>

                  {(formData.serviceTiers || []).length === 0 ? (
                    <div className="p-3 rounded-xl bg-slate-50 border border-dashed border-slate-200 text-[11.5px] text-slate-500 font-medium text-center">
                      No custom packages added yet. Base price will be shown — or click <strong>+ Add Package Option</strong> / a preset above.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {(formData.serviceTiers || []).map((tier, idx) => (
                        <div key={tier.id || idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200 items-center">
                          <input
                            type="text"
                            value={tier.label || ''}
                            onChange={(e) => {
                              const next = [...(formData.serviceTiers || [])];
                              next[idx] = { ...next[idx], label: e.target.value };
                              setFormData({ ...formData, serviceTiers: next });
                            }}
                            placeholder="Package (e.g. 10 Sec Basic Reel)"
                            className="sm:col-span-4 p-2 rounded-lg border border-slate-200 text-xs font-bold bg-white"
                          />
                          <input
                            type="number"
                            min="0"
                            value={tier.price ?? 0}
                            onChange={(e) => {
                              const next = [...(formData.serviceTiers || [])];
                              next[idx] = { ...next[idx], price: Math.max(0, Number(e.target.value) || 0) };
                              setFormData({ ...formData, serviceTiers: next });
                            }}
                            placeholder="₹ Price"
                            className="sm:col-span-2 p-2 rounded-lg border border-slate-200 text-xs font-bold bg-white"
                          />
                          <input
                            type="text"
                            value={tier.unitLabel || ''}
                            onChange={(e) => {
                              const next = [...(formData.serviceTiers || [])];
                              next[idx] = { ...next[idx], unitLabel: e.target.value };
                              setFormData({ ...formData, serviceTiers: next });
                            }}
                            placeholder="Scope (e.g. for 10s video)"
                            className="sm:col-span-3 p-2 rounded-lg border border-slate-200 text-xs font-medium bg-white"
                          />
                          <input
                            type="text"
                            value={tier.note || ''}
                            onChange={(e) => {
                              const next = [...(formData.serviceTiers || [])];
                              next[idx] = { ...next[idx], note: e.target.value };
                              setFormData({ ...formData, serviceTiers: next });
                            }}
                            placeholder="Short note"
                            className="sm:col-span-2 p-2 rounded-lg border border-slate-200 text-xs font-medium bg-white"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setFormData((prev) => ({
                                ...prev,
                                serviceTiers: (prev.serviceTiers || []).filter((_, i) => i !== idx)
                              }))
                            }
                            className="sm:col-span-1 p-2 text-rose-500 hover:text-rose-700 border-none bg-transparent cursor-pointer flex justify-center"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Extra Optional Add-ons List */}
                <div className="space-y-2.5 pt-2 border-t border-slate-100">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-700">
                      Optional Add-ons / Extras ({(formData.serviceAddons || []).length})
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setFormData((prev) => ({
                          ...prev,
                          serviceAddons: [
                            ...(prev.serviceAddons || []),
                            { id: `addon_${Date.now()}`, label: '', price: 199 }
                          ]
                        }))
                      }
                      className="px-3 py-1 rounded-lg bg-purple-600 text-white font-bold text-[11px] border-none cursor-pointer flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Extra Charge
                    </button>
                  </div>

                  {(formData.serviceAddons || []).length > 0 && (
                    <div className="space-y-2">
                      {(formData.serviceAddons || []).map((addon, idx) => (
                        <div key={addon.id || idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 p-2 rounded-xl bg-slate-50 border border-slate-200 items-center">
                          <input
                            type="text"
                            value={addon.label || ''}
                            onChange={(e) => {
                              const next = [...(formData.serviceAddons || [])];
                              next[idx] = { ...next[idx], label: e.target.value };
                              setFormData({ ...formData, serviceAddons: next });
                            }}
                            placeholder="Add-on Name (e.g. Voiceover / Script / Fast Delivery)"
                            className="sm:col-span-8 p-2 rounded-lg border border-slate-200 text-xs font-bold bg-white"
                          />
                          <input
                            type="number"
                            min="0"
                            value={addon.price ?? 0}
                            onChange={(e) => {
                              const next = [...(formData.serviceAddons || [])];
                              next[idx] = { ...next[idx], price: Math.max(0, Number(e.target.value) || 0) };
                              setFormData({ ...formData, serviceAddons: next });
                            }}
                            placeholder="+₹ Price"
                            className="sm:col-span-3 p-2 rounded-lg border border-slate-200 text-xs font-bold bg-white"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setFormData((prev) => ({
                                ...prev,
                                serviceAddons: (prev.serviceAddons || []).filter((_, i) => i !== idx)
                              }))
                            }
                            className="sm:col-span-1 p-2 text-rose-500 hover:text-rose-700 border-none bg-transparent cursor-pointer flex justify-center"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Row 3: Description, Point-wise Highlights & WhatsApp CTA */}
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
                    Detailed Description &amp; Service Scope
                  </label>
                  <textarea
                    rows={3}
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Describe deliverables, post sizes, ad setup details, or campaign scope..."
                    className="w-full p-3 rounded-xl border border-slate-200 font-medium text-slate-800 focus:outline-none focus:border-purple-500 text-[13.5px]"
                  />
                </div>

                {/* Point-wise Bullet Highlights */}
                <div className="space-y-2">
                  <label className="block font-bold text-slate-700 uppercase text-[10px] tracking-wider flex items-center gap-1.5">
                    <ListChecks className="w-3.5 h-3.5 text-purple-600" /> Key Highlights / Included Features (Bullet Points)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newHighlightText}
                      onChange={(e) => setNewHighlightText(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && newHighlightText.trim()) {
                          e.preventDefault();
                          setFormData((prev) => ({ ...prev, highlights: [...(prev.highlights || []), newHighlightText.trim()] }));
                          setNewHighlightText('');
                        }
                      }}
                      placeholder="Type a highlight point and press Add (e.g. Trending Audio & Subtitles)..."
                      className="flex-1 p-2.5 rounded-xl border border-slate-200 text-xs font-medium bg-slate-50 focus:outline-none focus:border-purple-500"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!newHighlightText.trim()) return;
                        setFormData((prev) => ({ ...prev, highlights: [...(prev.highlights || []), newHighlightText.trim()] }));
                        setNewHighlightText('');
                      }}
                      className="px-4 py-2 rounded-xl bg-purple-600 text-white font-bold text-xs border-none cursor-pointer"
                    >
                      + Add Point
                    </button>
                  </div>
                  {(formData.highlights || []).length > 0 && (
                    <div className="space-y-1.5">
                      {(formData.highlights || []).map((pt, idx) => (
                        <div key={idx} className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-purple-50/70 border border-purple-100 text-xs font-semibold text-slate-800">
                          <span>• {pt}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setFormData((prev) => ({
                                ...prev,
                                highlights: (prev.highlights || []).filter((_, i) => i !== idx)
                              }))
                            }
                            className="text-rose-500 hover:text-rose-700 bg-transparent border-none cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1.5 uppercase text-[10px] tracking-wider">
                      Deliverable Formats / Summary
                    </label>
                    <input
                      type="text"
                      value={formData.deliverables}
                      onChange={(e) => setFormData({ ...formData, deliverables: e.target.value })}
                      placeholder="e.g. MP4 Reel, High-Res PNG, Campaign Setup"
                      className="w-full p-3 rounded-xl border border-slate-200 font-medium text-slate-800 focus:outline-none focus:border-purple-500 text-[13.5px]"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1.5 uppercase text-[10px] tracking-wider flex items-center gap-1.5">
                      <MessageCircle className="w-3.5 h-3.5 text-emerald-600" /> WhatsApp Button Text
                    </label>
                    <input
                      type="text"
                      value={formData.whatsAppCtaLabel ?? 'Connect on WhatsApp'}
                      onChange={(e) => setFormData({ ...formData, whatsAppCtaLabel: e.target.value })}
                      placeholder="e.g. Connect on WhatsApp"
                      className="w-full p-3 rounded-xl border border-slate-200 font-bold text-slate-800 focus:outline-none focus:border-purple-500 text-[13.5px]"
                    />
                  </div>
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

      {/* Add Social Main Category Modal */}
      {showAddCatModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <span className="font-bold text-sm text-slate-900 flex items-center gap-2">
                <FolderPlus className="w-5 h-5 text-purple-600" /> Add Social Media Category
              </span>
              <button type="button" onClick={() => setShowAddCatModal(false)} className="w-7 h-7 rounded-full bg-slate-100 text-slate-500 border-none cursor-pointer">
                <X className="w-4 h-4 mx-auto" />
              </button>
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Category Name *</label>
              <input
                type="text"
                value={newSocialCatTitle}
                onChange={(e) => setNewSocialCatTitle(e.target.value)}
                placeholder="e.g. Performance Ads / Branding"
                className="w-full p-3 rounded-xl border border-slate-200 text-sm font-bold focus:outline-none focus:border-purple-500"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowAddCatModal(false)} className="px-4 py-2 rounded-xl bg-slate-100 text-slate-600 text-xs font-bold border-none cursor-pointer">Cancel</button>
              <button
                type="button"
                onClick={async () => {
                  const title = newSocialCatTitle.trim();
                  if (!title) return;
                  if (effectiveSocialCategories.some((c) => createSlug(c.title) === createSlug(title))) {
                    alert('Category already exists.');
                    return;
                  }
                  await updateSocialMediaCategories([
                    ...effectiveSocialCategories,
                    { id: `sm_cat_${createSlug(title)}`, title, items: [] }
                  ]);
                  setShowAddCatModal(false);
                  triggerCatToast(`Added "${title}".`);
                }}
                className="px-5 py-2 rounded-xl bg-purple-600 text-white text-xs font-bold border-none cursor-pointer"
              >
                Save Category
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Social Subcategory Modal (Choose Parent Category) */}
      {showAddSubModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <span className="font-bold text-sm text-slate-900 flex items-center gap-2">
                <Layers className="w-5 h-5 text-emerald-600" /> Add Social Subcategory
              </span>
              <button type="button" onClick={() => setShowAddSubModal(false)} className="w-7 h-7 rounded-full bg-slate-100 text-slate-500 border-none cursor-pointer">
                <X className="w-4 h-4 mx-auto" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Parent Social Category *</label>
                <select
                  value={targetParentCatId}
                  onChange={(e) => setTargetParentCatId(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-200 text-sm font-bold bg-white"
                >
                  {effectiveSocialCategories.map((c) => (
                    <option key={c.id} value={c.id}>{c.title}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Subcategory Name *</label>
                <input
                  type="text"
                  value={modalSubName}
                  onChange={(e) => setModalSubName(e.target.value)}
                  placeholder="e.g. Instagram Reels / Meta Lead Ads"
                  className="w-full p-3 rounded-xl border border-slate-200 text-sm font-bold"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowAddSubModal(false)} className="px-4 py-2 rounded-xl bg-slate-100 text-slate-600 text-xs font-bold border-none cursor-pointer">Cancel</button>
              <button
                type="button"
                onClick={async () => {
                  const sName = modalSubName.trim();
                  if (!sName || !targetParentCatId) return;
                  const next = effectiveSocialCategories.map((c) => {
                    if (c.id !== targetParentCatId) return c;
                    if ((c.items || []).some((x) => createSlug(x.name) === createSlug(sName))) return c;
                    return {
                      ...c,
                      items: [...(c.items || []), { id: `${c.id}_${createSlug(sName)}`, name: sName, search: sName, tag: 'Digital Service' }]
                    };
                  });
                  await updateSocialMediaCategories(next);
                  setShowAddSubModal(false);
                  triggerCatToast(`Added subcategory "${sName}".`);
                }}
                className="px-5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold border-none cursor-pointer"
              >
                Save Subcategory
              </button>
            </div>
          </div>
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
