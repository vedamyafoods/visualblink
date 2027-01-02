/**
 * Unified SEO-friendly path URL builder and backward-compatible parser.
 * Converts internal page/category/submenu/slug navigation into clean paths like:
 * - /business-cards/standard-cards
 * - /product/textured-visiting-card
 * - /templates/packaging-template
 * - /blog/article-slug
 * - /our-works
 * - /growth-plans
 */

export const createSeoSlug = (str) =>
  (str || '')
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

export const RESERVED_PAGE_SLUGS = new Set([
  'admin',
  'products',
  'product',
  'growth-plans',
  'social-media-growth',
  'social-services',
  'services',
  'templates',
  'about',
  'contact',
  'track',
  'track-order',
  'help',
  'blog',
  'our-works',
  'cart',
  'checkout',
  'order-success',
  'payment-pending',
  'payment-failed',
  'orders',
  'order-details',
  'quote',
  'login',
  'signup',
  'verify-otp',
  'account',
  'privacy-policy',
  'terms-conditions',
  'terms-and-conditions'
]);

/**
 * Resolves a human-friendly URL path slug for menu/category without leaking random IDs like nav_179...
 */
function pickCleanMenuSlug(extraParams = {}) {
  const rawCat = extraParams.category && extraParams.category !== 'All' ? extraParams.category : '';
  const rawMenu = extraParams.menu && extraParams.menu !== 'All' ? extraParams.menu : '';

  if (rawMenu && !/^nav_/i.test(rawMenu) && !/^cat_/i.test(rawMenu)) {
    return createSeoSlug(rawMenu);
  }
  if (rawCat) {
    return createSeoSlug(rawCat);
  }
  return createSeoSlug(rawMenu);
}

/**
 * Builds clean SEO path URL + optional minimal query params (like search or orderId) + hash
 */
export function buildSeoUrl(page, extraParams = {}, fragment = '') {
  const cleanPage = page || 'home';
  let pathname = '/';
  const searchParams = new URLSearchParams();

  if (cleanPage === 'home') {
    pathname = '/';
  } else if (cleanPage === 'admin') {
    pathname = '/admin';
    if (extraParams.tab) searchParams.set('tab', extraParams.tab);
  } else if (cleanPage === 'products') {
    if (extraParams.slug || extraParams.product || extraParams.sku) {
      const prodSlug = createSeoSlug(extraParams.slug || extraParams.product || extraParams.sku);
      pathname = `/product/${prodSlug}`;
    } else if (extraParams.view === 'social') {
      const subSlug = createSeoSlug(
        (extraParams.subcategory && extraParams.subcategory !== 'All' ? extraParams.subcategory : '') ||
        (extraParams.submenu && extraParams.submenu !== 'All' ? extraParams.submenu : '')
      );
      pathname = subSlug ? `/social-services/${subSlug}` : '/social-services';
    } else {
      const menuSlug = pickCleanMenuSlug(extraParams);
      const subSlug = createSeoSlug(
        (extraParams.subcategory && extraParams.subcategory !== 'All' ? extraParams.subcategory : '') ||
        (extraParams.submenu && extraParams.submenu !== 'All' ? extraParams.submenu : '')
      );

      if (menuSlug && subSlug && menuSlug !== 'all' && subSlug !== 'all') {
        pathname = `/${menuSlug}/${subSlug}`;
      } else if (menuSlug && menuSlug !== 'all') {
        pathname = `/${menuSlug}`;
      } else {
        pathname = '/products';
      }
    }
    if (extraParams.search) {
      searchParams.set('search', extraParams.search);
    }
  } else if (cleanPage === 'templates') {
    pathname = extraParams.slug ? `/templates/${createSeoSlug(extraParams.slug)}` : '/templates';
  } else if (cleanPage === 'blog') {
    pathname = extraParams.slug ? `/blog/${createSeoSlug(extraParams.slug)}` : '/blog';
  } else if (cleanPage === 'track') {
    pathname = '/track-order';
    if (extraParams.orderId) searchParams.set('orderId', extraParams.orderId);
  } else if (cleanPage === 'order-details') {
    const oid = extraParams.id || extraParams.orderId;
    pathname = oid ? `/order-details/${encodeURIComponent(oid)}` : '/order-details';
  } else if (cleanPage === 'order-success') {
    pathname = extraParams.orderId ? `/order-success/${encodeURIComponent(extraParams.orderId)}` : '/order-success';
  } else if (cleanPage === 'terms-and-conditions' || cleanPage === 'terms-conditions') {
    pathname = '/terms-conditions';
  } else {
    pathname = `/${createSeoSlug(cleanPage)}`;
    Object.entries(extraParams).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') {
        searchParams.set(k, v);
      }
    });
  }

  const query = searchParams.toString();
  const hash = fragment ? (fragment.startsWith('#') ? fragment : `#${fragment}`) : '';
  return `${pathname}${query ? `?${query}` : ''}${hash}`;
}

/**
 * Parses clean path URLs AND legacy query-param URLs into normalized routing state.
 */
export function parseLocationRoute(loc = typeof window !== 'undefined' ? window.location : { pathname: '/', search: '' }) {
  const sp = new URLSearchParams(loc.search || '');
  const path = (loc.pathname || '/').replace(/\/+$/, '') || '/';
  const segments = path.split('/').filter(Boolean);
  const seg0 = (segments[0] || '').toLowerCase();
  const seg1 = segments[1] || '';

  const legacyPage = sp.get('page');
  const base = {
    page: 'home',
    menu: sp.get('menu') || sp.get('navMenu') || '',
    submenu: sp.get('submenu') || sp.get('navSubmenu') || '',
    category: sp.get('category') || 'All',
    subcategory: sp.get('subcategory') || 'All',
    slug: sp.get('slug') || sp.get('product') || sp.get('sku') || '',
    view: sp.get('view') || '',
    search: sp.get('search') || '',
    orderId: sp.get('orderId') || sp.get('id') || '',
    tab: sp.get('tab') || ''
  };

  // Legacy ?page=... handling for backward compatibility
  if (legacyPage) {
    return {
      ...base,
      page: legacyPage === 'home' ? 'home' : legacyPage
    };
  }

  if (path === '/') {
    return base;
  }

  if (seg0 === 'admin') {
    return { ...base, page: 'admin', tab: base.tab || seg1 || 'dashboard' };
  }

  if (seg0 === 'payment-success' || (seg0 === 'payment' && seg1.toLowerCase() === 'success')) {
    return { ...base, page: 'order-success' };
  }
  if (seg0 === 'payment-failed' || (seg0 === 'payment' && seg1.toLowerCase() === 'failed')) {
    return { ...base, page: 'payment-failed' };
  }
  if (seg0 === 'payment-pending' || (seg0 === 'payment' && seg1.toLowerCase() === 'pending')) {
    return { ...base, page: 'payment-pending' };
  }

  if (seg0 === 'product' && seg1) {
    return { ...base, page: 'products', slug: seg1 };
  }

  if (seg0 === 'social-services') {
    return {
      ...base,
      page: 'products',
      view: 'social',
      category: 'Social Media Marketing',
      submenu: seg1 || base.submenu,
      subcategory: seg1 || base.subcategory
    };
  }

  if (seg0 === 'templates') {
    return { ...base, page: 'templates', slug: seg1 || base.slug };
  }

  if (seg0 === 'blog') {
    return { ...base, page: 'blog', slug: seg1 || base.slug };
  }

  if (seg0 === 'track-order' || seg0 === 'track') {
    return { ...base, page: 'track', orderId: base.orderId || seg1 };
  }

  if (seg0 === 'order-details') {
    return { ...base, page: 'order-details', orderId: base.orderId || seg1 };
  }

  if (seg0 === 'order-success') {
    return { ...base, page: 'order-success', orderId: base.orderId || seg1 };
  }

  if (seg0 === 'growth-plans' || seg0 === 'social-media-growth') {
    return { ...base, page: 'growth-plans' };
  }

  if (seg0 === 'terms-and-conditions' || seg0 === 'terms-conditions') {
    return { ...base, page: 'terms-conditions' };
  }

  if (seg0 === 'products') {
    return { ...base, page: 'products' };
  }

  if (RESERVED_PAGE_SLUGS.has(seg0)) {
    return { ...base, page: seg0 };
  }

  // Non-reserved 1-segment (/business-cards) or 2-segment (/business-cards/standard-cards) catalog path!
  return {
    ...base,
    page: 'products',
    menu: base.menu || seg0,
    category: base.category !== 'All' ? base.category : seg0,
    submenu: base.submenu || seg1 || '',
    subcategory: base.subcategory !== 'All' ? base.subcategory : (seg1 || 'All')
  };
}
