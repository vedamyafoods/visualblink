import { useState, useEffect, useMemo } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import {
  FiArrowRight,
  FiCheck,
  FiFilter,
  FiUploadCloud,
  FiX,
  FiShoppingBag,
  FiStar,
  FiSliders,
  FiHeart,
  FiPlusCircle,
  FiSearch,
  FiZap,
  FiClock,
  FiTag,
  FiRotateCcw,
  FiGrid,
  FiMaximize2,
  FiFileText,
  FiCheckCircle,
  FiChevronDown,
  FiChevronUp,
  FiDollarSign,
  FiLayers
} from 'react-icons/fi'
import { useAuth } from '../context/AuthContext'
import { subscribeToProducts, subscribeToMegamenuCategories, subscribeToSocialMediaServices, subscribeToCatalogCategories, subscribeToSocialMediaCategories } from '../services/firebase'
import { ProductDetailPage } from './ProductDetailPage'
import { SocialServiceModal } from '../Components/common/SocialServiceModal'

const createSlug = (str) => (str || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Helper deleted: canonical mappings forced "Stationery" into "Printing". Now we just use the raw category name.
export const getCanonicalCategory = (categoryName) => {
  if (!categoryName) return 'Printing';
  return categoryName;
};



export function ProductsPage({ onNavigateCart, setCurrentPage }) {
  const { addToCart, toggleWishlist, isInWishlist } = useAuth()
  const prefersReducedMotion = useReducedMotion()

  const getSearchParams = () => new URLSearchParams(window.location.search);

  const [activeCategory, setActiveCategoryState] = useState(() => {
    return getSearchParams().get('category') || 'All';
  });

  const [activeMenu, setActiveMenuState] = useState(() => {
    return getSearchParams().get('menu') || getSearchParams().get('navMenu') || '';
  });

  const [searchTerm, setSearchTermState] = useState(() => {
    return getSearchParams().get('search') || '';
  });

  const [selectedSubcategory, setSelectedSubcategory] = useState(() => {
    return getSearchParams().get('subcategory') || 'All';
  });

  const [selectedSubmenu, setSelectedSubmenuState] = useState(() => {
    return getSearchParams().get('submenu') || getSearchParams().get('navSubmenu') || '';
  });
  const [viewMode, setViewModeState] = useState(() => {
    return getSearchParams().get('view') || '';
  });
  const [selectedFinish, setSelectedFinish] = useState('All');
  const [selectedTurnaround, setSelectedTurnaround] = useState('All');
  const [selectedOrientation, setSelectedOrientation] = useState('All');
  const [selectedPaperSize, setSelectedPaperSize] = useState('All');
  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(25000);
  const [sortBy, setSortBy] = useState('featured');
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  const [selectedProduct, setSelectedProductState] = useState(null);
  const [activeSocialModal, setActiveSocialModal] = useState(null);

  // Real-time Products & Social Media Services State from Firestore
  const [liveProducts, setLiveProducts] = useState([])
  const [liveSocialServices, setLiveSocialServices] = useState([])
  const [liveMegamenuCats, setLiveMegamenuCats] = useState([])
  const [liveCatalogCats, setLiveCatalogCats] = useState([])
  const [liveSocialCats, setLiveSocialCats] = useState([])
  const [selectedSocialCategory, setSelectedSocialCategory] = useState('All')
  const [selectedSocialSubcategory, setSelectedSocialSubcategory] = useState('All')
  const [loadingProducts, setLoadingProducts] = useState(true)

  // Subscribe to live Firestore products & social media services
  useEffect(() => {
    let prodsUnsub;
    let socialUnsub;
    let menuUnsub;
    let catUnsub;
    let socialCatUnsub;

    prodsUnsub = subscribeToProducts((prods) => {
      setLiveProducts(prods || []);
      setLoadingProducts(false);
    });

    socialUnsub = subscribeToSocialMediaServices((services) => {
      setLiveSocialServices(services || []);
    });

    menuUnsub = subscribeToMegamenuCategories((data) => {
      setLiveMegamenuCats(data || []);
    });

    catUnsub = subscribeToCatalogCategories((data) => {
      setLiveCatalogCats(data || []);
    });

    socialCatUnsub = subscribeToSocialMediaCategories((data) => {
      setLiveSocialCats(data || []);
    });

    return () => {
      if (prodsUnsub) prodsUnsub();
      if (socialUnsub) socialUnsub();
      if (menuUnsub) menuUnsub();
      if (catUnsub) catUnsub();
      if (socialCatUnsub) socialCatUnsub();
    };
  }, []);

  // Merge physical printing products with active Social Media & Digital services
  const allCatalogItems = useMemo(() => {
    const normalizedSocialServices = (liveSocialServices || [])
      .filter((s) => s.active !== false)
      .map((s) => {
        const origPrice = Math.max(0, Number(s.price) || 0);
        const finalP = Math.max(0, Number(s.finalPrice ?? origPrice) || 0);
        const discountSavings = Math.max(0, Math.round((origPrice - finalP) * 100) / 100);
        const primaryPlatform = s.platform || (Array.isArray(s.platforms) && s.platforms[0]) || '';
        return {
          ...s,
          id: s.id,
          title: s.title || s.name || 'Social Media Service',
          name: s.name || s.title || 'Social Media Service',
          slug: s.slug || createSlug(s.title || s.name),
          isSocialService: true,
          socialCategory: s.socialCategory || s.category || s.navigationSubmenuTitle || 'Social Media Marketing',
          socialSubcategory: s.socialSubcategory || s.subcategory || s.navigationSubmenuTitle || s.designType || '',
          category: s.socialCategory || s.category || s.navigationMenuTitle || 'Digital Marketing',
          subcategory: s.socialSubcategory || s.subcategory || s.navigationSubmenuTitle || s.designType || 'Social Media Service',
          navigationMenuId: s.navigationMenuId || 'digital_marketing',
          navigationMenuTitle: s.navigationMenuTitle || 'Digital Marketing',
          navigationSubmenuId: s.navigationSubmenuId || '',
          navigationSubmenuTitle: s.navigationSubmenuTitle || '',
          basePrice: finalP,
          price: finalP,
          originalPrice: origPrice,
          discountValue: Number(s.discount) || 0,
          discountType: s.discountType || 'percent',
          discountSavings,
          unit: 'service',
          defaultOrderQuantity: 1,
          minOrderQty: 1,
          finish: primaryPlatform || s.designType || '',
          turnaround: s.deliveryTime || '24-48 Hours',
          tags: [
            ...(Array.isArray(s.platforms) ? s.platforms : []),
            s.platform,
            s.designType,
            s.socialCategory,
            s.socialSubcategory,
            s.navigationSubmenuTitle,
            s.navigationMenuTitle,
            s.deliveryTime
          ].filter(Boolean),
          images: Array.isArray(s.images) && s.images.length > 0 ? s.images : (s.image ? [s.image] : []),
          image: s.image || (Array.isArray(s.images) ? s.images[0] : ''),
        };
      });

    return [...(liveProducts || []), ...normalizedSocialServices];
  }, [liveProducts, liveSocialServices]);

  // Listen & sync state automatically with URL searchParams (popstate, urlchange & hashchange)
  useEffect(() => {
    const handleUrlSync = () => {
      const searchParams = getSearchParams();
      const cat = searchParams.get('category') || 'All';
      const m = searchParams.get('menu') || searchParams.get('navMenu') || '';
      const q = searchParams.get('search') || '';
      const subcat = searchParams.get('subcategory') || 'All';
      const sm = searchParams.get('submenu') || searchParams.get('navSubmenu') || '';
      const vm = searchParams.get('view') || '';
      // Support SEO-friendly slug as priority, with fallback to sku or product ID
      const productSlugParam = searchParams.get('slug') || searchParams.get('product') || searchParams.get('sku');

      setActiveCategoryState(cat);
      setActiveMenuState(m);
      setSearchTermState(q);
      setSelectedSubcategory(subcat);
      setSelectedSubmenuState(sm);
      setViewModeState(vm);
      setSelectedSocialCategory('All');
      setSelectedSocialSubcategory('All');

      const allProds = allCatalogItems;
      if (productSlugParam && allProds.length > 0) {
        const cleanParam = productSlugParam.toLowerCase().trim();
        const found = allProds.find(p => {
          const pSlug = (p.slug || '').toLowerCase().trim();
          const pGeneratedSlug = createSlug(p.title || p.name);
          return (
            (pSlug && pSlug === cleanParam) ||
            pGeneratedSlug === cleanParam ||
            p.id === productSlugParam
          );
        });
        if (found) {
          if (found.isSocialService) {
            setActiveSocialModal(found);
            setSelectedProductState(null);
          } else {
            setSelectedProductState(found);
            setActiveSocialModal(null);
          }
        }
      } else if (!productSlugParam) {
        setSelectedProductState(null);
        setActiveSocialModal(null);
      }
    };

    handleUrlSync();
    window.addEventListener('popstate', handleUrlSync);
    window.addEventListener('urlchange', handleUrlSync);
    window.addEventListener('hashchange', handleUrlSync);
    return () => {
      window.removeEventListener('popstate', handleUrlSync);
      window.removeEventListener('urlchange', handleUrlSync);
      window.removeEventListener('hashchange', handleUrlSync);
    };
  }, [allCatalogItems]);

  // Dynamic document title update for strong SEO
  useEffect(() => {
    if (selectedProduct) {
      const title = selectedProduct.title || selectedProduct.name || 'Product Details';
      document.title = `${title} | VisualBlink Custom Printing`;
    } else {
      document.title = 'Custom Printing & Personalized Products | VisualBlink';
    }
  }, [selectedProduct]);

  // Resolve the active navigation menu from liveMegamenuCats
  const activeNavMenu = useMemo(() => {
    if (activeCategory === 'All' && (!activeMenu || activeMenu === 'All')) return null;
    return (liveMegamenuCats || []).find(c =>
      (activeMenu && (c.id === activeMenu || createSlug(c.id) === createSlug(activeMenu))) ||
      (activeCategory !== 'All' && (
        createSlug(c.id) === createSlug(activeCategory) ||
        createSlug(c.title) === createSlug(activeCategory) ||
        (c.categoryQuery && createSlug(c.categoryQuery) === createSlug(activeCategory))
      ))
    );
  }, [liveMegamenuCats, activeCategory, activeMenu]);

  // Detect when user navigated into Social Media Marketing / Digital Services view
  const isSocialMediaContext = useMemo(() => {
    const contextText = `${activeCategory} ${activeMenu} ${selectedSubmenu} ${selectedSubcategory} ${activeNavMenu?.title || ''}`.toLowerCase();
    const subSlug = createSlug(selectedSubmenu || selectedSubcategory);
    return (
      viewMode === 'social' ||
      activeNavMenu?.navSlot === 'highlight' ||
      contextText.includes('social') ||
      contextText.includes('digital-marketing') ||
      contextText.includes('digital marketing') ||
      contextText.includes('video-ai-studio') ||
      contextText.includes('video & ai studio') ||
      contextText.includes('website-business-setup') ||
      contextText.includes('website-development') ||
      contextText.includes('business-packages') ||
      contextText.includes('business-growth-kit') ||
      contextText.includes('business software') ||
      ['reel-editing', 'google-business', 'whatsapp-marketing', 'meta-ads', 'social-media-design', 'website-development', 'business-growth-kit'].includes(subSlug)
    );
  }, [viewMode, activeCategory, activeMenu, selectedSubmenu, selectedSubcategory, activeNavMenu]);

  // Dynamic Categories list from Catalog Categories, Megamenu & Live Products (or Social Categories in Social Mode)
  const categories = useMemo(() => {
    const list = ['All'];
    const seenSlugs = new Set(['all']);
    const pushCat = (name) => {
      if (!name) return;
      const slug = createSlug(name);
      if (slug && !seenSlugs.has(slug)) {
        seenSlugs.add(slug);
        list.push(name);
      }
    };

    if (isSocialMediaContext) {
      (liveSocialCats || []).forEach((c) => pushCat(c.title));
      (allCatalogItems || []).filter((p) => p.isSocialService).forEach((p) => pushCat(p.socialCategory || p.category));
      return list;
    }

    (liveCatalogCats || []).forEach((c) => pushCat(c.title));
    (liveMegamenuCats || []).forEach((c) => pushCat(c.title));
    (allCatalogItems || []).forEach((p) => pushCat(p.category));
    return list;
  }, [isSocialMediaContext, liveSocialCats, liveCatalogCats, liveMegamenuCats, allCatalogItems]);

  // Sidebar Category Selection Handler
  const setActiveCategory = (cat) => {
    if (isSocialMediaContext) {
      setSelectedSocialCategory(cat);
      setSelectedSocialSubcategory('All');
      setSelectedSubmenuState('');
      return;
    }
    setActiveCategoryState(cat);
    const targetMenuObj = (liveMegamenuCats || []).find(c => c.title === cat || c.id === cat);
    const targetMenuId = cat === 'All' ? '' : (targetMenuObj?.id || createSlug(cat));
    setActiveMenuState(targetMenuId);
    setSelectedSubcategory('All');
    setSelectedSubmenuState('');
    setSearchTermState(''); // Clear stale search term on sidebar category click
    if (setCurrentPage) {
      setCurrentPage('products', {
        category: cat === 'All' ? '' : cat,
        menu: targetMenuId
      }, '#catalog');
    }
  };

  // Subcategory / Submenu Selection Handler
  const handleSelectSubcategory = (sub) => {
    const subSlug = sub === 'All' ? 'All' : createSlug(sub);
    const subObj = activeNavMenu?.items?.find(i =>
      createSlug(i.name) === subSlug ||
      (i.id && (i.id === sub || createSlug(i.id) === subSlug))
    );
    const subId = sub === 'All' ? '' : (subObj?.id || subSlug);

    setSelectedSubcategory(subSlug);
    setSelectedSubmenuState(subId);
    if (setCurrentPage) {
      setCurrentPage('products', {
        category: activeCategory !== 'All' ? activeCategory : '',
        menu: activeMenu || (activeNavMenu?.id) || '',
        subcategory: subSlug === 'All' ? '' : subSlug,
        submenu: subId
      }, '#catalog');
    }
  };

  const clearAllFilters = () => {
    setSearchTermState('');
    setActiveCategoryState('All');
    setActiveMenuState('');
    setSelectedSubcategory('All');
    setSelectedSubmenuState('');
    setViewModeState('');
    setSelectedSocialCategory('All');
    setSelectedSocialSubcategory('All');
    setSelectedFinish('All');
    setSelectedTurnaround('All');
    setSelectedOrientation('All');
    setSelectedPaperSize('All');
    setMinPrice(0);
    setMaxPrice(25000);
    setSortBy('featured');
    if (setCurrentPage) {
      setCurrentPage('products', {}, '#catalog');
    }
  };

  const resetSocialFilters = () => {
    setSearchTermState('');
    setSelectedSocialCategory('All');
    setSelectedSocialSubcategory('All');
    setSelectedSubcategory('All');
    setSelectedSubmenuState('');
    setViewModeState('social');
    setMinPrice(0);
    setMaxPrice(25000);
    if (setCurrentPage) {
      setCurrentPage('products', { menu: 'social-media-marketing', category: 'Social Media Marketing', view: 'social' }, '#catalog');
    }
  };

  const setSelectedProduct = (prod) => {
    if (prod && prod.isSocialService) {
      setActiveSocialModal(prod);
      setSelectedProductState(null);
      return;
    }
    setActiveSocialModal(null);
    setSelectedProductState(prod);
    if (setCurrentPage) {
      if (prod) {
        const prodSlug = prod.slug || createSlug(prod.title || prod.name) || prod.id;
        setCurrentPage('products', {
          slug: prodSlug,
          category: activeCategory !== 'All' ? activeCategory : '',
          menu: activeMenu || ''
        }, '#specs');
      } else {
        setCurrentPage('products', {
          category: activeCategory !== 'All' ? activeCategory : '',
          menu: activeMenu || ''
        }, '#catalog');
      }
    }
  };

  // Resolve matching Catalog Category object
  const activeCatalogCat = useMemo(() => {
    if (activeCategory === 'All') return null;
    const slug = createSlug(activeCategory);
    return (liveCatalogCats || []).find(
      (c) => createSlug(c.title) === slug || createSlug(c.id) === slug || createSlug(c.categoryQuery) === slug
    ) || null;
  }, [liveCatalogCats, activeCategory]);

  // Dependent Subcategories: ONLY show subcategories for the currently selected Category/Menu!
  const getSubcategoriesForActive = () => {
    if (activeCategory === 'All' && !activeNavMenu) {
      return [];
    }
    const subSet = new Set();
    const pushSub = (name) => {
      if (name && typeof name === 'string' && !subSet.has(name)) {
        subSet.add(name);
      }
    };

    if (activeCatalogCat?.items) {
      activeCatalogCat.items.forEach((sub) => pushSub(sub.name));
    }
    if (activeNavMenu?.items) {
      activeNavMenu.items.forEach((sub) => pushSub(sub.name));
    }
    // Also include any subcategory saved directly on products in this active category
    (allCatalogItems || []).forEach((p) => {
      const catSlug = createSlug(p.category);
      const navSlug = createSlug(p.navigationMenuTitle || p.navigationMenuId);
      const targetSlug = createSlug(activeCategory);
      if (
        (targetSlug && targetSlug !== 'all' && (catSlug === targetSlug || navSlug === targetSlug)) ||
        (activeNavMenu && (p.navigationMenuId === activeNavMenu.id || navSlug === createSlug(activeNavMenu.title)))
      ) {
        if (p.subcategory) pushSub(p.subcategory);
      }
    });

    return Array.from(subSet);
  };

  const availableSubcategories = getSubcategoriesForActive();

  const finishes = ['All', 'Spot UV', 'Metallic Foil', 'Soft-Touch Velvet', 'Die Cut', 'Textured Paper', 'Matte/Gloss', 'Vinyl Waterproof'];

  const pool = allCatalogItems;

  // Exact & Dynamic Navigation Header + Category Filtering
  const filteredProducts = pool.filter((p) => {
    const pCanonical = getCanonicalCategory(p.category);

    // 1. Header Menu & Main Category Matching
    let matchesCategory = false;
    const isAllCategories = activeCategory === 'All' && (!activeMenu || activeMenu === 'All');

    if (isSocialMediaContext) {
      if (!p.isSocialService) return false;
      const socialCatSlug = createSlug(selectedSocialCategory);
      const socialSubSlug = createSlug(selectedSocialSubcategory);

      const matchesSocialCat = selectedSocialCategory === 'All' || (
        createSlug(p.socialCategory) === socialCatSlug ||
        createSlug(p.category) === socialCatSlug ||
        createSlug(p.navigationSubmenuTitle) === socialCatSlug
      );

      const matchesSocialSub = selectedSocialSubcategory === 'All' || (
        createSlug(p.socialSubcategory) === socialSubSlug ||
        createSlug(p.subcategory) === socialSubSlug ||
        createSlug(p.navigationSubmenuTitle) === socialSubSlug ||
        createSlug(p.designType) === socialSubSlug ||
        (p.title || '').toLowerCase().includes(selectedSocialSubcategory.toLowerCase())
      );

      const urlSubSlug = createSlug(selectedSubmenu);
      const urlSubWords = urlSubSlug ? urlSubSlug.split('-').filter((w) => w.length > 2) : [];
      const searchableText = `${p.title || ''} ${p.summary || ''} ${p.description || ''} ${p.socialCategory || ''} ${p.socialSubcategory || ''} ${p.designType || ''} ${p.navigationSubmenuTitle || ''} ${p.platform || ''}`.toLowerCase();
      const matchesUrlPopularSub =
        !(selectedSocialCategory === 'All' && selectedSocialSubcategory === 'All' && urlSubSlug && urlSubSlug !== 'social-media-marketing') ||
        createSlug(p.navigationSubmenuId) === urlSubSlug ||
        createSlug(p.navigationSubmenuTitle) === urlSubSlug ||
        createSlug(p.socialSubcategory) === urlSubSlug ||
        createSlug(p.socialCategory) === urlSubSlug ||
        createSlug(p.designType) === urlSubSlug ||
        (p.tags && p.tags.some((t) => createSlug(t) === urlSubSlug)) ||
        (urlSubWords.length > 0 && urlSubWords.every((w) => searchableText.includes(w)));

      matchesCategory = matchesSocialCat && matchesUrlPopularSub;
      if (!matchesSocialSub) return false;
    } else if (isAllCategories) {
      matchesCategory = true;
    } else {
      const pMenuId = p.navigationMenuId || p.headerMenuId;
      const pMenuTitle = p.navigationMenuTitle || p.headerMenuTitle;

      if (pMenuId || pMenuTitle) {
        // Product has navigation assignment — also honor explicit catalog Main Category clicks!
        const matchesExplicitCat = activeCategory !== 'All' && (
          createSlug(p.category) === createSlug(activeCategory) ||
          createSlug(pCanonical) === createSlug(activeCategory)
        );
        if (p.showInNavigation === false && !matchesExplicitCat) {
          matchesCategory = false;
        } else if (matchesExplicitCat) {
          matchesCategory = true;
        } else if (p.isSocialService) {
          const activeTargetLower = `${activeNavMenu?.title || ''} ${activeCategory || ''} ${activeMenu || ''}`.toLowerCase();
          const isSocialOrDigitalNav = activeTargetLower.includes('social') || activeTargetLower.includes('digital');
          matchesCategory = (
            isSocialOrDigitalNav ||
            pMenuId === activeNavMenu?.id ||
            createSlug(pMenuId) === createSlug(activeNavMenu?.id || '') ||
            (pMenuTitle && createSlug(pMenuTitle) === createSlug(activeNavMenu?.title || activeCategory))
          );
        } else if (activeNavMenu) {
          matchesCategory = (
            pMenuId === activeNavMenu.id ||
            createSlug(pMenuId) === createSlug(activeNavMenu.id) ||
            (pMenuTitle && createSlug(pMenuTitle) === createSlug(activeNavMenu.title)) ||
            (activeNavMenu.categoryQuery && createSlug(pMenuTitle || pMenuId) === createSlug(activeNavMenu.categoryQuery))
          );
        } else {
          matchesCategory = (
            createSlug(pMenuTitle || pMenuId) === createSlug(activeCategory) ||
            createSlug(p.category) === createSlug(activeCategory)
          );
        }
      } else {
        // Legacy product without navigation assignment: safe backward-compatible fallback
        matchesCategory = (
          createSlug(pCanonical) === createSlug(activeCategory) ||
          (activeNavMenu && activeNavMenu.categoryQuery && createSlug(pCanonical) === createSlug(activeNavMenu.categoryQuery)) ||
          (activeNavMenu && createSlug(pCanonical) === createSlug(activeNavMenu.title)) ||
          (p.industries && Array.isArray(p.industries) && p.industries.some(i => createSlug(i) === createSlug(activeCategory)))
        );
      }
    }

    // 2. Header Submenu & Subcategory Matching
    const activeSub = (selectedSubmenu && selectedSubmenu !== 'All')
      ? selectedSubmenu
      : ((selectedSubcategory && selectedSubcategory !== 'All') ? selectedSubcategory : null);

    let matchesSubcategory = false;
    if (isSocialMediaContext) {
      matchesSubcategory = true;
    } else if (!activeSub) {
      // No submenu filter applied: all products belonging to this menu match
      matchesSubcategory = true;
    } else {
      const activeSubSlug = createSlug(activeSub);
      const activeSubObj = activeNavMenu?.items?.find(i =>
        (i.id && i.id === activeSub) ||
        createSlug(i.id || '') === activeSubSlug ||
        createSlug(i.name) === activeSubSlug ||
        createSlug(i.search || '') === activeSubSlug
      );
      const targetSubId = activeSubObj?.id || activeSub;
      const targetSubName = activeSubObj?.name || activeSub;

      const pSubId = p.navigationSubmenuId || p.headerSubmenuId;
      const pSubTitle = p.navigationSubmenuTitle || p.headerSubmenuTitle;

      if (pSubId || pSubTitle) {
        // Product has navigation submenu assignment — also honor explicit catalog Subcategory selection!
        matchesSubcategory = (
          createSlug(p.subcategory) === activeSubSlug ||
          pSubId === targetSubId ||
          createSlug(pSubId) === createSlug(targetSubId) ||
          createSlug(pSubId) === activeSubSlug ||
          (pSubTitle && createSlug(pSubTitle) === createSlug(targetSubName)) ||
          (pSubTitle && createSlug(pSubTitle) === activeSubSlug)
        );
      } else {
        // Legacy product without submenu assignment: safe backward-compatible fallback
        const subSearchPhrase = (activeSubObj?.search || activeSubSlug.replace(/-/g, ' ')).toLowerCase();
        matchesSubcategory = (
          createSlug(p.subcategory) === activeSubSlug ||
          createSlug(p.category) === activeSubSlug ||
          (p.tags && Array.isArray(p.tags) && p.tags.some(t => createSlug(t) === activeSubSlug)) ||
          (p.searchAliases && Array.isArray(p.searchAliases) && p.searchAliases.some(a => a.toLowerCase().includes(subSearchPhrase))) ||
          (subSearchPhrase && (
            (p.title || '').toLowerCase().includes(subSearchPhrase) ||
            (p.summary || '').toLowerCase().includes(subSearchPhrase)
          ))
        );
      }
    }

    // Finish Matching
    const matchesFinish = selectedFinish === 'All' ||
      (p.finish || '').toLowerCase().includes(selectedFinish.toLowerCase()) ||
      (p.variants?.finishes && Array.isArray(p.variants.finishes) && p.variants.finishes.some(f => (f.name || f).toLowerCase().includes(selectedFinish.toLowerCase())));

    // Price Matching (25000 slider max acts as open-ended upper cap)
    const pPrice = Number(p.basePrice || p.price || 0);
    const matchesPrice = pPrice >= minPrice && (maxPrice >= 25000 || pPrice <= maxPrice);

    // Search Query Matching with Smart Token & Subcategory Check
    const searchTrimmed = searchTerm.trim().toLowerCase();
    let matchesSearch = !searchTrimmed;

    if (searchTrimmed) {
      const titleLower = (p.title || '').toLowerCase();
      const catP = (p.category || '').toLowerCase();
      const canonicalP = pCanonical.toLowerCase();
      const subcatP = (p.subcategory || '').toLowerCase();
      const summaryP = (p.summary || p.description || '').toLowerCase();
      const aliasesP = (p.searchAliases || []).map(a => a.toLowerCase()).join(' ');
      const tagsP = (p.tags || []).map(t => t.toLowerCase()).join(' ');
      const navMenuP = (p.navigationMenuTitle || p.headerMenuTitle || '').toLowerCase();
      const navSubP = (p.navigationSubmenuTitle || p.headerSubmenuTitle || '').toLowerCase();

      const fullText = `${titleLower} ${catP} ${canonicalP} ${subcatP} ${summaryP} ${aliasesP} ${tagsP} ${navMenuP} ${navSubP}`;

      if (fullText.includes(searchTrimmed)) {
        matchesSearch = true;
      } else {
        const tokens = searchTrimmed.split(/[\s&,/+]+/).filter(Boolean);
        matchesSearch = tokens.length > 0 && tokens.every(token => fullText.includes(token));
      }
    }

    return matchesCategory && matchesSubcategory && matchesFinish && matchesPrice && matchesSearch;
  }).sort((a, b) => {
    const priceA = Number(a.basePrice ?? a.price ?? a.tieredPricing?.[0]?.pricePerUnit ?? 0) || 0;
    const priceB = Number(b.basePrice ?? b.price ?? b.tieredPricing?.[0]?.pricePerUnit ?? 0) || 0;
    if (sortBy === 'price-low') return priceA - priceB;
    if (sortBy === 'price-high') return priceB - priceA;
    if (sortBy === 'title-az') return (a.title || '').localeCompare(b.title || '');
    return 0;
  });

  if (selectedProduct && !selectedProduct.isSocialService) {
    return (
      <ProductDetailPage
        product={selectedProduct}
        onBack={() => setSelectedProduct(null)}
        onNavigateCart={onNavigateCart}
        allProducts={pool}
        onSelectProduct={(p) => setSelectedProduct(p)}
      />
    );
  }

  const activeSubDisplayName = ((selectedSubmenu && selectedSubmenu !== 'All') || (selectedSubcategory && selectedSubcategory !== 'All'))
    ? (activeNavMenu?.items?.find(i => i.id === selectedSubmenu || createSlug(i.name) === createSlug(selectedSubcategory))?.name ||
      (selectedSubcategory !== 'All' ? selectedSubcategory.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) : selectedSubmenu.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase())))
    : '';
  const activeCatDisplayName = activeCategory !== 'All' ? activeCategory : (activeNavMenu?.title || '');
  const bannerHeading = activeSubDisplayName || activeCatDisplayName || 'Full Print & Digital Catalog';

  return (
    <div className="min-h-screen bg-[#FAFBFD] font-sans text-[#0B1633] pb-24">

      {/* Hero Catalog Header Banner */}
      <div className="bg-gradient-to-r from-[#07152F] via-[#0B1A3A] to-[#12264F] text-white py-10 sm:py-14 border-b border-slate-800 shadow-lg relative overflow-hidden">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-6 relative z-10 space-y-4">
          <div className="flex items-center gap-2 text-[13px] font-bold text-slate-400 flex-wrap">
            <button
              type="button"
              onClick={() => setCurrentPage && setCurrentPage('home')}
              className="hover:text-white bg-transparent border-none p-0 text-slate-400 font-bold cursor-pointer"
            >
              Home
            </button>
            <span>/</span>
            <button
              type="button"
              onClick={clearAllFilters}
              className={`bg-transparent border-none p-0 font-bold cursor-pointer ${!activeCatDisplayName && !activeSubDisplayName ? 'text-[#025afc]' : 'text-slate-300 hover:text-white'}`}
            >
              Shop Catalog
            </button>
            {activeCatDisplayName && (
              <>
                <span>/</span>
                <span className={!activeSubDisplayName ? 'text-[#025afc]' : 'text-slate-300'}>{activeCatDisplayName}</span>
              </>
            )}
            {activeSubDisplayName && (
              <>
                <span>/</span>
                <span className="text-[#025afc]">{activeSubDisplayName}</span>
              </>
            )}
          </div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight leading-tight">
                {bannerHeading}
              </h1>
              <p className="text-slate-300 text-sm sm:text-base font-medium max-w-2xl mt-2">
                Explore custom printing, packaging, social media designs, marketing creatives &amp; business solutions.
              </p>
            </div>

            {/* Catalog Search Bar */}
            <div className="relative w-full md:w-96">
              <FiSearch className="w-5 h-5 absolute left-4 top-3.5 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => {
                  const val = e.target.value;
                  setSearchTermState(val);
                  if (setCurrentPage) {
                    setCurrentPage('products', { category: activeCategory !== 'All' ? activeCategory : '', search: val }, '#catalog');
                  }
                }}
                placeholder="Search products, SKUs or keywords..."
                className="w-full pl-12 pr-10 py-3 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl text-white placeholder-slate-400 font-bold text-sm focus:outline-none focus:border-[#025afc] focus:ring-2 focus:ring-[#025afc]/30"
              />
              {searchTerm && (
                <button
                  onClick={() => {
                    setSearchTermState('');
                    if (setCurrentPage) {
                      setCurrentPage('products', { category: activeCategory !== 'All' ? activeCategory : '' }, '#catalog');
                    }
                  }}
                  className="absolute right-3 top-3 text-slate-400 hover:text-white bg-transparent border-none cursor-pointer"
                >
                  <FiX className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Catalog Main Layout */}
      <div id="catalog" className="max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-6 py-6 sm:py-10 space-y-6">

        {/* Results Bar & Active Filter Chips */}
        <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200/80 shadow-xs flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="font-bold text-[#0B1633] text-sm">
              Showing <span className="text-[#025afc] font-bold">{filteredProducts.length}</span> of{' '}
              {isSocialMediaContext ? pool.filter((p) => p.isSocialService).length : pool.length}{' '}
              {isSocialMediaContext ? 'Services' : 'SKUs'}
            </span>

            {/* Active Category Filter Chip */}
            {activeCategory !== 'All' && (
              <span className="px-3 py-1 rounded-full bg-[#07152F] text-white text-[12px] font-bold flex items-center gap-1.5 shadow-xs">
                <span>Category: {isSocialMediaContext && selectedSocialCategory !== 'All' ? selectedSocialCategory : activeCategory}</span>
                <button
                  onClick={() => (isSocialMediaContext ? resetSocialFilters() : setActiveCategory('All'))}
                  className="hover:text-rose-400 bg-transparent border-none cursor-pointer"
                >
                  <FiX className="w-3.5 h-3.5" />
                </button>
              </span>
            )}

            {/* Active Submenu Filter Chip */}
            {((selectedSubmenu && selectedSubmenu !== 'All') || (selectedSubcategory && selectedSubcategory !== 'All')) && (
              <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-[12px] font-bold flex items-center gap-1.5 border border-blue-200">
                <span>Submenu: {activeNavMenu?.items?.find(i => i.id === selectedSubmenu || createSlug(i.name) === createSlug(selectedSubcategory))?.name || selectedSubcategory}</span>
                <button
                  onClick={() => (isSocialMediaContext ? resetSocialFilters() : handleSelectSubcategory('All'))}
                  className="hover:text-blue-950 bg-transparent border-none cursor-pointer"
                >
                  <FiX className="w-3.5 h-3.5" />
                </button>
              </span>
            )}

            {/* Active Search Term Filter Chip */}
            {searchTerm && (
              <span className="px-3 py-1 rounded-full bg-purple-100 text-purple-800 text-[12px] font-bold flex items-center gap-1.5 border border-purple-200">
                <span>Keyword: "{searchTerm}"</span>
                <button
                  onClick={() => {
                    setSearchTermState('');
                    if (setCurrentPage) {
                      setCurrentPage('products', { category: activeCategory !== 'All' ? activeCategory : '' }, '#catalog');
                    }
                  }}
                  className="hover:text-purple-950 bg-transparent border-none cursor-pointer"
                >
                  <FiX className="w-3.5 h-3.5" />
                </button>
              </span>
            )}

            {(activeCategory !== 'All' || searchTerm || selectedSubcategory !== 'All' || selectedFinish !== 'All' || (selectedSubmenu && selectedSubmenu !== 'All')) && (
              <button
                onClick={clearAllFilters}
                className="text-[12px] font-bold text-rose-600 hover:text-rose-800 underline bg-transparent border-none cursor-pointer ml-1"
              >
                Reset All
              </button>
            )}
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
            <button
              onClick={() => setIsMobileFilterOpen(!isMobileFilterOpen)}
              className="lg:hidden px-4 py-2 rounded-xl bg-slate-100 font-bold text-xs flex items-center gap-2 border border-slate-200 text-slate-800 cursor-pointer"
            >
              <FiFilter className="w-4 h-4 text-[#025afc]" /> Filters
            </button>

            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider hidden sm:inline">Sort By:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#025afc] cursor-pointer"
              >
                <option value="featured">Featured SKUs</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="title-az">Name: A to Z</option>
              </select>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">

          {/* LEFT COLUMN: FILTERS SIDEBAR (3 cols) */}
          <div className={`lg:col-span-3 space-y-5 ${isMobileFilterOpen ? 'block' : 'hidden lg:block'}`}>

            {/* Categories Card (Switch to Admin Social Categories + Expandable Subcategory Dropdown in Social Mode) */}
            <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs space-y-3">
              <h3 className="font-bold text-xs uppercase tracking-wider text-slate-400 flex items-center justify-between border-b border-slate-100 pb-2.5">
                <span>{isSocialMediaContext ? 'Social Media Categories' : 'Categories'}</span>
                <span className="text-[10px] font-bold text-slate-400">{categories.length - 1}</span>
              </h3>
              <div className="space-y-1.5">
                {categories.map((cat) => {
                  const catSlug = createSlug(cat);

                  if (isSocialMediaContext) {
                    const isSelected = selectedSocialCategory === cat;
                    const socialPool = pool.filter((p) => p.isSocialService);
                    const catCount = cat === 'All'
                      ? socialPool.length
                      : socialPool.filter((p) =>
                        createSlug(p.socialCategory) === catSlug ||
                        createSlug(p.category) === catSlug ||
                        createSlug(p.navigationSubmenuTitle) === catSlug
                      ).length;

                    const matchingSocialCatObj = (liveSocialCats || []).find((c) => createSlug(c.title) === catSlug);
                    const inlineSubs = (matchingSocialCatObj?.items || []).map((s) => s.name).filter(Boolean);

                    return (
                      <div key={cat} className="space-y-1">
                        <button
                          type="button"
                          onClick={() => {
                            if (cat === 'All') {
                              setSelectedSocialCategory('All');
                              setSelectedSocialSubcategory('All');
                              setSelectedSubmenuState('');
                            } else {
                              setSelectedSocialCategory(cat);
                              setSelectedSocialSubcategory('All');
                              setSelectedSubmenuState('');
                            }
                          }}
                          className={`w-full text-left px-3.5 py-2.5 rounded-2xl text-[13px] font-bold transition-all flex items-center justify-between border cursor-pointer ${
                            isSelected
                              ? 'bg-[#025afc] text-white border-[#025afc] shadow-xs'
                              : 'bg-slate-50 text-slate-700 border-slate-100 hover:bg-slate-100'
                          }`}
                        >
                          <span className="truncate">{cat === 'All' ? 'All Social Services' : cat}</span>
                          <span className="flex items-center gap-1.5 shrink-0">
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${isSelected ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'}`}>
                              {catCount}
                            </span>
                            {cat !== 'All' && inlineSubs.length > 0 && (
                              <FiChevronDown className={`w-3.5 h-3.5 transition-transform ${isSelected ? 'rotate-180 text-white' : 'text-slate-400'}`} />
                            )}
                          </span>
                        </button>

                        {/* Expandable Subcategories Dropdown right under clicked Social Category */}
                        {isSelected && cat !== 'All' && inlineSubs.length > 0 && (
                          <div className="pl-3 pr-1 py-1 space-y-1 border-l-2 border-[#025afc]/30 ml-3">
                            <button
                              type="button"
                              onClick={() => setSelectedSocialSubcategory('All')}
                              className={`w-full text-left px-3 py-1.5 rounded-xl text-[12px] font-bold border cursor-pointer transition ${
                                selectedSocialSubcategory === 'All'
                                  ? 'bg-[#07152F] text-white border-[#07152F]'
                                  : 'bg-white text-slate-600 border-slate-200/80 hover:bg-blue-50'
                              }`}
                            >
                              All {cat}
                            </button>
                            {inlineSubs.map((subName) => {
                              const isSubActive = createSlug(selectedSocialSubcategory) === createSlug(subName);
                              return (
                                <button
                                  key={subName}
                                  type="button"
                                  onClick={() => setSelectedSocialSubcategory(subName)}
                                  className={`w-full text-left px-3 py-1.5 rounded-xl text-[12px] font-bold border cursor-pointer transition ${
                                    isSubActive
                                      ? 'bg-[#07152F] text-white border-[#07152F]'
                                      : 'bg-white text-slate-600 border-slate-200/80 hover:bg-blue-50'
                                  }`}
                                >
                                  {subName}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  }

                  const isSelected = activeCategory === cat;

                  // Calculate exact matching count across catalog category & navigation menu
                  const catCount = cat === 'All'
                    ? pool.length
                    : pool.filter(p => {
                      const matchesDirectCat = createSlug(p.category) === catSlug || createSlug(getCanonicalCategory(p.category)) === catSlug;
                      if (matchesDirectCat) return true;
                      const pMenuId = p.navigationMenuId || p.headerMenuId;
                      const pMenuTitle = p.navigationMenuTitle || p.headerMenuTitle;
                      if (pMenuId || pMenuTitle) {
                        return p.showInNavigation !== false && (
                          createSlug(pMenuTitle || pMenuId) === catSlug
                        );
                      }
                      return false;
                    }).length;

                  return (
                    <button
                      key={cat}
                      onClick={() => setActiveCategory(cat)}
                      className={`w-full text-left px-3.5 py-2.5 rounded-2xl text-[13px] font-bold transition-all flex items-center justify-between border cursor-pointer ${isSelected
                        ? 'bg-[#025afc] text-white border-[#025afc] shadow-xs'
                        : 'bg-slate-50 text-slate-700 border-slate-100 hover:bg-slate-100'
                        }`}
                    >
                      <span>{cat}</span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${isSelected ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
                        }`}>
                        {catCount}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Subcategories Filter Card (Print Catalog only; Social Mode uses inline expandable dropdown above) */}
            {!isSocialMediaContext && availableSubcategories.length > 0 && (
              <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs space-y-3">
                <h3 className="font-bold text-xs uppercase tracking-wider text-slate-400 flex items-center justify-between border-b border-slate-100 pb-2.5">
                  <span>Subcategories</span>
                </h3>
                <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1 custom-scrollbar">
                  {['All', ...availableSubcategories].map((sub) => {
                    const subSlug = sub === 'All' ? 'All' : createSlug(sub);
                    const subObj = activeNavMenu?.items?.find(i => createSlug(i.name) === subSlug || (i.id && i.id === sub));
                    const isSelected = selectedSubcategory === subSlug || selectedSubcategory === sub || (subObj && selectedSubmenu === subObj.id);
                    return (
                      <button
                        key={sub}
                        onClick={() => handleSelectSubcategory(sub)}
                        className={`w-full text-left px-3 py-2 rounded-xl text-[12px] font-bold transition border cursor-pointer ${isSelected
                          ? 'bg-[#07152F] text-white border-[#07152F]'
                          : 'bg-slate-50 text-slate-600 border-slate-100 hover:bg-slate-100'
                          }`}
                      >
                        {sub}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Price Filter Slider Card */}
            <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs space-y-3">
              <h3 className="font-bold text-xs uppercase tracking-wider text-slate-400 flex items-center justify-between border-b border-slate-100 pb-2.5">
                <span>Price Range (₹)</span>
                <span className="text-[11px] font-bold text-[#025afc]">₹{minPrice} - ₹{maxPrice}+</span>
              </h3>
              <input
                type="range"
                min="0"
                max="25000"
                step="500"
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full accent-[#025afc] cursor-pointer"
              />
              <div className="flex justify-between text-[11px] font-bold text-slate-500">
                <span>₹0</span>
                <span>₹25,000+</span>
              </div>
            </div>

            {/* Finishes Filter Card (Print Catalog only — hidden in Social Media Mode) */}
            {!isSocialMediaContext && (
              <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs space-y-3">
                <h3 className="font-bold text-xs uppercase tracking-wider text-slate-400 border-b border-slate-100 pb-2.5">
                  Finishing Effects
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {finishes.map((f) => {
                    const isSelected = selectedFinish === f;
                    return (
                      <button
                        key={f}
                        onClick={() => setSelectedFinish(f)}
                        className={`px-3 py-1 rounded-full text-[11px] font-bold border transition cursor-pointer ${isSelected
                          ? 'bg-[#025afc] text-white border-[#025afc]'
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-slate-300'
                          }`}
                      >
                        {f}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

          </div>

          {/* RIGHT COLUMN: PRODUCTS GRID (9 cols) */}
          <div className="lg:col-span-9 space-y-6">

            {loadingProducts ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80 shadow-xs space-y-4 max-w-lg mx-auto">
                <div className="flex justify-center mb-4">
                  <div className="w-10 h-10 border-4 border-blue-200 border-t-[#025afc] rounded-full animate-spin"></div>
                </div>
                <h3 className="text-lg font-bold text-slate-900">Loading Products...</h3>
                <p className="text-slate-500 text-xs font-medium">Please wait while we fetch the latest catalog.</p>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80 shadow-xs space-y-4 max-w-lg mx-auto">
                <div className="w-16 h-16 rounded-full bg-blue-50 text-[#025afc] flex items-center justify-center mx-auto text-2xl">
                  <FiShoppingBag />
                </div>
                <h3 className="text-lg font-bold text-slate-900">
                  {isSocialMediaContext ? 'No Matching Social Media Services' : 'No Products Listed'}
                </h3>
                <p className="text-slate-500 text-xs font-medium">
                  {isSocialMediaContext
                    ? 'No services are currently assigned to this specific filter. Browse all available Social Media & Digital services below.'
                    : 'There are currently no products matching your active filters.'}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  {isSocialMediaContext && (
                    <button
                      onClick={resetSocialFilters}
                      className="px-6 py-3 rounded-2xl bg-[#025afc] text-white font-bold text-xs uppercase tracking-wider hover:bg-blue-700 transition cursor-pointer border-none shadow-md"
                    >
                      View All Social Services ({pool.filter((p) => p.isSocialService).length})
                    </button>
                  )}
                  <button
                    onClick={clearAllFilters}
                    className="px-6 py-3 rounded-2xl bg-[#07152F] text-white font-bold text-xs uppercase tracking-wider hover:bg-slate-800 transition cursor-pointer border-none shadow-md"
                  >
                    {isSocialMediaContext ? 'View Full Print & Digital Catalog' : 'Reset All Filters & View Full Catalog'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
                {filteredProducts.map((prod) => {
                  const isSaved = isInWishlist(prod.id);
                  const prodImage = (prod.images && prod.images[0]) || prod.image || 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?q=80&w=800';
                  const rawStartingPrice = prod.basePrice ?? prod.price ?? prod.tieredPricing?.[0]?.pricePerUnit ?? 0;
                  const startingPrice = Math.max(0, Number(rawStartingPrice) || 0);
                  const prodUnit = prod.unit || 'pcs';
                  const unitSingular = prodUnit === 'pcs' ? 'pc' : prodUnit.replace(/s$/, '');
                  const subLabel = prod.subcategory || prod.navigationSubmenuTitle || prod.headerSubmenuTitle || '';

                  return (
                    <div
                      key={prod.id}
                      className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-xs hover:shadow-lg hover:border-blue-200 transition-all duration-300 flex flex-col h-full group"
                    >
                      {/* Image Stage */}
                      <div
                        onClick={() => setSelectedProduct(prod)}
                        className="aspect-[4/3] w-full bg-slate-100 relative overflow-hidden cursor-pointer shrink-0"
                      >
                        <img
                          src={prodImage}
                          alt={prod.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                        />

                        {/* Category Tag */}
                        <div className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-white/95 backdrop-blur-xs text-[#025afc] font-bold text-[10px] uppercase tracking-wider border border-slate-200/80 shadow-2xs max-w-[60%] truncate">
                          {getCanonicalCategory(prod.category)}
                        </div>

                        {/* Starting Price Badge */}
                        <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#07152F]/90 backdrop-blur-xs text-white font-bold text-[11px] border border-white/20 shadow-2xs flex items-center gap-1.5">
                          {prod.isSocialService && prod.discountSavings > 0 && prod.discountValue > 0 && (
                            <span className="px-1.5 py-0.5 rounded bg-emerald-500 text-white text-[9.5px] font-extrabold">
                              {prod.discountType === 'flat' ? `₹${prod.discountValue} OFF` : `${prod.discountValue}% OFF`}
                            </span>
                          )}
                          <span>
                            {prod.isSocialService
                              ? `${(prod.pricePrefix || 'Starting at').replace(/\s+at$/i, '')} ₹${startingPrice}`
                              : `From ₹${startingPrice}`}
                          </span>
                        </div>

                        {/* Wishlist Toggle Button */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleWishlist(prod);
                          }}
                          className={`absolute bottom-3 right-3 w-8.5 h-8.5 rounded-full bg-white/95 backdrop-blur-xs shadow-md flex items-center justify-center transition border-none cursor-pointer hover:scale-110 ${isSaved ? 'text-rose-600' : 'text-slate-400 hover:text-rose-600'
                            }`}
                          title="Add to Wishlist"
                        >
                          <FiHeart className={`w-4 h-4 ${isSaved ? 'fill-rose-600 text-rose-600' : ''}`} />
                        </button>
                      </div>

                      {/* Product Info & Action Bar */}
                      <div className="p-3.5 sm:p-4 flex flex-col flex-1 justify-between gap-2.5">
                        <div className="space-y-1.5">
                          <h3
                            onClick={() => setSelectedProduct(prod)}
                            className="font-bold text-[15px] text-[#0B1633] leading-tight line-clamp-2 group-hover:text-[#025afc] transition-colors cursor-pointer me-2"
                          >
                            {prod.title}
                          </h3>

                          {/* Category / Subcategory Pills */}
                          <div className="flex flex-wrap items-center gap-1.5 text-[10.5px] font-bold">
                            {subLabel ? (
                              <span className="px-2.5 py-0.5 rounded-md bg-blue-50 text-[#025afc] border border-blue-100 truncate max-w-full">
                                {subLabel}
                              </span>
                            ) : (
                              <span className="px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-600 border border-slate-200/80 truncate max-w-full">
                                {getCanonicalCategory(prod.category)}
                              </span>
                            )}
                            {prod.finish && (
                              <span className="px-2.5 py-0.5 rounded-md bg-purple-50 text-purple-700 border border-purple-100 truncate max-w-full">
                                {prod.finish}
                              </span>
                            )}
                          </div>

                          {/* Starting Price Row */}
                          <div className="pt-0.5 flex items-baseline justify-between gap-2">
                            <div className="flex items-baseline gap-1.5 flex-wrap">
                              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                                {prod.isSocialService ? (prod.pricePrefix || 'Starting at') : 'Starting'}
                              </span>
                              <span className="text-lg font-bold text-[#025afc]">₹{startingPrice}</span>
                              {prod.isSocialService && prod.discountSavings > 0 && Number(prod.originalPrice) > startingPrice && (
                                <span className="text-xs font-semibold text-slate-400 line-through">
                                  ₹{Number(prod.originalPrice)}
                                </span>
                              )}
                              <span className="text-[11.5px] font-semibold text-slate-500">
                                {prod.isSocialService ? (prod.priceUnitLabel || `/${unitSingular}`) : `/${unitSingular}`}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Action Bar */}
                        <div className="border-t border-slate-100">
                          <button
                            type="button"
                            onClick={() => setSelectedProduct(prod)}
                            className="w-full py-2.5 px-4 rounded-xl bg-[#07152F] hover:bg-[#025afc] text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors border-none cursor-pointer shadow-xs"
                          >
                            {prod.isSocialService ? 'View & Order' : 'Configure & Buy'} <FiArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                    </div>
                  );
                })}
              </div>
            )}

          </div>

        </div>
      </div>

      {/* Dedicated Social Media & Digital Services Booking Popup */}
      <SocialServiceModal
        service={activeSocialModal}
        onClose={() => {
          setActiveSocialModal(null);
          if (getSearchParams().get('slug') && setCurrentPage) {
            setCurrentPage('products', {
              category: activeCategory !== 'All' ? activeCategory : '',
              menu: activeMenu || '',
              view: isSocialMediaContext ? 'social' : ''
            }, '#catalog');
          }
        }}
      />

    </div>
  )
}
