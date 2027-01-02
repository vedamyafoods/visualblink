
import { useState, useEffect, useRef } from 'react'
import {
  FiMenu,
  FiX,
  FiShoppingBag,
  FiUser,
  FiChevronDown,
  FiChevronLeft,
  FiChevronRight,
  FiSearch,
  FiArrowRight,
  FiTruck,
  FiPenTool,
  FiPrinter,
  FiTrendingUp,
  FiVideo,
  FiMonitor,
  FiBarChart2,
  FiGrid,
  FiGift,
  FiCreditCard,
  FiMail,
  FiBriefcase,
  FiZap,
  FiShare2,
  FiFilm,
  FiGlobe,
  FiMessageCircle,
  FiLayout,
  FiImage
} from 'react-icons/fi'

import {
  FaInstagram,
  FaWhatsapp,
  FaGoogle,
  FaMeta
} from 'react-icons/fa6'

import { useAuth } from '../../context/AuthContext'
import { SearchModal } from '../common/SearchModal'

import {
  subscribeToMegamenuCategories,
  subscribeToHeaderNavConfig,
  DEFAULT_MEGAMENU_CATEGORIES,
  DEFAULT_HEADER_NAV_CONFIG
} from '../../services/firebase'

import { BRANDING } from '../../config/branding'
import { parseLocationRoute, createSeoSlug } from '../../utils/seoRouting'
import { openWhatsApp } from '../../utils/whatsapp'


// ================= SLUG GENERATOR =================

const createSlug = (str) =>
  (str || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')


// ================= ICON COMPONENTS =================

const ICON_COMPONENTS = {
  FiPenTool,
  FiPrinter,
  FiTrendingUp,
  FiVideo,
  FiMonitor,
  FiBarChart2,
  FiGrid,
  FiGift,
  FiCreditCard,
  FiShoppingBag,
  FiMail,
  FiBriefcase,
  FiShare2
}


// ================= CATEGORY VISUALS =================

const getCategoryVisual = (catData) => {
  const title = (catData?.title || '').toLowerCase()
  const iconName = catData?.iconName

  if (title.includes('design')) {
    return {
      Icon: FiPenTool,
      bg: 'bg-blue-50',
      text: 'text-blue-600'
    }
  }

  if (title.includes('print')) {
    return {
      Icon: FiPrinter,
      bg: 'bg-purple-50',
      text: 'text-purple-600'
    }
  }

  if (title.includes('social')) {
    return {
      Icon: FiShare2,
      bg: 'bg-pink-50',
      text: 'text-pink-600'
    }
  }

  if (title.includes('market') || title.includes('digital')) {
    return {
      Icon: FiTrendingUp,
      bg: 'bg-amber-50',
      text: 'text-amber-600'
    }
  }

  if (
    title.includes('video') ||
    title.includes('reel') ||
    title.includes('ai')
  ) {
    return {
      Icon: FiVideo,
      bg: 'bg-rose-50',
      text: 'text-rose-600'
    }
  }

  if (title.includes('web') || title.includes('setup')) {
    return {
      Icon: FiMonitor,
      bg: 'bg-cyan-50',
      text: 'text-cyan-600'
    }
  }

  if (
    title.includes('package') ||
    title.includes('growth') ||
    title.includes('kit')
  ) {
    return {
      Icon: FiBarChart2,
      bg: 'bg-emerald-50',
      text: 'text-emerald-600'
    }
  }

  if (title.includes('plan') || title.includes('build')) {
    return {
      Icon: FiGrid,
      bg: 'bg-violet-50',
      text: 'text-violet-600'
    }
  }

  if (title.includes('offer') || title.includes('deal')) {
    return {
      Icon: FiGift,
      bg: 'bg-rose-50',
      text: 'text-rose-500'
    }
  }

  if (title.includes('card')) {
    return {
      Icon: FiCreditCard,
      bg: 'bg-indigo-50',
      text: 'text-indigo-600'
    }
  }

  if (title.includes('apparel')) {
    return {
      Icon: FiShoppingBag,
      bg: 'bg-teal-50',
      text: 'text-teal-600'
    }
  }

  if (title.includes('gift')) {
    return {
      Icon: FiGift,
      bg: 'bg-amber-50',
      text: 'text-amber-600'
    }
  }

  if (title.includes('invitation')) {
    return {
      Icon: FiMail,
      bg: 'bg-pink-50',
      text: 'text-pink-600'
    }
  }

  if (title.includes('corporate')) {
    return {
      Icon: FiBriefcase,
      bg: 'bg-sky-50',
      text: 'text-sky-600'
    }
  }

  const FallbackIcon =
    (iconName && ICON_COMPONENTS[iconName]) || FiGrid

  return {
    Icon: FallbackIcon,
    bg: 'bg-blue-50',
    text: 'text-[#025afc]'
  }
}


// ================= POPULAR SERVICES =================

const POPULAR_SERVICES = [
  {
    id: 'social-media-design',
    label: 'Social Media Design',
    menu: 'designing',
    submenu: 'social-media-design',
    category: 'Designing',
    subcategory: 'social-media-design',
    Icon: FaInstagram,
    iconColor: 'text-pink-600'
  },
  {
    id: 'reel-editing',
    label: 'Reel Editing',
    menu: 'video-ai-studio',
    submenu: 'reel-editing',
    category: 'Video & AI Studio',
    subcategory: 'reel-editing',
    Icon: FiFilm,
    iconColor: 'text-purple-600'
  },
  {
    id: 'google-business',
    label: 'Google Business',
    menu: 'digital-marketing',
    submenu: 'google-business',
    category: 'Digital Marketing',
    subcategory: 'google-business',
    Icon: FaGoogle,
    iconColor: 'text-blue-600'
  },
  {
    id: 'whatsapp-marketing',
    label: 'WhatsApp Marketing',
    menu: 'digital-marketing',
    submenu: 'whatsapp-marketing',
    category: 'Digital Marketing',
    subcategory: 'whatsapp-marketing',
    Icon: FaWhatsapp,
    iconColor: 'text-emerald-600'
  },
  {
    id: 'meta-ads',
    label: 'Meta Ads',
    menu: 'digital-marketing',
    submenu: 'meta-ads',
    category: 'Digital Marketing',
    subcategory: 'meta-ads',
    Icon: FaMeta,
    iconColor: 'text-[#025afc]'
  },
  {
    id: 'website-development',
    label: 'Website Development',
    menu: 'website-business-setup',
    submenu: 'website-development',
    category: 'Website & Business Setup',
    subcategory: 'website-development',
    Icon: FiGlobe,
    iconColor: 'text-cyan-600'
  },
  {
    id: 'business-growth-kit',
    label: 'Business Software Development',
    menu: 'business-packages',
    submenu: 'business-growth-kit',
    category: 'Business Packages',
    subcategory: 'business-growth-kit',
    Icon: FiTrendingUp,
    iconColor: 'text-rose-500'
  }
]


// ================= NAVBAR COMPONENT =================

export function Navbar({ currentPage, setCurrentPage }) {

  const { cartItems, currentUser, logout } = useAuth()

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [mobileSearchQuery, setMobileSearchQuery] = useState('')

  const [liveMegamenuCats, setLiveMegamenuCats] =
    useState(DEFAULT_MEGAMENU_CATEGORIES)

  const [headerNavConfig, setHeaderNavConfig] =
    useState(DEFAULT_HEADER_NAV_CONFIG)

  const [openMobileSubcat, setOpenMobileSubcat] = useState(null)

  const [hoveredDropdown, setHoveredDropdown] = useState(null)

  // NEW: Popular Services Dropdown State
  const [popularServicesOpen, setPopularServicesOpen] = useState(false)
  const [activeRoute, setActiveRoute] = useState(() => parseLocationRoute(window.location))

  const closeTimeoutRef = useRef(null)
  const headerRef = useRef(null)
  const popularScrollRef = useRef(null)

  const scrollPopularServices = (direction) => {
    const el = popularScrollRef.current
    if (!el) return
    const step = Math.max(200, Math.round(el.clientWidth * 0.65))
    el.scrollBy({ left: direction * step, behavior: 'smooth' })
  }


  // ================= FIREBASE SUBSCRIPTION =================

  useEffect(() => {
    const unsubscribe = subscribeToMegamenuCategories((cats) => {
      if (cats && Array.isArray(cats) && cats.length > 0) {
        setLiveMegamenuCats(cats)
      }
    })

    const unsubHeaderCfg = subscribeToHeaderNavConfig((cfg) => {
      if (cfg) {
        setHeaderNavConfig(cfg)
      }
    })

    return () => {
      unsubscribe()
      unsubHeaderCfg()
    }
  }, [])


  // ================= SCROLL & ROUTE SYNC =================

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20)
    }

    const syncRoute = () => {
      setActiveRoute(parseLocationRoute(window.location))
    }

    window.addEventListener('scroll', handleScroll, {
      passive: true
    })
    window.addEventListener('popstate', syncRoute)
    window.addEventListener('urlchange', syncRoute)

    return () => {
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('popstate', syncRoute)
      window.removeEventListener('urlchange', syncRoute)
    }
  }, [])


  // ================= NAVIGATION HANDLERS =================

  const handleLinkClick = (
    pageId,
    extraParams = {},
    fragment = ''
  ) => {
    if (typeof setCurrentPage === 'function') {
      setCurrentPage(pageId, extraParams, fragment)
    }

    setHoveredDropdown(null)
    setMobileMenuOpen(false)
    setPopularServicesOpen(false)
  }


  const handleCategoryClick = (catData) => {
    const catName = catData.title
    const catId = catData.id || createSlug(catName)

    if (catData.targetPage === 'quote') {
      handleLinkClick('quote')
      return
    }

    if (
      catData.navSlot === 'highlight' ||
      catId === 'social-media-marketing' ||
      (catName || '').toLowerCase().includes('growth studio')
    ) {
      handleLinkClick('growth-plans')
      return
    }

    handleLinkClick(
      'products',
      {
        menu: catId,
        category: catData.categoryQuery || catName
      },
      '#catalog'
    )
  }


  const handlePopularServiceClick = (srv) => {
    handleLinkClick(
      'products',
      {
        menu: srv.menu,
        submenu: srv.submenu,
        category: srv.category,
        subcategory: srv.subcategory,
        view: 'social'
      },
      '#catalog'
    )
  }


  // ================= MOBILE SEARCH =================

  const handleMobileSearch = (e) => {
    e.preventDefault()

    const query = mobileSearchQuery.trim()
    if (!query) return

    handleLinkClick(
      'products',
      { search: query },
      '#catalog'
    )

    setMobileSearchQuery('')
  }


  // ================= DESKTOP DROPDOWN HANDLERS =================

  const scheduleCloseDropdown = () => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current)
    }

    closeTimeoutRef.current = setTimeout(() => {
      setHoveredDropdown(null)
    }, 140)
  }


  const cancelCloseDropdown = () => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current)
      closeTimeoutRef.current = null
    }
  }


  const handleItemMouseEnter = (e, catData, opts = {}) => {
    cancelCloseDropdown()

    const isMoreMenu = Boolean(opts.isMoreMenu)
    const subItems = catData?.items || []

    if (!isMoreMenu && subItems.length === 0) {
      setHoveredDropdown(null)
      return
    }

    const rect = e.currentTarget.getBoundingClientRect()

    const headerRect = headerRef.current
      ? headerRef.current.getBoundingClientRect()
      : { left: 0, top: 0 }

    const dropdownWidth = isMoreMenu ? 420 : 256

    const rawLeft = rect.left - headerRect.left

    const maxLeft = Math.max(
      8,
      (headerRect.width || window.innerWidth) -
      dropdownWidth - 16
    )

    setHoveredDropdown({
      catData,
      isMoreMenu,
      moreCategories: opts.moreCategories || [],
      left: Math.min(Math.max(8, rawLeft), maxLeft),
      top: rect.bottom - headerRect.top + 4
    })
  }

  // Resolve header slots cleanly using Admin-configured navSlot (with sensible default fallback)
  const resolveSlot = (cat) => {
    if (cat?.navSlot) return cat.navSlot
    const t = (cat?.title || '').toLowerCase()
    const id = (cat?.id || '').toLowerCase()
    if (t.includes('printing') || t === 'print' || t.includes('design') || t.includes('invit')) {
      return 'primary'
    }
    if (t.includes('social') || t.includes('digital marketing') || id === 'digital-marketing') {
      return 'highlight'
    }
    return 'more'
  }

  const primaryNavCats = liveMegamenuCats.filter((c) => resolveSlot(c) === 'primary')
  const moreNavCats = liveMegamenuCats.filter((c) => resolveSlot(c) === 'more')
  const highlightedNavCats = liveMegamenuCats.filter((c) => resolveSlot(c) === 'highlight')
  const showTemplatesLink = headerNavConfig?.showTemplatesLink !== false
  const templatesNavLabel = headerNavConfig?.templatesLabel || 'Templates'
  const moreNavLabel = headerNavConfig?.moreLabel || '& More'

  const activeMenuSlug = createSeoSlug(activeRoute?.menu || activeRoute?.category || '')
  const activeSubSlug = createSeoSlug(activeRoute?.subcategory || activeRoute?.submenu || '')

  const isPopularServiceActive = (srv) => {
    if (activeRoute?.page !== 'products') return false
    const targetSub = createSeoSlug(srv?.subcategory || srv?.submenu || srv?.id || '')
    return Boolean(targetSub && activeSubSlug && targetSub === activeSubSlug)
  }

  const isCatActive = (catData) => {
    if (!catData) return false
    const catIdSlug = createSeoSlug(catData.id || '')
    const catTitleSlug = createSeoSlug(catData.categoryQuery || catData.title || '')
    if (
      catData.navSlot === 'highlight' ||
      catIdSlug === 'social-media-marketing' ||
      catTitleSlug.includes('growth-studio')
    ) {
      return activeRoute?.page === 'growth-plans'
    }
    if (activeRoute?.page !== 'products' || activeRoute?.view === 'social') return false
    if (!activeMenuSlug || activeMenuSlug === 'all') return false
    return (
      activeMenuSlug === catIdSlug ||
      activeMenuSlug === catTitleSlug ||
      createSeoSlug(activeRoute?.category || '') === catTitleSlug
    )
  }

  const isSubItemActive = (catData, sub) => {
    if (!isCatActive(catData)) return false
    const sId = createSeoSlug(sub?.id || '')
    const sName = createSeoSlug(sub?.name || '')
    return Boolean(activeSubSlug && (activeSubSlug === sId || activeSubSlug === sName))
  }

  const isMoreActive = moreNavCats.some((c) => isCatActive(c))


  // ================= RENDER =================

  return (
    <header
      ref={headerRef}
      className="
        w-full max-w-full font-sans
        sticky top-0 z-50
        transition-all duration-300
        bg-white relative
      "
      onMouseLeave={scheduleCloseDropdown}
    >

      {/* ==========================================
          TOP PRIMARY HEADER BAR
      ========================================== */}

      <div
        className={`
          bg-white transition-all duration-300 border-b
          ${isScrolled
            ? 'shadow-md border-slate-200'
            : 'border-slate-200/80'
          }
        `}
      >

        <div className="
          max-w-[1440px] mx-auto
          px-3 sm:px-5 lg:px-6
          py-2 sm:py-2.5
          flex items-center justify-between
          gap-2 lg:gap-3 w-full
        ">

          {/* Brand Logo */}

          <button
            onClick={() => handleLinkClick('home')}
            className="
              flex items-center text-left
              border-none bg-transparent
              cursor-pointer shrink-0 group py-0.5
            "
            aria-label="VisualBlink Home"
          >
            <img
              src={BRANDING.logoUrl}
              alt={BRANDING.logoAlt}
              className="
                h-15 sm:h-15 lg:h-15 xl:h-18
                w-auto object-contain max-w-[120px] sm:max-w-[155px]
                transition-transform
                group-hover:scale-103
              "
            />
          </button>


          {/* Desktop Center Navigation */}

          <nav
            aria-label="Main navigation"
            className="
              hidden lg:flex flex-1 min-w-0
              items-center justify-center overflow-hidden px-1
            "
          >

            <div className="
              flex items-center gap-0.5 xl:gap-1.5 2xl:gap-2
              overflow-x-auto no-scrollbar
              max-w-full py-0.5
            ">

              {/* 1. Primary Categories: Printing, Designing, Invitations */}
              {primaryNavCats.map((catData, idx) => {

                const catName = catData.title
                const subItems = catData.items || []

                const { Icon, bg, text } =
                  getCategoryVisual(catData)

                const isHovered =
                  !hoveredDropdown?.isMoreMenu &&
                  hoveredDropdown?.catData?.id === catData.id &&
                  hoveredDropdown?.catData?.title === catName
                const isActive = isCatActive(catData)

                return (
                  <button
                    key={`${catData.id || idx}`}
                    type="button"
                    onMouseEnter={(e) =>
                      handleItemMouseEnter(e, catData)
                    }
                    onClick={() => handleCategoryClick(catData)}
                    className={`
                      group relative flex flex-col items-center justify-center
                      gap-1 px-2 xl:px-2.5 py-1.5
                      rounded-xl transition-all
                      border-none cursor-pointer shrink-0
                      ${isActive
                        ? 'bg-blue-50/90 ring-1 ring-[#025afc]/30 shadow-2xs'
                        : isHovered
                          ? 'bg-blue-50/70'
                          : 'bg-transparent hover:bg-slate-50'
                      }
                    `}
                  >

                    <span className={`
                      w-7.5 h-7.5 xl:w-8 xl:h-8 rounded-xl
                      ${isActive ? 'bg-[#025afc] text-white shadow-sm' : `${bg} ${text} shadow-2xs`}
                      flex items-center justify-center
                      transition-transform group-hover:scale-105
                    `}>
                      <Icon className="w-4 h-4" />
                    </span>

                    <span className={`
                      flex items-center gap-0.5
                      text-[11.5px] xl:text-[12.5px]
                      font-bold
                      leading-tight text-center whitespace-nowrap
                      ${isActive ? 'text-[#025afc]' : 'text-slate-800 group-hover:text-[#025afc]'}
                    `}>

                      <span>{catName}</span>

                      {subItems.length > 0 && (
                        <FiChevronDown
                          className={`
                            w-3.5 h-3.5 shrink-0
                            transition-transform
                            ${isHovered || isActive
                              ? 'rotate-180 text-[#025afc]'
                              : 'text-slate-400'
                            }
                          `}
                        />
                      )}

                    </span>

                    {isActive && (
                      <span className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-7 h-[2.5px] rounded-full bg-gradient-to-r from-[#05defd] via-[#025afc] to-[#6a32f0]" />
                    )}

                  </button>
                )
              })}

              {/* 2. "Templates" Link (Right Before "& More") */}
              {showTemplatesLink && (
                <button
                  type="button"
                  onMouseEnter={() => setHoveredDropdown(null)}
                  onClick={() => handleLinkClick('templates')}
                  className={`group relative flex flex-col items-center justify-center gap-1 px-2 xl:px-2.5 py-1.5 rounded-xl transition-all border-none cursor-pointer shrink-0 ${currentPage === 'templates'
                      ? 'bg-emerald-50/90 ring-1 ring-emerald-500/35 shadow-2xs'
                      : 'bg-transparent hover:bg-slate-50'
                    }`}
                >
                  <span className={`w-7.5 h-7.5 xl:w-8 xl:h-8 rounded-xl group-hover:scale-105 flex items-center justify-center transition-transform ${currentPage === 'templates' ? 'bg-emerald-600 text-white shadow-sm' : 'bg-emerald-50 text-emerald-600 shadow-2xs'}`}>
                    <FiLayout className="w-4 h-4" />
                  </span>
                  <span className={`flex items-center gap-1 text-[11.5px] xl:text-[12.5px] font-bold leading-tight whitespace-nowrap ${currentPage === 'templates' ? 'text-emerald-700' : 'text-slate-800 group-hover:text-emerald-600'}`}>
                    <span>{templatesNavLabel}</span>
                    <span className="px-1 py-0.2 rounded bg-emerald-100 text-emerald-700 text-[8.5px] font-extrabold uppercase">
                      CDR
                    </span>
                  </span>
                  {currentPage === 'templates' && (
                    <span className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-7 h-[2.5px] rounded-full bg-gradient-to-r from-emerald-400 to-teal-600" />
                  )}
                </button>
              )}

              {/* 2.5. "Our Works" Portfolio Showcase Link */}
              <button
                type="button"
                onMouseEnter={() => setHoveredDropdown(null)}
                onClick={() => handleLinkClick('our-works')}
                className={`group relative flex flex-col items-center justify-center gap-1 px-2 xl:px-2.5 py-1.5 rounded-xl transition-all border-none cursor-pointer shrink-0 ${currentPage === 'our-works'
                    ? 'bg-indigo-50/90 ring-1 ring-indigo-500/35 shadow-2xs'
                    : 'bg-transparent hover:bg-slate-50'
                  }`}
              >
                <span className={`w-7.5 h-7.5 xl:w-8 xl:h-8 rounded-xl group-hover:scale-105 flex items-center justify-center transition-transform ${currentPage === 'our-works' ? 'bg-indigo-600 text-white shadow-sm' : 'bg-indigo-50 text-indigo-600 shadow-2xs'}`}>
                  <FiImage className="w-4 h-4" />
                </span>
                <span className={`flex items-center gap-1 text-[11.5px] xl:text-[12.5px] font-bold leading-tight whitespace-nowrap ${currentPage === 'our-works' ? 'text-indigo-700' : 'text-slate-800 group-hover:text-indigo-600'}`}>
                  <span>Our Works</span>
                </span>
                {currentPage === 'our-works' && (
                  <span className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-7 h-[2.5px] rounded-full bg-gradient-to-r from-[#025afc] to-[#6a32f0]" />
                )}
              </button>

              {/* 3. "& More" Dropdown Trigger (Business Cards, Apparel, Gifts, Gift Sets, Corporate Gifting, etc.) */}
              {moreNavCats.length > 0 && (
                <button
                  type="button"
                  onMouseEnter={(e) =>
                    handleItemMouseEnter(
                      e,
                      { id: '__more__', title: moreNavLabel, items: moreNavCats },
                      { isMoreMenu: true, moreCategories: moreNavCats }
                    )
                  }
                  onClick={(e) =>
                    handleItemMouseEnter(
                      e,
                      { id: '__more__', title: moreNavLabel, items: moreNavCats },
                      { isMoreMenu: true, moreCategories: moreNavCats }
                    )
                  }
                  className={`
                    group relative flex flex-col items-center justify-center
                    gap-1 px-2 xl:px-2.5 py-1.5
                    rounded-xl transition-all
                    border-none cursor-pointer shrink-0
                    ${isMoreActive
                      ? 'bg-blue-50/90 ring-1 ring-[#025afc]/30 shadow-2xs'
                      : hoveredDropdown?.isMoreMenu
                        ? 'bg-blue-50/80'
                        : 'bg-transparent hover:bg-slate-50'
                    }
                  `}
                >
                  <span className={`w-7.5 h-7.5 xl:w-8 xl:h-8 rounded-xl flex items-center justify-center transition-transform group-hover:scale-105 ${isMoreActive ? 'bg-[#025afc] text-white shadow-sm' : 'bg-slate-100 text-slate-700 group-hover:bg-blue-100 group-hover:text-[#025afc] shadow-2xs'}`}>
                    <FiGrid className="w-4 h-4" />
                  </span>

                  <span className={`flex items-center gap-0.5 text-[11.5px] xl:text-[12.5px] font-bold leading-tight whitespace-nowrap ${isMoreActive || hoveredDropdown?.isMoreMenu ? 'text-[#025afc]' : 'text-slate-800 group-hover:text-[#025afc]'}`}>
                    <span>{moreNavLabel}</span>
                    <FiChevronDown
                      className={`w-3.5 h-3.5 shrink-0 transition-transform ${hoveredDropdown?.isMoreMenu || isMoreActive ? 'rotate-180 text-[#025afc]' : 'text-slate-500'}`}
                    />
                  </span>
                  {isMoreActive && (
                    <span className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-7 h-[2.5px] rounded-full bg-gradient-to-r from-[#05defd] via-[#025afc] to-[#6a32f0]" />
                  )}
                </button>
              )}

              {/* 4. Highlighted Standout Buttons Right After "& More" (e.g. Social Media Marketing) */}
              {highlightedNavCats.map((hlCat, hIdx) => {
                const isHlActive = isCatActive(hlCat)
                return (
                <button
                  key={`${hlCat.id || hIdx}`}
                  type="button"
                  onMouseEnter={(e) =>
                    handleItemMouseEnter(e, hlCat)
                  }
                  onClick={() => handleCategoryClick(hlCat)}
                  className={`
                    group relative flex items-center gap-1.5 xl:gap-2
                    px-2.5 xl:px-3 py-1.5 ml-0.5
                    rounded-2xl
                    transition-all duration-200 cursor-pointer shrink-0
                    ${isHlActive
                      ? 'bg-gradient-to-r from-[#025afc] via-[#6a32f0] to-pink-500 border border-transparent ring-2 ring-[#6a32f0]/35 shadow-md'
                      : 'bg-gradient-to-r from-[#025afc]/10 via-[#6a32f0]/10 to-pink-500/12 hover:from-[#025afc] hover:via-[#6a32f0] hover:to-pink-500 border border-[#6a32f0]/35 hover:border-transparent shadow-xs hover:shadow-md'
                    }
                  `}
                >
                  <span className={`
                    w-6.5 h-6.5 xl:w-7 xl:h-7 rounded-xl
                    text-white
                    flex items-center justify-center shrink-0 shadow-xs
                    ${isHlActive
                      ? 'bg-white/20'
                      : 'bg-gradient-to-br from-[#025afc] via-[#6a32f0] to-pink-500 group-hover:bg-white/20'
                    }
                  `}>
                    <FiTrendingUp className="w-3.5 h-3.5" />
                  </span>

                  <div className="text-left leading-tight">
                    <span className={`block text-[11.5px] xl:text-[12.5px] font-extrabold tracking-tight whitespace-nowrap ${isHlActive ? 'text-white' : 'text-[#4c1d95] group-hover:text-white'}`}>
                      {hlCat.title}
                    </span>
                    <span className={`inline-flex items-center gap-1 text-[9px] xl:text-[9.5px] font-extrabold uppercase tracking-wider whitespace-nowrap ${isHlActive ? 'text-white/95' : 'text-pink-600 group-hover:text-white/90'}`}>
                      <FiZap className="w-2.5 h-2.5 fill-current" /> {hlCat.highlightTag || hlCat.badge || 'Growth Studio'}
                    </span>
                  </div>
                </button>
                )
              })}

            </div>
          </nav>


          {/* Right Actions */}

          <div className="
            flex items-center
            gap-1.5 sm:gap-2 shrink-0
          ">

            {/* WhatsApp Consultation with Attention Popup Animation */}

            <button
              type="button"
              onClick={() =>
                openWhatsApp(
                  'Hello, I would like a free consultation regarding design & printing.'
                )
              }
              className="
                animate-designer-bounce relative overflow-hidden group
                bg-[#18b865] hover:bg-[#149e56]
                text-white inline-flex items-center justify-center
                gap-1 sm:gap-1.5 font-bold
                text-[11px] sm:text-[12px] xl:text-[12.5px]
                px-2.5 py-1.5 sm:px-3.5 sm:py-2 xl:px-4
                rounded-full shadow-sm hover:shadow-lg
                cursor-pointer border-none transition-all shrink-0
              "
              title="Get Free Consultation on WhatsApp"
            >
              <span className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/35 to-transparent animate-btn-sheen" />

              <span className="relative flex items-center justify-center shrink-0">
                <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-white animate-ping opacity-80" />
                <FaWhatsapp className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 relative z-10" />
              </span>

              <span className="sm:hidden whitespace-nowrap relative z-10">
                Designer
              </span>
              <span className="hidden sm:inline whitespace-nowrap relative z-10">
                Need a Designer ?
              </span>

            </button>


            {/* Search (hidden on <md since full-width mobile search bar renders right below) */}

            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              className="
                hidden md:flex w-9 h-9 rounded-xl
                bg-slate-100 hover:bg-blue-50
                text-slate-700 hover:text-[#025afc]
                transition cursor-pointer
                border border-slate-200/70
                items-center justify-center shrink-0
              "
              title="Search products & services..."
              aria-label="Search"
            >
              <FiSearch className="w-4 h-4" />
            </button>


            {/* Cart */}

            <button
              type="button"
              onClick={() => handleLinkClick('cart')}
              className="
                relative w-9 h-9 rounded-xl
                bg-slate-100 hover:bg-blue-50
                text-slate-700 hover:text-[#025afc]
                transition cursor-pointer
                border border-slate-200/70
                flex items-center justify-center shrink-0
              "
              title="Cart"
              aria-label="Shopping Cart"
            >

              <FiShoppingBag className="w-4 h-4" />

              {cartItems.length > 0 && (
                <span className="
                  absolute -top-1.5 -right-1.5
                  bg-[#025afc] text-white
                  font-bold text-[10px]
                  min-w-[18px] h-[18px] px-1
                  rounded-full flex items-center justify-center
                  shadow-xs
                ">
                  {cartItems.length}
                </span>
              )}

            </button>


            {/* Account */}

            <button
              type="button"
              onClick={() => handleLinkClick('account')}
              className="
                hidden sm:flex w-9 h-9 rounded-xl
                bg-slate-100 hover:bg-slate-200
                text-slate-800 transition cursor-pointer
                border border-slate-200/70
                items-center justify-center shrink-0
              "
              title="My Account"
              aria-label="Account"
            >
              <FiUser className="w-4 h-4" />
            </button>


            {/* Mobile Menu Toggle */}

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="
                lg:hidden w-9 h-9 rounded-xl
                bg-slate-100 hover:bg-slate-200
                text-[#0F172A] cursor-pointer
                transition-colors
                border border-slate-200/70
                flex items-center justify-center shrink-0
              "
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen
                ? <FiX className="w-5 h-5" />
                : <FiMenu className="w-5 h-5" />
              }
            </button>

          </div>
        </div>
      </div>


      {/* ==========================================
          MOBILE SEARCH BAR
          Visible only on mobile; placed below primary header
      ========================================== */}

      <div className="md:hidden bg-white px-4 py-3 border-b border-slate-200/80">
        <form
          onSubmit={handleMobileSearch}
          role="search"
          className="
            flex items-center w-full h-11
            rounded-xl overflow-hidden
            bg-[#F9FAFB]
            border border-slate-200
            focus-within:border-[#025afc]
            focus-within:ring-2 focus-within:ring-[#025afc]/10
            transition-all duration-200
          "
        >
          <input
            type="search"
            value={mobileSearchQuery}
            onChange={(e) => setMobileSearchQuery(e.target.value)}
            placeholder="Search for visiting cards, banners..."
            aria-label="Search products and services"
            className="
              flex-1 min-w-0 h-full px-3
              bg-transparent border-none outline-none
              text-[13px] text-[#0F172A]
              placeholder:text-slate-400
            "
          />

          <button
            type="submit"
            disabled={!mobileSearchQuery.trim()}
            className="btn-gradient inline-flex items-center justify-center font-bold text-[14.5px] px-7 py-3.5 rounded-full shadow-md cursor-pointer border-none gap-2 group"
          >
            <FiSearch className="w-4 h-4" />
            <span>Search</span>
          </button>
        </form>
      </div>


      {/* ==========================================
          DESKTOP FLOATING DROPDOWN
      ========================================== */}

      {hoveredDropdown &&
        (hoveredDropdown.isMoreMenu
          ? hoveredDropdown.moreCategories?.length > 0
          : hoveredDropdown.catData?.items?.length > 0) && (

          <div
            onMouseEnter={cancelCloseDropdown}
            onMouseLeave={scheduleCloseDropdown}
            style={{
              left: `${hoveredDropdown.left}px`,
              top: `${hoveredDropdown.top}px`
            }}
            className={`hidden lg:block absolute z-50 pt-1 ${hoveredDropdown.isMoreMenu ? 'w-[420px]' : 'w-64'}`}
          >

            {hoveredDropdown.isMoreMenu ? (
              <div className="bg-white border border-slate-200 rounded-2xl shadow-xl p-3 space-y-2">
                <div className="text-[10.5px] font-bold text-[#025afc] uppercase tracking-wider px-2 py-1 border-b border-slate-100 flex items-center justify-between">
                  <span>More Print &amp; Gifting Categories</span>
                  <span className="text-[10px] text-slate-400 font-semibold">
                    {hoveredDropdown.moreCategories.length} categories
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 max-h-[65vh] overflow-y-auto pr-0.5">
                  {hoveredDropdown.moreCategories.map((extraCat, cIdx) => {
                    const { Icon, bg, text } = getCategoryVisual(extraCat)
                    const extraSubItems = extraCat.items || []
                    const catId = extraCat.id || createSlug(extraCat.title)
                    const isExtraCatActive = isCatActive(extraCat)

                    return (
                      <div
                        key={catId || cIdx}
                        className={`rounded-xl border p-2.5 transition-colors space-y-1.5 ${isExtraCatActive ? 'border-[#025afc] bg-blue-50/70 ring-1 ring-[#025afc]/25' : 'border-slate-100 hover:border-blue-200 bg-slate-50/50 hover:bg-blue-50/40'}`}
                      >
                        <button
                          type="button"
                          onClick={() => handleCategoryClick(extraCat)}
                          className="w-full flex items-center gap-2 text-left bg-transparent border-none p-0 cursor-pointer group"
                        >
                          <span className={`w-7 h-7 rounded-lg ${isExtraCatActive ? 'bg-[#025afc] text-white' : `${bg} ${text}`} flex items-center justify-center shrink-0`}>
                            <Icon className="w-3.5 h-3.5" />
                          </span>
                          <span className={`text-[12.5px] font-bold truncate ${isExtraCatActive ? 'text-[#025afc]' : 'text-slate-800 group-hover:text-[#025afc]'}`}>
                            {extraCat.title}
                          </span>
                        </button>

                        {extraSubItems.length > 0 && (
                          <div className="flex flex-wrap gap-1 pl-9">
                            {extraSubItems.slice(0, 3).map((sub, sIdx) => {
                              const subId = sub.id || createSlug(sub.name)
                              const subActive = isSubItemActive(extraCat, sub)
                              return (
                                <button
                                  key={subId || sIdx}
                                  type="button"
                                  onClick={() =>
                                    handleLinkClick(
                                      'products',
                                      {
                                        menu: catId,
                                        submenu: subId,
                                        category: extraCat.categoryQuery || extraCat.title,
                                        subcategory: createSlug(sub.name)
                                      },
                                      '#catalog'
                                    )
                                  }
                                  className={`text-[10.5px] font-semibold px-1.5 py-0.5 rounded-md cursor-pointer transition-colors ${subActive ? 'bg-[#025afc] text-white border border-[#025afc] shadow-2xs' : 'text-slate-500 hover:text-[#025afc] bg-white border border-slate-200/80 hover:border-blue-300'}`}
                                >
                                  {sub.name}
                                </button>
                              )
                            })}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            ) : (
              <div className="
              bg-white border border-slate-200
              rounded-2xl shadow-xl p-2.5 space-y-1
            ">

                <div className="
                text-[10.5px] font-bold text-[#025afc]
                uppercase tracking-wider px-2.5 py-1.5
                border-b border-slate-100 mb-1
                flex items-center justify-between
              ">
                  <span>{hoveredDropdown.catData.title}</span>

                  <span className="
                  text-[10px] text-slate-400 font-semibold
                ">
                    {hoveredDropdown.catData.items.length} items
                  </span>
                </div>

                {hoveredDropdown.catData.items.map((sub, sIdx) => {

                  const catId =
                    hoveredDropdown.catData.id ||
                    createSlug(hoveredDropdown.catData.title)

                  const subId = sub.id || createSlug(sub.name)
                  const subActive = isSubItemActive(hoveredDropdown.catData, sub)

                  return (
                    <button
                      key={subId || sIdx}
                      type="button"
                      onClick={() =>
                        handleLinkClick(
                          'products',
                          {
                            menu: catId,
                            submenu: subId,
                            category:
                              hoveredDropdown.catData.categoryQuery ||
                              hoveredDropdown.catData.title,
                            subcategory: createSlug(sub.name)
                          },
                          '#catalog'
                        )
                      }
                      className={`
                      block w-full text-left
                      px-3 py-2 rounded-xl
                      transition-colors
                      cursor-pointer group
                      ${subActive
                        ? 'bg-gradient-to-r from-blue-50 to-indigo-50 border border-[#025afc]/35 shadow-2xs'
                        : 'border border-transparent hover:bg-blue-50/70 bg-transparent'
                      }
                    `}
                    >

                      <span className={`
                      flex items-center justify-between text-[13px] font-bold
                      ${subActive ? 'text-[#025afc]' : 'text-slate-800 group-hover:text-[#025afc]'}
                    `}>
                        <span>{sub.name}</span>
                        {subActive && (
                          <span className="w-2 h-2 rounded-full bg-gradient-to-r from-[#05defd] to-[#6a32f0] shrink-0" />
                        )}
                      </span>

                      {sub.tag && (
                        <span className="
                        block text-[11px]
                        font-medium text-slate-400
                      ">
                          {sub.tag}
                        </span>
                      )}

                    </button>
                  )
                })}

              </div>
            )}
          </div>
        )}


      {/* ==========================================
          POPULAR SERVICES BAR
          Mobile: Horizontal scroll + separate dropdown
          Desktop: Original horizontal navigation
      ========================================== */}

      <div className="
        bg-[#f8fafc]
        border-b border-slate-200/80
      ">

        <div className="
          max-w-[1440px] mx-auto
          px-3 sm:px-5 lg:px-6
          py-1.5
        ">

          {/* Main Services Row */}

          <div className="
            flex items-center
            gap-2 sm:gap-3
            min-w-0
          ">

            {/* Fixed Popular Services Label */}

            <div className="
              flex items-center gap-1.5
              text-[11.5px] sm:text-[12px]
              font-bold text-[#025afc]
              shrink-0
              pr-2
              border-r border-slate-200
            ">

              <FiZap className="
                w-3.5 h-3.5 fill-current shrink-0
              " />

              <span className="whitespace-nowrap">
                Popular Services:
              </span>

            </div>


            {/* Left Carousel Button */}

            <button
              type="button"
              onClick={() => scrollPopularServices(-1)}
              aria-label="Scroll popular services left"
              className="
                shrink-0 w-7 h-7 rounded-full
                bg-white hover:bg-blue-50
                border border-slate-200 hover:border-blue-300
                text-slate-600 hover:text-[#025afc]
                flex items-center justify-center
                shadow-2xs cursor-pointer transition-all active:scale-95
              "
            >
              <FiChevronLeft className="w-3.5 h-3.5" />
            </button>

            {/* Horizontal Services Scroller */}

            <div
              ref={popularScrollRef}
              className="
                flex-1 min-w-0
                overflow-x-auto scroll-smooth
                no-scrollbar
              "
            >

              <div className="
                flex items-center
                gap-1.5 sm:gap-2.5
                w-max
              ">

                {POPULAR_SERVICES.map((srv) => {

                  const SrvIcon = srv.Icon
                  const isSrvActive = isPopularServiceActive(srv)

                  return (
                    <button
                      key={srv.id}
                      type="button"
                      onClick={() =>
                        handlePopularServiceClick(srv)
                      }
                      className={
                        isSrvActive
                          ? 'p-[1.5px] rounded-full bg-gradient-to-r from-[#05defd] via-[#025afc] to-[#ec4899] shadow-sm cursor-pointer shrink-0 border-none transition-transform active:scale-95'
                          : 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white hover:bg-blue-50 border border-slate-200/80 hover:border-blue-200 text-[11.5px] sm:text-[12px] font-bold text-slate-700 hover:text-[#025afc] whitespace-nowrap shrink-0 transition-all cursor-pointer shadow-2xs'
                      }
                    >
                      {isSrvActive ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-[3px] rounded-full bg-white text-[11.5px] sm:text-[12px] font-extrabold text-[#025afc] whitespace-nowrap">
                          <SrvIcon className={`w-3.5 h-3.5 ${srv.iconColor} shrink-0`} />
                          <span>{srv.label}</span>
                        </span>
                      ) : (
                        <>
                          <SrvIcon
                            className={`
                              w-3.5 h-3.5
                              ${srv.iconColor}
                              shrink-0
                            `}
                          />
                          <span>{srv.label}</span>
                        </>
                      )}
                    </button>
                  )
                })}

              </div>
            </div>

            {/* Right Carousel Button */}

            <button
              type="button"
              onClick={() => scrollPopularServices(1)}
              aria-label="Scroll popular services right"
              className="
                shrink-0 w-7 h-7 rounded-full
                bg-white hover:bg-blue-50
                border border-slate-200 hover:border-blue-300
                text-slate-600 hover:text-[#025afc]
                flex items-center justify-center
                shadow-2xs cursor-pointer transition-all active:scale-95
              "
            >
              <FiChevronRight className="w-3.5 h-3.5" />
            </button>


            {/* =================================
                MOBILE DROPDOWN ARROW
            ================================= */}

            <button
              type="button"
              onClick={() =>
                setPopularServicesOpen(prev => !prev)
              }
              aria-label={
                popularServicesOpen
                  ? 'Collapse popular services'
                  : 'Show all popular services'
              }
              aria-expanded={popularServicesOpen}
              className="
                lg:hidden
                shrink-0
                w-8 h-8
                rounded-lg
                bg-white
                border border-slate-200
                shadow-sm
                text-[#025afc]
                flex items-center justify-center
                hover:bg-blue-50
                hover:border-blue-200
                active:scale-95
                transition-all duration-200
              "
            >

              <FiChevronDown
                className={`
                  w-4 h-4
                  transition-transform duration-300
                  ${popularServicesOpen ? 'rotate-180' : ''}
                `}
              />

            </button>

          </div>


          {/* =================================
              EXPANDED POPULAR SERVICES
          ================================= */}

          {popularServicesOpen && (

            <div className="
              lg:hidden
              pt-3 pb-2
              mt-2
              border-t border-slate-200/80
            ">

              <div className="
                flex flex-wrap
                items-center
                gap-2
              ">

                {POPULAR_SERVICES.map((srv) => {

                  const SrvIcon = srv.Icon
                  const isSrvActive = isPopularServiceActive(srv)

                  return (
                    <button
                      key={`expanded-${srv.id}`}
                      type="button"
                      onClick={() => {
                        setPopularServicesOpen(false)
                        handlePopularServiceClick(srv)
                      }}
                      className={
                        isSrvActive
                          ? 'p-[1.5px] rounded-xl bg-gradient-to-r from-[#05defd] via-[#025afc] to-[#ec4899] shadow-sm cursor-pointer border-none'
                          : 'inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-white border border-slate-200 hover:border-blue-300 hover:bg-blue-50 text-[12px] font-bold text-slate-700 hover:text-[#025afc] transition-all cursor-pointer shadow-2xs'
                      }
                    >
                      {isSrvActive ? (
                        <span className="inline-flex items-center gap-2 px-3 py-[6px] rounded-[10.5px] bg-white text-[12px] font-extrabold text-[#025afc]">
                          <SrvIcon className={`w-4 h-4 ${srv.iconColor} shrink-0`} />
                          <span>{srv.label}</span>
                        </span>
                      ) : (
                        <>
                          <SrvIcon
                            className={`
                              w-4 h-4
                              ${srv.iconColor}
                              shrink-0
                            `}
                          />
                          <span>{srv.label}</span>
                        </>
                      )}
                    </button>
                  )
                })}

              </div>
            </div>
          )}

        </div>
      </div>


      {/* ==========================================
          MOBILE & TABLET NAVIGATION DRAWER
      ========================================== */}

      {mobileMenuOpen && (

        <div className="
          lg:hidden bg-white
          border-b border-slate-200
          shadow-xl px-4 py-4
          space-y-3 z-40
          max-h-[82vh] overflow-y-auto
        ">

          {/* Search */}

          <div
            onClick={() => {
              setMobileMenuOpen(false)
              setIsSearchOpen(true)
            }}
            className="relative cursor-pointer"
          >

            <FiSearch className="
              w-4 h-4 text-slate-400
              absolute left-3 top-3
            " />

            <input
              type="text"
              readOnly
              placeholder="Search products & services..."
              className="
                w-full pl-9 pr-3 py-2
                rounded-xl border border-slate-200
                text-[14px] font-semibold
                text-slate-900 bg-slate-50
                cursor-pointer
              "
            />

          </div>


          {/* WhatsApp CTA */}

          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false)

              openWhatsApp(
                'Hello, I would like a free consultation regarding design & printing.'
              )
            }}
            className="
              w-full py-2.5 px-4
              rounded-xl
              bg-[#18b865] hover:bg-[#149e56]
              text-white font-bold text-[13.5px]
              flex items-center justify-center gap-2
              border-none cursor-pointer shadow-xs
            "
          >

            <FiMessageCircle className="w-4 h-4" />

            <span>
              Get Free Consultation on WhatsApp
            </span>

          </button>


          {/* Categories Heading */}

          <div className="
            text-[11px] font-bold uppercase
            text-[#025afc] tracking-wider pt-1
          ">
            Categories &amp; Services
          </div>


          {/* Mobile Categories */}

          <div className="space-y-1">

            {showTemplatesLink && (
              <button
                type="button"
                onClick={() => handleLinkClick('templates')}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl font-bold text-[13.5px] border cursor-pointer mb-1.5 ${currentPage === 'templates' ? 'bg-emerald-100 text-emerald-950 border-emerald-400 ring-1 ring-emerald-400' : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border-emerald-200'}`}
              >
                <span className="flex items-center gap-2.5">
                  <span className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center">
                    <FiLayout className="w-3.5 h-3.5" />
                  </span>
                  <span>{templatesNavLabel}</span>
                </span>
                <span className="px-2 py-0.5 rounded bg-emerald-600 text-white text-[10px] font-extrabold uppercase">
                  Free &amp; Pro CDR
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => handleLinkClick('our-works')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl font-bold text-[13.5px] border cursor-pointer mb-1.5 ${currentPage === 'our-works' ? 'bg-indigo-100 text-indigo-950 border-indigo-400 ring-1 ring-indigo-400' : 'bg-indigo-50/70 hover:bg-indigo-100 text-indigo-900 border-indigo-200'}`}
            >
              <span className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center">
                  <FiImage className="w-3.5 h-3.5" />
                </span>
                <span>Our Works</span>
              </span>
              <span className="px-2 py-0.5 rounded bg-indigo-600 text-white text-[10px] font-extrabold uppercase">
                Gallery
              </span>
            </button>

            {liveMegamenuCats.map((catData, idx) => {

              const catName = catData.title

              const catId =
                catData.id || createSlug(catName)

              const subItems = catData.items || []

              const isOpen = openMobileSubcat === catName

              const { Icon, bg, text } =
                getCategoryVisual(catData)

              return (
                <div
                  key={`${catData.id || idx}`}
                  className="space-y-1"
                >

                  <button
                    type="button"
                    onClick={() => {

                      if (catData.navSlot === 'highlight') {
                        handleCategoryClick(catData)
                      } else if (subItems.length > 0) {
                        setOpenMobileSubcat(
                          isOpen ? null : catName
                        )
                      } else {
                        handleCategoryClick(catData)
                      }

                    }}
                    className="
                      w-full text-left
                      px-2.5 py-2
                      text-[14px] font-bold
                      text-[#0F172A]
                      hover:bg-slate-50
                      rounded-xl
                      flex items-center justify-between
                      border-none bg-transparent
                      cursor-pointer
                    "
                  >

                    <span className="
                      flex items-center gap-2.5
                    ">

                      <span className={`
                        w-8 h-8 rounded-lg
                        ${bg} ${text}
                        flex items-center justify-center
                        shrink-0
                      `}>
                        <Icon className="w-4 h-4" />
                      </span>

                      <span>{catName}</span>

                    </span>

                    {subItems.length > 0 && (
                      <FiChevronDown
                        className={`
                          w-4 h-4 text-slate-400
                          transition-transform
                          ${isOpen ? 'rotate-180' : ''}
                        `}
                      />
                    )}

                  </button>


                  {/* Subcategories */}

                  {isOpen && subItems.length > 0 && (

                    <div className="
                      pl-4 space-y-1
                      border-l-2 border-blue-200
                      ml-5 py-1
                    ">

                      <button
                        type="button"
                        onClick={() =>
                          handleCategoryClick(catData)
                        }
                        className="
                          block w-full text-left
                          px-3 py-1.5
                          text-[12.5px] font-bold
                          text-[#025afc]
                          border-none bg-transparent
                          cursor-pointer
                        "
                      >
                        View All {catName} →
                      </button>

                      {subItems.map((sub, sIdx) => {

                        const subId =
                          sub.id || createSlug(sub.name)

                        return (
                          <button
                            key={subId || sIdx}
                            type="button"
                            onClick={() =>
                              handleLinkClick(
                                'products',
                                {
                                  menu: catId,
                                  submenu: subId,
                                  category:
                                    catData.categoryQuery ||
                                    catName,
                                  subcategory: createSlug(sub.name)
                                },
                                '#catalog'
                              )
                            }
                            className="
                              block w-full text-left
                              px-3 py-1.5
                              text-[13px] font-bold
                              text-slate-600
                              hover:text-[#025afc]
                              border-none bg-transparent
                              cursor-pointer
                            "
                          >
                            {sub.name}
                          </button>
                        )
                      })}

                    </div>
                  )}

                </div>
              )
            })}

          </div>


          {/* Track Order */}

          <div className="
            pt-2 border-t border-slate-100
          ">

            <button
              type="button"
              onClick={() => handleLinkClick('track')}
              className="
                w-full text-left
                px-3 py-2.5
                text-[14px] font-bold
                text-slate-800
                hover:text-[#025afc]
                hover:bg-blue-50/60
                rounded-xl
                flex items-center justify-between
                border border-slate-200/80
                bg-slate-50/50
                cursor-pointer transition
              "
            >

              <span className="
                flex items-center gap-2.5
              ">
                <FiTruck className="
                  w-4 h-4 text-[#025afc]
                " />

                <span>Track Order</span>
              </span>

              <span className="
                text-[11px] font-bold
                text-[#025afc]
                bg-blue-100/70
                px-2 py-0.5
                rounded-full
              ">
                Live Status
              </span>

            </button>

          </div>


          {/* =================================
              ACCOUNT SECTION
          ================================= */}

          <div className="
            pt-3 mt-2
            border-t border-slate-100
          ">

            {currentUser ? (

              <div className="space-y-2.5">

                <div className="
                  text-[11px] font-bold uppercase
                  text-slate-400 tracking-wider px-1
                ">
                  Account
                </div>

                <div className="
                  grid grid-cols-2 gap-2.5
                ">

                  <button
                    type="button"
                    onClick={() => handleLinkClick('account')}
                    className="
                      py-2.5 px-3
                      bg-blue-50 hover:bg-blue-100
                      text-[#025afc]
                      rounded-xl font-bold text-[13px]
                      flex items-center justify-center gap-2
                      border border-blue-200/60
                      cursor-pointer transition active:scale-95
                    "
                  >
                    <FiUser className="w-4 h-4" />
                    <span>My Account</span>
                  </button>

                  <button
                    type="button"
                    onClick={async () => {
                      await logout()
                      setMobileMenuOpen(false)
                    }}
                    className="
                      py-2.5 px-3
                      bg-rose-50 hover:bg-rose-100
                      text-rose-600
                      rounded-xl font-bold text-[13px]
                      flex items-center justify-center gap-2
                      border border-rose-200/60
                      cursor-pointer transition active:scale-95
                    "
                  >
                    <span>Log Out</span>
                  </button>

                </div>
              </div>

            ) : (

              <div className="space-y-2.5">

                <div className="
                  text-[11px] font-bold uppercase
                  text-slate-400 tracking-wider px-1
                ">
                  Account
                </div>

                <div className="
                  grid grid-cols-2 gap-2.5
                ">

                  <button
                    type="button"
                    onClick={() => handleLinkClick('login')}
                    className="
                      w-full py-2.5 px-3
                      bg-slate-100 hover:bg-slate-200
                      text-slate-800
                      rounded-xl font-bold text-[13.5px]
                      flex items-center justify-center gap-2
                      border border-slate-200
                      cursor-pointer transition active:scale-95
                      shadow-xs
                    "
                  >
                    <FiUser className="
                      w-4 h-4 text-slate-600
                    " />

                    <span>Login</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleLinkClick('signup')}
                    className="
                      w-full py-2.5 px-3
                      bg-gradient-to-r
                      from-[#025afc] to-[#6a32f0]
                      hover:opacity-95
                      text-white rounded-xl
                      font-bold text-[13.5px]
                      flex items-center justify-center gap-2
                      border-none shadow-md
                      shadow-blue-500/20
                      cursor-pointer transition active:scale-95
                    "
                  >
                    <FiArrowRight className="w-4 h-4" />
                    <span>Sign Up</span>
                  </button>

                </div>
              </div>

            )}

          </div>

        </div>
      )}


      {/* ==========================================
          SEARCH MODAL
      ========================================== */}

      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}

        onSelectProduct={(prod) => {

          const prodSlug =
            prod.slug ||
            (prod.title || prod.name || '')
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, '-')
              .replace(/^-|-$/g, '') ||
            prod.id

          handleLinkClick(
            'products',
            { slug: prodSlug },
            '#specs'
          )
        }}

        onNavigateSearch={(term) => {
          handleLinkClick(
            'products',
            { search: term },
            '#catalog'
          )
        }}
      />

    </header>
  )
}
