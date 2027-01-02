import { useState, useEffect, useMemo, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FiChevronLeft,
  FiChevronRight,
  FiPlay,
  FiPause,
  FiMaximize2,
  FiX,
  FiArrowRight,
  FiLayers
} from 'react-icons/fi'
import { FaWhatsapp } from 'react-icons/fa6'
import { subscribeToOurWorks } from '../services/firebase'

export function OurWorksPage({ setCurrentPage }) {
  const [works, setWorks] = useState([])
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [activeIndex, setActiveIndex] = useState(0)
  const [isAutoPlaying, setIsAutoPlaying] = useState(true)
  const [isHoveringStage, setIsHoveringStage] = useState(false)
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const scrollTrackRef = useRef(null)
  const lastWheelRef = useRef(0)

  useEffect(() => {
    const unsub = subscribeToOurWorks((list) => {
      const visible = (Array.isArray(list) ? list : []).filter((w) => w.active !== false && w.image)
      setWorks(visible)
    })
    return () => unsub()
  }, [])

  const categories = useMemo(() => {
    const cats = new Set(['All'])
    works.forEach((w) => {
      if (w.category && w.category.trim()) cats.add(w.category.trim())
    })
    return Array.from(cats)
  }, [works])

  const filteredWorks = useMemo(() => {
    if (selectedCategory === 'All') return works
    return works.filter((w) => (w.category || '').trim() === selectedCategory)
  }, [works, selectedCategory])

  useEffect(() => {
    setActiveIndex(0)
  }, [selectedCategory, filteredWorks.length])

  // Continuous gentle train-coach progression unless paused, hovering, or fullscreen
  useEffect(() => {
    if (!isAutoPlaying || isHoveringStage || lightboxOpen || filteredWorks.length <= 1) return
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % filteredWorks.length)
    }, 3400)
    return () => clearInterval(timer)
  }, [isAutoPlaying, isHoveringStage, lightboxOpen, filteredWorks.length])

  // Interactive scroll-linked train coach progression while scrolling through the Train Track Zone
  useEffect(() => {
    if (filteredWorks.length <= 1) return
    const onScroll = () => {
      const trackEl = scrollTrackRef.current
      if (!trackEl) return
      const rect = trackEl.getBoundingClientRect()
      const scrollable = trackEl.offsetHeight - window.innerHeight
      if (scrollable <= 40) return
      // Only engage scroll-driven switching when the user is actively scrolling inside the sticky track
      if (rect.top <= 40 && rect.bottom >= window.innerHeight - 40) {
        const progress = Math.min(0.9999, Math.max(0, -rect.top / scrollable))
        const targetCoach = Math.floor(progress * filteredWorks.length)
        setActiveIndex((prev) => (prev !== targetCoach ? targetCoach : prev))
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [filteredWorks.length])

  // Support keyboard arrows when viewing gallery or lightbox
  useEffect(() => {
    const onKeyDown = (e) => {
      if (filteredWorks.length <= 1) return
      if (e.key === 'ArrowRight') {
        setActiveIndex((prev) => (prev + 1) % filteredWorks.length)
      } else if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) => (prev - 1 + filteredWorks.length) % filteredWorks.length)
      } else if (e.key === 'Escape' && lightboxOpen) {
        setLightboxOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [filteredWorks.length, lightboxOpen])

  const handleStep = (delta) => {
    if (filteredWorks.length <= 1) return
    setActiveIndex((prev) => (prev + delta + filteredWorks.length) % filteredWorks.length)
  }

  // Horizontal mouse-wheel nudge inside train rail
  const handleRailWheel = (e) => {
    if (filteredWorks.length <= 1) return
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 20) {
      const now = Date.now()
      if (now - lastWheelRef.current < 450) return
      lastWheelRef.current = now
      handleStep(e.deltaX > 0 ? 1 : -1)
    }
  }

  const currentWork = filteredWorks[activeIndex] || filteredWorks[0] || null
  const prevWork = filteredWorks.length > 1 ? filteredWorks[(activeIndex - 1 + filteredWorks.length) % filteredWorks.length] : null
  const nextWork = filteredWorks.length > 1 ? filteredWorks[(activeIndex + 1) % filteredWorks.length] : null

  const whatsappUrl = currentWork
    ? `https://wa.me/918824054829?text=${encodeURIComponent(
        `Hi Visual Blink, I liked this work from your gallery ("${currentWork.title || 'Portfolio Showcase'}") and want something similar.`
      )}`
    : 'https://wa.me/918824054829'

  // Dynamic sticky scroll height proportional to number of coaches (capped nicely so it feels natural)
  const trackOuterHeight = filteredWorks.length > 1
    ? `${Math.min(Math.max(filteredWorks.length * 42, 140), 340)}vh`
    : 'auto'

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-50 font-sans text-[#0F172A]">
      {/* Page Intro + Category Filter Chips */}
      <div className="max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-6 pt-8 sm:pt-10 pb-5">
        <div className="flex flex-col items-center text-center max-w-2xl mx-auto">
          <div className="flex items-center justify-center gap-2 mb-2">
            <span className="text-[#025afc] text-[11px] font-bold tracking-widest uppercase">
              INTERACTIVE GALLERY
            </span>
            <span className="h-[2px] w-7 bg-gradient-to-r from-[#05defd] to-[#6a32f0] rounded-full" />
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-[#0F172A] tracking-tight leading-tight m-0">
            Our <span className="text-gradient">Works</span> Train Showcase
          </h1>

          <p className="text-slate-500 text-sm sm:text-base mt-2 mb-5">
            Scroll down or let the showcase glide — every photo glides across the stage like connected train coaches in high-focus product view.
          </p>
        </div>

        {/* Category Pills + Playback Status */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-y border-slate-200/80 py-3">
          <div className="flex flex-wrap items-center gap-2">
            {categories.map((cat) => {
              const active = selectedCategory === cat
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all border cursor-pointer ${
                    active
                      ? 'bg-[#025afc] text-white border-[#025afc] shadow-sm'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-blue-300 hover:text-[#025afc]'
                  }`}
                >
                  {cat}
                </button>
              )
            })}
          </div>

          <div className="flex items-center gap-2.5 ml-auto">
            <span className="text-xs font-extrabold text-slate-500 bg-slate-100 px-3 py-1.5 rounded-full">
              Coach {String(activeIndex + 1).padStart(2, '0')} / {String(filteredWorks.length || 1).padStart(2, '0')}
            </span>
            <button
              type="button"
              onClick={() => setIsAutoPlaying((p) => !p)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold border cursor-pointer transition ${
                isAutoPlaying
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-slate-100 text-slate-700 border-slate-200'
              }`}
            >
              {isAutoPlaying ? <FiPause className="w-3.5 h-3.5" /> : <FiPlay className="w-3.5 h-3.5" />}
              <span>{isAutoPlaying ? 'Auto-Gliding' : 'Paused'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Scroll-Driven Sticky Train Stage */}
      {!currentWork ? (
        <div className="max-w-3xl mx-auto px-4 py-20 text-center">
          <FiLayers className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-slate-800">No showcase photos found</h3>
          <p className="text-sm text-slate-500 mt-1">
            Upload photos from the Admin Panel &rarr; Our Works Gallery to display them here.
          </p>
        </div>
      ) : (
        <div
          ref={scrollTrackRef}
          style={{ minHeight: trackOuterHeight }}
          className="relative"
        >
          <div
            className="lg:sticky lg:top-20 py-4 sm:py-6 overflow-hidden"
            onMouseEnter={() => setIsHoveringStage(true)}
            onMouseLeave={() => setIsHoveringStage(false)}
            onWheel={handleRailWheel}
          >
            <div className="max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-6">
              {/* Train Coach Track Line */}
              <div className="relative flex items-center justify-center gap-4 lg:gap-6">
                {/* Left Adjacent Train Coach (Desktop peek) */}
                {prevWork && filteredWorks.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleStep(-1)}
                    aria-label="Previous coach"
                    className="hidden lg:block relative w-[20%] xl:w-[22%] h-[320px] xl:h-[380px] rounded-2xl overflow-hidden border border-slate-200/80 bg-white shadow-md opacity-55 hover:opacity-85 scale-92 transition-all duration-500 cursor-pointer p-0 shrink-0"
                  >
                    <img
                      src={prevWork.image}
                      alt={prevWork.title || 'Previous work'}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-slate-900/20" />
                    {/* Rail Coupler visual */}
                    <span className="absolute top-1/2 -right-2 w-4 h-3 bg-slate-800 rounded-l-full shadow-md" />
                  </button>
                )}

                {/* Center Primary Product-Spotlight Train Coach */}
                <div className="relative flex-1 max-w-4xl rounded-3xl overflow-hidden bg-slate-950 border border-slate-200/90 shadow-2xl">
                  {/* Coach Window Frame */}
                  <div className="relative h-[300px] sm:h-[430px] lg:h-[490px] w-full flex items-center justify-center overflow-hidden">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={currentWork.id || currentWork.image}
                        initial={{ opacity: 0, x: 50, scale: 0.98 }}
                        animate={{ opacity: 1, x: 0, scale: 1 }}
                        exit={{ opacity: 0, x: -50, scale: 0.98 }}
                        transition={{ duration: 0.42, ease: 'easeOut' }}
                        className="relative w-full h-full flex items-center justify-center"
                      >
                        {/* Soft ambient blur fill so portrait & wide photos always fill gracefully */}
                        <img
                          src={currentWork.image}
                          alt=""
                          aria-hidden="true"
                          className="absolute inset-0 w-full h-full object-cover blur-2xl scale-110 opacity-45"
                        />
                        <img
                          src={currentWork.image}
                          alt={currentWork.title || 'Featured Work'}
                          onClick={() => setLightboxOpen(true)}
                          className="relative z-10 max-w-full max-h-full object-contain cursor-zoom-in p-2 sm:p-4 drop-shadow-2xl"
                        />
                      </motion.div>
                    </AnimatePresence>

                    {/* Prev/Next Stage Floating Controls */}
                    {filteredWorks.length > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleStep(-1)}
                          aria-label="Previous work coach"
                          className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/90 hover:bg-white text-slate-900 flex items-center justify-center shadow-lg border-none cursor-pointer transition-transform hover:scale-105"
                        >
                          <FiChevronLeft className="w-5 h-5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStep(1)}
                          aria-label="Next work coach"
                          className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/90 hover:bg-white text-slate-900 flex items-center justify-center shadow-lg border-none cursor-pointer transition-transform hover:scale-105"
                        >
                          <FiChevronRight className="w-5 h-5" />
                        </button>
                      </>
                    )}

                    <button
                      type="button"
                      onClick={() => setLightboxOpen(true)}
                      className="absolute top-3.5 right-3.5 z-20 px-3 py-1.5 rounded-full bg-black/65 hover:bg-black text-white text-[11px] font-bold flex items-center gap-1.5 border border-white/20 backdrop-blur-xs cursor-pointer"
                    >
                      <FiMaximize2 className="w-3.5 h-3.5" /> Zoom View
                    </button>
                  </div>

                  {/* Product-Highlight Style Caption & Action Strip */}
                  <div className="bg-white px-5 sm:px-7 py-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex flex-col text-left">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-[#025afc] text-[10.5px] font-extrabold uppercase tracking-wider">
                          {currentWork.category || 'Showcase Work'}
                        </span>
                        <span className="text-[11px] font-bold text-slate-400">
                          Coach #{String(activeIndex + 1).padStart(2, '0')}
                        </span>
                      </div>
                      <h2 className="text-lg sm:text-xl font-extrabold text-[#0F172A] m-0">
                        {currentWork.title || 'Visual Blink Print Execution'}
                      </h2>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-bold shadow-sm transition-all no-underline"
                      >
                        <FaWhatsapp className="w-4 h-4" />
                        <span>Order Similar Design</span>
                      </a>

                      <button
                        type="button"
                        onClick={() => setCurrentPage?.('products')}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-slate-900 hover:bg-[#025afc] text-white text-xs font-bold border-none cursor-pointer transition-all"
                      >
                        <span>Browse Products</span>
                        <FiArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Right Adjacent Train Coach (Desktop peek) */}
                {nextWork && filteredWorks.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleStep(1)}
                    aria-label="Next coach"
                    className="hidden lg:block relative w-[20%] xl:w-[22%] h-[320px] xl:h-[380px] rounded-2xl overflow-hidden border border-slate-200/80 bg-white shadow-md opacity-55 hover:opacity-85 scale-92 transition-all duration-500 cursor-pointer p-0 shrink-0"
                  >
                    <img
                      src={nextWork.image}
                      alt={nextWork.title || 'Next work'}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-slate-900/20" />
                    <span className="absolute top-1/2 -left-2 w-4 h-3 bg-slate-800 rounded-r-full shadow-md" />
                  </button>
                )}
              </div>

              {/* Connected Mini-Train Coach Rail Thumbnails */}
              {filteredWorks.length > 1 && (
                <div className="mt-5 relative">
                  <div className="h-[2px] bg-slate-200 rounded-full w-full mb-3 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#05defd] via-[#025afc] to-[#6a32f0] transition-all duration-300"
                      style={{ width: `${((activeIndex + 1) / filteredWorks.length) * 100}%` }}
                    />
                  </div>

                  <div className="flex items-center gap-2.5 overflow-x-auto pb-2 scrollbar-none">
                    {filteredWorks.map((item, idx) => {
                      const isActive = idx === activeIndex
                      return (
                        <button
                          key={item.id || idx}
                          type="button"
                          onClick={() => setActiveIndex(idx)}
                          className={`relative flex-shrink-0 w-24 sm:w-28 h-16 sm:h-18 rounded-xl overflow-hidden transition-all cursor-pointer p-0 ${
                            isActive
                              ? 'ring-2 ring-[#025afc] ring-offset-2 scale-102 shadow-md border-none'
                              : 'border border-slate-200 opacity-65 hover:opacity-100'
                          }`}
                        >
                          <img
                            src={item.image}
                            alt={item.title || `Coach ${idx + 1}`}
                            className="w-full h-full object-cover"
                          />
                          <span
                            className={`absolute bottom-1 left-1 px-1.5 py-0.5 rounded text-[9px] font-extrabold ${
                              isActive ? 'bg-[#025afc] text-white' : 'bg-black/65 text-white'
                            }`}
                          >
                            #{idx + 1}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Full Clean Photo Wall below the interactive rail */}
      {filteredWorks.length > 0 && (
        <div className="max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-6 pt-8 pb-16 border-t border-slate-200/80">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl font-extrabold text-[#0F172A] m-0">All Showcase Photos</h3>
              <p className="text-xs text-slate-500 m-0 mt-0.5">
                Click any photo to jump to it on the showcase rail or view fullscreen
              </p>
            </div>
            <span className="text-xs font-bold text-slate-500">{filteredWorks.length} item(s)</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
            {filteredWorks.map((item, idx) => (
              <div
                key={item.id || idx}
                onClick={() => {
                  setActiveIndex(idx)
                  setLightboxOpen(true)
                }}
                className={`group relative aspect-[4/3] rounded-2xl overflow-hidden bg-slate-100 border transition-all cursor-pointer ${
                  idx === activeIndex
                    ? 'border-[#025afc] ring-2 ring-[#025afc]/25 shadow-lg'
                    : 'border-slate-200 hover:shadow-md'
                }`}
              >
                <img
                  src={item.image}
                  alt={item.title || `Work ${idx + 1}`}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent opacity-80" />
                <div className="absolute bottom-2.5 left-3 right-3 text-left">
                  {item.category && (
                    <span className="inline-block px-2 py-0.5 rounded-full bg-white/95 text-[#025afc] text-[9.5px] font-extrabold uppercase mb-1">
                      {item.category}
                    </span>
                  )}
                  <p className="text-xs sm:text-[13px] font-bold text-white line-clamp-1 m-0">
                    {item.title || 'Visual Blink Work'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Fullscreen Lightbox */}
      {lightboxOpen && currentWork && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-sm flex flex-col justify-between p-4 sm:p-6"
          onClick={() => setLightboxOpen(false)}
        >
          <div className="flex items-center justify-between text-white">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-cyan-400">
                {currentWork.category || 'Our Works'} • {activeIndex + 1} / {filteredWorks.length}
              </span>
              <h3 className="text-base sm:text-lg font-extrabold m-0">{currentWork.title || 'Visual Blink Work'}</h3>
            </div>
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center border-none cursor-pointer"
            >
              <FiX className="w-5 h-5" />
            </button>
          </div>

          <div
            className="relative flex-1 flex items-center justify-center my-4 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={currentWork.image}
              alt={currentWork.title || 'Full Showcase'}
              className="max-w-full max-h-[78vh] object-contain rounded-xl shadow-2xl"
            />
            {filteredWorks.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => handleStep(-1)}
                  className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/60 hover:bg-black text-white flex items-center justify-center border border-white/20 cursor-pointer"
                >
                  <FiChevronLeft className="w-6 h-6" />
                </button>
                <button
                  type="button"
                  onClick={() => handleStep(1)}
                  className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/60 hover:bg-black text-white flex items-center justify-center border border-white/20 cursor-pointer"
                >
                  <FiChevronRight className="w-6 h-6" />
                </button>
              </>
            )}
          </div>

          <div className="flex justify-center" onClick={(e) => e.stopPropagation()}>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#16A34A] hover:bg-[#15803D] text-white text-xs sm:text-sm font-bold no-underline shadow-lg"
            >
              <FaWhatsapp className="w-4 h-4" /> Enquire About This Work
            </a>
          </div>
        </div>
      )}
    </div>
  )
}
