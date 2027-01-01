import { useState, useEffect, useMemo, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi'
import heroBannerImg from '../../assets/hero_banner.webp'
import { subscribeToHomepageSettings, DEFAULT_HOMEPAGE_SETTINGS } from '../../services/firebase'

const resolveBannerSrc = (src) => {
  if (!src || src === '/hero_banner.png') return heroBannerImg
  return src
}

export function Hero({ setCurrentPage }) {
  const [heroData, setHeroData] = useState(() => {
    try {
      const cached = localStorage.getItem('visualblink_homepage_settings')
      if (cached) {
        const parsed = JSON.parse(cached)
        if (parsed?.hero) return parsed.hero
      }
    } catch (e) { }
    return DEFAULT_HOMEPAGE_SETTINGS.hero
  })

  const [currentIndex, setCurrentIndex] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const [failedImages, setFailedImages] = useState({})
  const touchStartX = useRef(null)
  const touchEndX = useRef(null)

  useEffect(() => {
    const unsub = subscribeToHomepageSettings((settings) => {
      if (settings?.hero) {
        setHeroData(settings.hero)
      }
    })

    const handleCustomUpdate = () => {
      try {
        const cached = localStorage.getItem('visualblink_homepage_settings')
        if (cached) {
          const parsed = JSON.parse(cached)
          if (parsed?.hero) setHeroData(parsed.hero)
        }
      } catch (e) { }
    }
    window.addEventListener('homepage_settings_updated', handleCustomUpdate)

    return () => {
      unsub()
      window.removeEventListener('homepage_settings_updated', handleCustomUpdate)
    }
  }, [])

  // Build active slides list cleanly (supports both multi-slide Hero Slider & legacy single bannerImage)
  const slides = useMemo(() => {
    const rawSlides = Array.isArray(heroData?.slides) ? heroData.slides : []
    const activeSlides = rawSlides.filter((s) => s && s.active !== false)
    const listToUse = activeSlides.length > 0 ? activeSlides : rawSlides

    if (listToUse.length > 0) {
      return listToUse.map((s, idx) => ({
        id: s.id || `hero_slide_${idx}`,
        title: s.title || heroData?.productTitle || 'VisualBlink Banner Showcase',
        image: resolveBannerSrc(s.image),
        mobileImage: s.mobileImage ? resolveBannerSrc(s.mobileImage) : '',
        linkUrl: (s.linkUrl || '').trim(),
        badgeText: (s.badgeText || '').trim(),
      }))
    }

    return [
      {
        id: 'hero_legacy_1',
        title: heroData?.productTitle || 'VisualBlink Banner Showcase',
        image: resolveBannerSrc(heroData?.bannerImage),
        mobileImage: '',
        linkUrl: 'products',
        badgeText: '',
      },
    ]
  }, [heroData])

  // Keep index within bounds when admin adds/removes slides
  useEffect(() => {
    if (currentIndex >= slides.length) {
      setCurrentIndex(0)
    }
  }, [slides.length, currentIndex])

  const autoPlayEnabled = heroData?.autoPlay !== false
  const autoPlayInterval = Math.max(2000, Number(heroData?.autoPlayInterval) || 4500)

  // Auto-play slider
  useEffect(() => {
    if (!autoPlayEnabled || isPaused || slides.length <= 1) return

    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % slides.length)
    }, autoPlayInterval)

    return () => clearInterval(timer)
  }, [autoPlayEnabled, isPaused, slides.length, autoPlayInterval])

  const handlePrev = (e) => {
    if (e) e.stopPropagation()
    setCurrentIndex((prev) => (prev - 1 + slides.length) % slides.length)
  }

  const handleNext = (e) => {
    if (e) e.stopPropagation()
    setCurrentIndex((prev) => (prev + 1) % slides.length)
  }

  const handleTouchStart = (e) => {
    setIsPaused(true)
    touchStartX.current = e.changedTouches?.[0]?.clientX ?? null
    touchEndX.current = null
  }

  const handleTouchMove = (e) => {
    touchEndX.current = e.changedTouches?.[0]?.clientX ?? null
  }

  const handleTouchEnd = () => {
    if (touchStartX.current !== null && touchEndX.current !== null && slides.length > 1) {
      const diff = touchStartX.current - touchEndX.current
      if (Math.abs(diff) > 40) {
        if (diff > 0) {
          handleNext()
        } else {
          handlePrev()
        }
      }
    }
    touchStartX.current = null
    touchEndX.current = null
    setIsPaused(false)
  }

  const handleBannerClick = (linkUrl) => {
    if (!linkUrl) return
    if (linkUrl.startsWith('http://') || linkUrl.startsWith('https://')) {
      window.open(linkUrl, '_blank', 'noopener,noreferrer')
      return
    }
    if (typeof setCurrentPage !== 'function') return

    const clean = linkUrl.replace(/^\/?\??/, '')
    if (clean.startsWith('products?')) {
      const queryPart = clean.split('?')[1] || ''
      const params = new URLSearchParams(queryPart)
      const extra = {}
      params.forEach((v, k) => {
        if (k !== 'page') extra[k] = v
      })
      setCurrentPage('products', extra, '#catalog')
    } else if (clean.includes('=')) {
      const params = new URLSearchParams(clean)
      const targetPage = params.get('page') || 'products'
      const extra = {}
      params.forEach((v, k) => {
        if (k !== 'page') extra[k] = v
      })
      setCurrentPage(targetPage, extra, targetPage === 'products' ? '#catalog' : '')
    } else {
      const targetPage = clean.split('#')[0] || 'products'
      const frag = clean.includes('#') ? `#${clean.split('#')[1]}` : (targetPage === 'products' ? '#catalog' : '')
      setCurrentPage(targetPage, {}, frag)
    }
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const activeSlide = slides[currentIndex] || slides[0]
  const desktopSrc = failedImages[`d_${activeSlide?.id}`] ? heroBannerImg : (activeSlide?.image || heroBannerImg)
  const mobileSrc = failedImages[`m_${activeSlide?.id}`]
    ? desktopSrc
    : (activeSlide?.mobileImage || desktopSrc)

  return (
    <section className="relative bg-white py-3 sm:py-5 border-b border-slate-100 overflow-hidden font-sans">
      {/* SEO-Only H1 Heading */}
      <h1
        className="sr-only"
        style={{
          position: 'absolute',
          width: '1px',
          height: '1px',
          padding: 0,
          margin: '-1px',
          overflow: 'hidden',
          clip: 'rect(0, 0, 0, 0)',
          whiteSpace: 'nowrap',
          border: 0,
          visibility: 'hidden'
        }}
      >
        visualblink | Premium Custom Printing &amp; Packaging Studio
      </h1>

      <div className="max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-6">
        <motion.div
          initial={{ opacity: 0, y: 14, scale: 0.99 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onClick={() => activeSlide?.linkUrl && handleBannerClick(activeSlide.linkUrl)}
          className={`relative w-full h-[200px] sm:h-[300px] md:h-[360px] lg:h-[500px] max-h-[500px] rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/80 shadow-md hover:shadow-xl transition-shadow duration-300 group select-none ${
            activeSlide?.linkUrl ? 'cursor-pointer' : ''
          }`}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSlide?.id || currentIndex}
              initial={{ opacity: 0.35, scale: 1.01 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0.35 }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
              className="w-full h-full relative"
            >
              {/* Mobile Banner View */}
              <img
                src={mobileSrc}
                onError={() =>
                  setFailedImages((prev) => ({ ...prev, [`m_${activeSlide?.id}`]: true }))
                }
                alt={activeSlide?.title || 'VisualBlink Banner'}
                className="sm:hidden w-full h-full object-contain object-center"
              />

              {/* Tablet & Desktop Banner View */}
              <img
                src={desktopSrc}
                onError={() =>
                  setFailedImages((prev) => ({ ...prev, [`d_${activeSlide?.id}`]: true }))
                }
                alt={activeSlide?.title || 'VisualBlink Banner'}
                className="hidden sm:block w-full h-full object-contain object-center group-hover:scale-[1.01] transition-transform duration-500"
              />

              {/* Optional Corner Badge (only displayed if configured by Admin) */}
              {activeSlide?.badgeText && (
                <div className="absolute top-3 right-3 sm:top-4 sm:right-4 bg-slate-900/80 backdrop-blur-md text-white text-[10px] sm:text-[11px] font-bold px-3 py-1 rounded-full border border-white/20 shadow-md pointer-events-none">
                  {activeSlide.badgeText}
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Left / Right Slider Controls */}
          {slides.length > 1 && (
            <>
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous banner slide"
                className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-20 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white/85 hover:bg-white text-slate-900 shadow-md backdrop-blur-xs flex items-center justify-center border border-slate-200/80 cursor-pointer transition-all sm:opacity-0 sm:group-hover:opacity-100"
              >
                <FiChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>

              <button
                type="button"
                onClick={handleNext}
                aria-label="Next banner slide"
                className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-20 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white/85 hover:bg-white text-slate-900 shadow-md backdrop-blur-xs flex items-center justify-center border border-slate-200/80 cursor-pointer transition-all sm:opacity-0 sm:group-hover:opacity-100"
              >
                <FiChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>

              {/* Pagination Dots */}
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute bottom-2.5 sm:bottom-3.5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 bg-slate-950/35 backdrop-blur-xs px-2.5 py-1.5 rounded-full"
              >
                {slides.map((s, idx) => (
                  <button
                    key={s.id || idx}
                    type="button"
                    onClick={() => setCurrentIndex(idx)}
                    aria-label={`Go to banner slide ${idx + 1}`}
                    className={`h-2 rounded-full transition-all border-none cursor-pointer ${
                      idx === currentIndex
                        ? 'w-6 bg-white shadow-xs'
                        : 'w-2 bg-white/55 hover:bg-white/85'
                    }`}
                  />
                ))}
              </div>
            </>
          )}
        </motion.div>
      </div>
    </section>
  )
}
