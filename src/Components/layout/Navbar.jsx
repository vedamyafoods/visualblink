import { useState, useEffect, useRef } from 'react'
import {
  FiMenu,
  FiX,
  FiShoppingBag,
  FiUser,
  FiChevronDown,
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
  FiMessageCircle
} from 'react-icons/fi'
import { FaInstagram, FaWhatsapp, FaGoogle, FaMeta } from 'react-icons/fa6'
import { useAuth } from '../../context/AuthContext'
import { SearchModal } from '../common/SearchModal'
import { subscribeToMegamenuCategories, DEFAULT_MEGAMENU_CATEGORIES } from '../../services/firebase'
import { BRANDING } from '../../config/branding'
import { openWhatsApp } from '../../utils/whatsapp'

const createSlug = (str) => (str || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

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

const getCategoryVisual = (catData) => {
  const title = (catData?.title || '').toLowerCase()
  const iconName = catData?.iconName

  if (title.includes('design')) {
    return { Icon: FiPenTool, bg: 'bg-blue-50', text: 'text-blue-600' }
  }
  if (title.includes('print')) {
    return { Icon: FiPrinter, bg: 'bg-purple-50', text: 'text-purple-600' }
  }
  if (title.includes('social')) {
    return { Icon: FiShare2, bg: 'bg-pink-50', text: 'text-pink-600' }
  }
  if (title.includes('market') || title.includes('digital')) {
    return { Icon: FiTrendingUp, bg: 'bg-amber-50', text: 'text-amber-600' }
  }
  if (title.includes('video') || title.includes('reel') || title.includes('ai')) {
    return { Icon: FiVideo, bg: 'bg-rose-50', text: 'text-rose-600' }
  }
  if (title.includes('web') || title.includes('setup')) {
    return { Icon: FiMonitor, bg: 'bg-cyan-50', text: 'text-cyan-600' }
  }
  if (title.includes('package') || title.includes('growth') || title.includes('kit')) {
    return { Icon: FiBarChart2, bg: 'bg-emerald-50', text: 'text-emerald-600' }
  }
  if (title.includes('plan') || title.includes('build')) {
    return { Icon: FiGrid, bg: 'bg-violet-50', text: 'text-violet-600' }
  }
  if (title.includes('offer') || title.includes('deal')) {
    return { Icon: FiGift, bg: 'bg-rose-50', text: 'text-rose-500' }
  }
  if (title.includes('card')) {
    return { Icon: FiCreditCard, bg: 'bg-indigo-50', text: 'text-indigo-600' }
  }
  if (title.includes('apparel')) {
    return { Icon: FiShoppingBag, bg: 'bg-teal-50', text: 'text-teal-600' }
  }
  if (title.includes('gift')) {
    return { Icon: FiGift, bg: 'bg-amber-50', text: 'text-amber-600' }
  }
  if (title.includes('invitation')) {
    return { Icon: FiMail, bg: 'bg-pink-50', text: 'text-pink-600' }
  }
  if (title.includes('corporate')) {
    return { Icon: FiBriefcase, bg: 'bg-sky-50', text: 'text-sky-600' }
  }

  const FallbackIcon = (iconName && ICON_COMPONENTS[iconName]) || FiGrid
  return { Icon: FallbackIcon, bg: 'bg-blue-50', text: 'text-[#025afc]' }
}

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
    label: 'Business Growth Kit',
    menu: 'business-packages',
    submenu: 'business-growth-kit',
    category: 'Business Packages',
    subcategory: 'business-growth-kit',
    Icon: FiTrendingUp,
    iconColor: 'text-rose-500'
  }
]

export function Navbar({ currentPage, setCurrentPage }) {
  const { cartItems, currentUser, logout } = useAuth()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [liveMegamenuCats, setLiveMegamenuCats] = useState(DEFAULT_MEGAMENU_CATEGORIES)
  const [openMobileSubcat, setOpenMobileSubcat] = useState(null)
  const [hoveredDropdown, setHoveredDropdown] = useState(null)
  const closeTimeoutRef = useRef(null)
  const headerRef = useRef(null)

  useEffect(() => {
    const unsubscribe = subscribeToMegamenuCategories((cats) => {
      if (cats && Array.isArray(cats) && cats.length > 0) {
        setLiveMegamenuCats(cats)
      }
    })
    return () => unsubscribe()
  }, [])

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20)
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const handleLinkClick = (pageId, extraParams = {}, fragment = '') => {
    if (typeof setCurrentPage === 'function') {
      setCurrentPage(pageId, extraParams, fragment)
    }
    setHoveredDropdown(null)
    setMobileMenuOpen(false)
  }

  const handleCategoryClick = (catData) => {
    const catName = catData.title
    const catId = catData.id || createSlug(catName)
    if (catData.targetPage === 'quote') {
      handleLinkClick('quote')
      return
    }
    handleLinkClick('products', { menu: catId, category: catData.categoryQuery || catName }, '#catalog')
  }

  const handlePopularServiceClick = (srv) => {
    // Route directly to ?page=products...#catalog so social media & all popular services open catalog cleanly
    handleLinkClick('products', {
      menu: srv.menu,
      submenu: srv.submenu,
      category: srv.category,
      subcategory: srv.subcategory
    }, '#catalog')
  }

  const scheduleCloseDropdown = () => {
    if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current)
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

  const handleItemMouseEnter = (e, catData) => {
    cancelCloseDropdown()
    const subItems = catData.items || []
    if (subItems.length === 0) {
      setHoveredDropdown(null)
      return
    }
    const rect = e.currentTarget.getBoundingClientRect()
    const headerRect = headerRef.current ? headerRef.current.getBoundingClientRect() : { left: 0, top: 0 }
    const dropdownWidth = 240
    const rawLeft = rect.left - headerRect.left
    const maxLeft = Math.max(8, (headerRect.width || window.innerWidth) - dropdownWidth - 16)
    setHoveredDropdown({
      catData,
      left: Math.min(Math.max(8, rawLeft), maxLeft),
      top: rect.bottom - headerRect.top + 4
    })
  }

  return (
    <header
      ref={headerRef}
      className="w-full max-w-full font-sans sticky top-0 z-50 transition-all duration-300 bg-white relative"
      onMouseLeave={scheduleCloseDropdown}
    >
      {/* Top Primary Header Bar */}
      <div className={`bg-white transition-all duration-300 border-b ${isScrolled ? 'shadow-md border-slate-200' : 'border-slate-200/80'}`}>
        <div className="max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-6 py-2 sm:py-2.5 flex items-center justify-between gap-2 lg:gap-3 w-full">

          {/* Brand Logo */}
          <button
            onClick={() => handleLinkClick('home')}
            className="flex items-center text-left border-none bg-transparent cursor-pointer shrink-0 group py-0.5"
            aria-label="VisualBlink Home"
          >
            <img
              src={BRANDING.logoUrl}
              alt={BRANDING.logoAlt}
              className="h-9 sm:h-11 lg:h-25 w-auto object-contain transition-transform group-hover:scale-103"
            />
          </button>

          {/* Desktop Center Navigation (Icon above Label, Scroll-Safe & Non-Clipping) */}
          <nav
            aria-label="Main navigation"
            className="hidden lg:flex flex-1 min-w-0 items-center justify-center px-1"
          >
            <div className="flex items-center gap-1 xl:gap-2 overflow-x-auto no-scrollbar max-w-full py-0.5">
              {liveMegamenuCats.map((catData, idx) => {
                const catName = catData.title
                const subItems = catData.items || []
                const { Icon, bg, text } = getCategoryVisual(catData)
                const isHovered = hoveredDropdown?.catData?.id === catData.id && hoveredDropdown?.catData?.title === catName

                return (
                  <button
                    key={`${catData.id || idx}`}
                    type="button"
                    onMouseEnter={(e) => handleItemMouseEnter(e, catData)}
                    onClick={() => handleCategoryClick(catData)}
                    className={`group flex flex-col items-center justify-center gap-1 px-2 xl:px-2.5 py-1.5 rounded-xl transition-all border-none bg-transparent cursor-pointer shrink-0 ${isHovered ? 'bg-blue-50/70' : 'hover:bg-slate-50'}`}
                  >
                    <span className={`w-8 h-8 rounded-xl ${bg} ${text} flex items-center justify-center transition-transform group-hover:scale-105 shadow-2xs`}>
                      <Icon className="w-4 h-4" />
                    </span>
                    <span className="flex items-center gap-0.5 text-[11px] xl:text-[12px] font-bold text-slate-800 group-hover:text-[#025afc] leading-tight text-center max-w-[102px] xl:max-w-[116px]">
                      <span className="line-clamp-2">{catName}</span>
                      {subItems.length > 0 && (
                        <FiChevronDown className={`w-3 h-3 text-slate-400 shrink-0 transition-transform ${isHovered ? 'rotate-180 text-[#025afc]' : ''}`} />
                      )}
                    </span>
                  </button>
                )
              })}
            </div>
          </nav>

          {/* Right Actions (Always Visible & Never Pushed Off-Screen) */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">

            {/* Green WhatsApp Consultation Pill */}
            <button
              type="button"
              onClick={() => openWhatsApp('Hello, I would like a free consultation regarding design & printing.')}
              className="bg-[#18b865] hover:bg-[#149e56] text-white inline-flex items-center justify-center gap-1.5 font-bold text-[12px] xl:text-[13px] px-2.5 py-2 sm:px-3.5 sm:py-2 xl:px-4 rounded-full shadow-sm hover:shadow-md cursor-pointer border-none transition-all shrink-0"
              title="Get Free Consultation on WhatsApp"
            >
              <FaWhatsapp className="w-4 h-4 shrink-0" />
              <span className="hidden xl:inline whitespace-nowrap">Get Free Consultation</span>
              <span className="hidden sm:inline xl:hidden whitespace-nowrap">Free Consult</span>
            </button>

            {/* Search Icon Button */}
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-[#025afc] transition cursor-pointer border border-slate-200/70 flex items-center justify-center shrink-0"
              title="Search products & services..."
              aria-label="Search"
            >
              <FiSearch className="w-4 h-4" />
            </button>

            {/* Cart Button */}
            <button
              type="button"
              onClick={() => handleLinkClick('cart')}
              className="relative w-9 h-9 rounded-xl bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-[#025afc] transition cursor-pointer border border-slate-200/70 flex items-center justify-center shrink-0"
              title="Cart"
              aria-label="Shopping Cart"
            >
              <FiShoppingBag className="w-4 h-4" />
              {cartItems.length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-[#025afc] text-white font-bold text-[10px] min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center shadow-xs">
                  {cartItems.length}
                </span>
              )}
            </button>

            {/* User Account Button */}
            <button
              type="button"
              onClick={() => handleLinkClick('account')}
              className="hidden sm:flex w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 transition cursor-pointer border border-slate-200/70 items-center justify-center shrink-0"
              title="My Account"
              aria-label="Account"
            >
              <FiUser className="w-4 h-4" />
            </button>

            {/* Mobile & Tablet Menu Toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#0F172A] cursor-pointer transition-colors border border-slate-200/70 flex items-center justify-center shrink-0"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <FiX className="w-5 h-5" /> : <FiMenu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Floating Desktop Dropdown Menu (Outside Overflow Scroll Container so Never Clipped) */}
      {hoveredDropdown && hoveredDropdown.catData?.items?.length > 0 && (
        <div
          onMouseEnter={cancelCloseDropdown}
          onMouseLeave={scheduleCloseDropdown}
          style={{ left: `${hoveredDropdown.left}px`, top: `${hoveredDropdown.top}px` }}
          className="hidden lg:block absolute z-50 w-64 pt-1"
        >
          <div className="bg-white border border-slate-200 rounded-2xl shadow-xl p-2.5 space-y-1">
            <div className="text-[10.5px] font-bold text-[#025afc] uppercase tracking-wider px-2.5 py-1.5 border-b border-slate-100 mb-1 flex items-center justify-between">
              <span>{hoveredDropdown.catData.title}</span>
              <span className="text-[10px] text-slate-400 font-semibold">
                {hoveredDropdown.catData.items.length} items
              </span>
            </div>
            {hoveredDropdown.catData.items.map((sub, sIdx) => {
              const catId = hoveredDropdown.catData.id || createSlug(hoveredDropdown.catData.title)
              const subId = sub.id || createSlug(sub.name)
              return (
                <button
                  key={subId || sIdx}
                  type="button"
                  onClick={() => handleLinkClick('products', {
                    menu: catId,
                    submenu: subId,
                    category: hoveredDropdown.catData.categoryQuery || hoveredDropdown.catData.title,
                    subcategory: createSlug(sub.name)
                  }, '#catalog')}
                  className="block w-full text-left px-3 py-2 rounded-xl hover:bg-blue-50/70 transition-colors border-none bg-transparent cursor-pointer group"
                >
                  <span className="block text-[13px] font-bold text-slate-800 group-hover:text-[#025afc]">
                    {sub.name}
                  </span>
                  {sub.tag && (
                    <span className="block text-[11px] font-medium text-slate-400">
                      {sub.tag}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* Second Strip: Popular Services Bar (Responsive across Mobile, Tablet, Desktop) */}
      <div className="bg-[#f8fafc] border-b border-slate-200/80">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-6 py-1.5 flex items-center gap-2 sm:gap-3 overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-1.5 text-[11.5px] sm:text-[12px] font-bold text-[#025afc] shrink-0 pr-2 border-r border-slate-200">
            <FiZap className="w-3.5 h-3.5 fill-current" />
            <span>Popular Services:</span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2.5">
            {POPULAR_SERVICES.map((srv) => {
              const SrvIcon = srv.Icon
              return (
                <button
                  key={srv.id}
                  type="button"
                  onClick={() => handlePopularServiceClick(srv)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white hover:bg-blue-50 border border-slate-200/80 hover:border-blue-200 text-[11.5px] sm:text-[12px] font-bold text-slate-700 hover:text-[#025afc] whitespace-nowrap shrink-0 transition-all cursor-pointer shadow-2xs"
                >
                  <SrvIcon className={`w-3.5 h-3.5 ${srv.iconColor} shrink-0`} />
                  <span>{srv.label}</span>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Mobile & Tablet Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-b border-slate-200 shadow-xl px-4 py-4 space-y-3 z-40 max-h-[82vh] overflow-y-auto">
          <div
            onClick={() => {
              setMobileMenuOpen(false)
              setIsSearchOpen(true)
            }}
            className="relative cursor-pointer"
          >
            <FiSearch className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              readOnly
              placeholder="Search products & services..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-[14px] font-semibold text-slate-900 bg-slate-50 cursor-pointer"
            />
          </div>

          {/* Mobile WhatsApp Consultation CTA */}
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false)
              openWhatsApp('Hello, I would like a free consultation regarding design & printing.')
            }}
            className="w-full py-2.5 px-4 rounded-xl bg-[#18b865] hover:bg-[#149e56] text-white font-bold text-[13.5px] flex items-center justify-center gap-2 border-none cursor-pointer shadow-xs"
          >
            <FiMessageCircle className="w-4 h-4" />
            <span>Get Free Consultation on WhatsApp</span>
          </button>

          <div className="text-[11px] font-bold uppercase text-[#025afc] tracking-wider pt-1">
            Categories &amp; Services
          </div>

          <div className="space-y-1">
            {liveMegamenuCats.map((catData, idx) => {
              const catName = catData.title
              const catId = catData.id || createSlug(catName)
              const subItems = catData.items || []
              const isOpen = openMobileSubcat === catName
              const { Icon, bg, text } = getCategoryVisual(catData)

              return (
                <div key={`${catData.id || idx}`} className="space-y-1">
                  <button
                    type="button"
                    onClick={() => {
                      if (subItems.length > 0) {
                        setOpenMobileSubcat(isOpen ? null : catName)
                      } else {
                        handleCategoryClick(catData)
                      }
                    }}
                    className="w-full text-left px-2.5 py-2 text-[14px] font-bold text-[#0F172A] hover:bg-slate-50 rounded-xl flex items-center justify-between border-none bg-transparent cursor-pointer"
                  >
                    <span className="flex items-center gap-2.5">
                      <span className={`w-8 h-8 rounded-lg ${bg} ${text} flex items-center justify-center shrink-0`}>
                        <Icon className="w-4 h-4" />
                      </span>
                      <span>{catName}</span>
                    </span>
                    {subItems.length > 0 && (
                      <FiChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                    )}
                  </button>

                  {isOpen && subItems.length > 0 && (
                    <div className="pl-4 space-y-1 border-l-2 border-blue-200 ml-5 py-1">
                      <button
                        type="button"
                        onClick={() => handleCategoryClick(catData)}
                        className="block w-full text-left px-3 py-1.5 text-[12.5px] font-bold text-[#025afc] border-none bg-transparent cursor-pointer"
                      >
                        View All {catName} →
                      </button>
                      {subItems.map((sub, sIdx) => {
                        const subId = sub.id || createSlug(sub.name)
                        return (
                          <button
                            key={subId || sIdx}
                            type="button"
                            onClick={() => handleLinkClick('products', {
                              menu: catId,
                              submenu: subId,
                              category: catData.categoryQuery || catName,
                              subcategory: createSlug(sub.name)
                            }, '#catalog')}
                            className="block w-full text-left px-3 py-1.5 text-[13px] font-bold text-slate-600 hover:text-[#025afc] border-none bg-transparent cursor-pointer"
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

          {/* Quick Tracking Action */}
          <div className="pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => handleLinkClick('track')}
              className="w-full text-left px-3 py-2.5 text-[14px] font-bold text-slate-800 hover:text-[#025afc] hover:bg-blue-50/60 rounded-xl flex items-center justify-between border border-slate-200/80 bg-slate-50/50 cursor-pointer transition"
            >
              <span className="flex items-center gap-2.5">
                <FiTruck className="w-4 h-4 text-[#025afc]" />
                <span>Track Order</span>
              </span>
              <span className="text-[11px] font-bold text-[#025afc] bg-blue-100/70 px-2 py-0.5 rounded-full">
                Live Status
              </span>
            </button>
          </div>

          {/* Bottom Auth Buttons in Mobile Drawer */}
          <div className="pt-3 mt-2 border-t border-slate-100">
            {currentUser ? (
              <div className="space-y-2.5">
                <div className="text-[11px] font-bold uppercase text-slate-400 tracking-wider px-1">
                  Account
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleLinkClick('account')}
                    className="py-2.5 px-3 bg-blue-50 hover:bg-blue-100 text-[#025afc] rounded-xl font-bold text-[13px] flex items-center justify-center gap-2 border border-blue-200/60 cursor-pointer transition active:scale-95"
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
                    className="py-2.5 px-3 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl font-bold text-[13px] flex items-center justify-center gap-2 border border-rose-200/60 cursor-pointer transition active:scale-95"
                  >
                    <span>Log Out</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-2.5">
                <div className="text-[11px] font-bold uppercase text-slate-400 tracking-wider px-1">
                  Account
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleLinkClick('login')}
                    className="w-full py-2.5 px-3 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl font-bold text-[13.5px] flex items-center justify-center gap-2 border border-slate-200 cursor-pointer transition active:scale-95 shadow-xs"
                  >
                    <FiUser className="w-4 h-4 text-slate-600" />
                    <span>Login</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleLinkClick('signup')}
                    className="w-full py-2.5 px-3 bg-gradient-to-r from-[#025afc] to-[#6a32f0] hover:opacity-95 text-white rounded-xl font-bold text-[13.5px] flex items-center justify-center gap-2 border-none shadow-md shadow-blue-500/20 cursor-pointer transition active:scale-95"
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

      {/* Instant Search Command Palette Modal */}
      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectProduct={(prod) => {
          const prodSlug = prod.slug || (prod.title || prod.name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || prod.id
          handleLinkClick('products', { slug: prodSlug }, '#specs')
        }}
        onNavigateSearch={(term) => {
          handleLinkClick('products', { search: term }, '#catalog')
        }}
      />
    </header>
  )
}
