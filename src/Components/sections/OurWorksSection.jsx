import { useState, useEffect, useMemo } from 'react'
import { motion } from 'framer-motion'
import { FiArrowRight, FiMaximize2, FiX, FiChevronLeft, FiChevronRight } from 'react-icons/fi'
import { subscribeToOurWorks } from '../../services/firebase'

export function OurWorksSection({ setCurrentPage }) {
  const [works, setWorks] = useState([])
  const [paused, setPaused] = useState(false)
  const [previewIdx, setPreviewIdx] = useState(null)

  useEffect(() => {
    const unsub = subscribeToOurWorks((list) => {
      const visible = (Array.isArray(list) ? list : []).filter((w) => w.active !== false && w.image)
      setWorks(visible)
    })
    return () => unsub()
  }, [])

  const openFullPage = () => {
    if (typeof setCurrentPage === 'function') {
      setCurrentPage('our-works')
    }
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // Duplicate list to run an endless seamless train marquee across the viewport
  const trackItems = useMemo(() => {
    if (works.length === 0) return []
    const repeated = works.length < 5 ? [...works, ...works, ...works] : [...works, ...works]
    return repeated
  }, [works])

  if (works.length === 0) return null

  const activePreview = previewIdx !== null ? works[previewIdx % works.length] : null

  return (
    <section className="py-14 lg:py-18 bg-gradient-to-b from-slate-50/70 to-white font-sans overflow-hidden border-t border-slate-100">
      <div className="max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-6 mb-9">
        {/* Centered Header matching ShopByCategory styling */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.45 }}
          className="flex flex-col items-center text-center max-w-2xl mx-auto"
        >
          <div className="flex items-center justify-center gap-2 mb-2">
            <span className="text-[#025afc] text-[11px] font-bold tracking-widest uppercase">
              OUR PORTFOLIO
            </span>
            <span className="h-[2px] w-7 bg-gradient-to-r from-[#05defd] to-[#6a32f0] rounded-full" />
          </div>

          <h2 className="text-3xl sm:text-4xl font-bold text-[#0F172A] tracking-tight leading-tight">
            Showcase of <span className="text-gradient">Our Works</span>
          </h2>

          <p className="text-slate-500 text-sm sm:text-base mt-2.5">
            Real print executions, packaging boxes, cards &amp; creative brand visuals — continuously rolling across our showcase line
          </p>

          <button
            type="button"
            onClick={openFullPage}
            className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-slate-900 hover:bg-[#025afc] text-white text-xs sm:text-[13px] font-bold border-none cursor-pointer transition-all shadow-sm hover:shadow-md group"
          >
            <span>Explore Interactive Train Gallery</span>
            <FiArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </button>
        </motion.div>
      </div>

      {/* Auto-gliding continuous train track */}
      <div
        className="relative w-full overflow-hidden py-2"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <div className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-24 bg-gradient-to-r from-white to-transparent z-10" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-24 bg-gradient-to-l from-white to-transparent z-10" />

        <div
          className="flex gap-5 sm:gap-6 w-max will-change-transform"
          style={{
            animation: 'ourWorksTrainScroll 42s linear infinite',
            animationPlayState: paused ? 'paused' : 'running'
          }}
        >
          {trackItems.map((item, idx) => {
            const realIndex = idx % works.length
            return (
              <div
                key={`${item.id || 'work'}-${idx}`}
                onClick={() => setPreviewIdx(realIndex)}
                className="group relative flex-shrink-0 w-[260px] sm:w-[320px] md:w-[360px] aspect-[4/3] rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/90 shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer"
              >
                <img
                  src={item.image}
                  alt={item.title || 'Visual Blink Work'}
                  loading="lazy"
                  className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-106"
                />

                {/* Subtle bottom gradient + hover badge */}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/15 to-transparent opacity-85 group-hover:opacity-95 transition-opacity" />

                <div className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 text-slate-900 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-sm">
                  <FiMaximize2 className="w-3.5 h-3.5" />
                </div>

                <div className="absolute bottom-3.5 left-3.5 right-3.5 flex flex-col gap-1 text-left">
                  {item.category && (
                    <span className="inline-block w-fit px-2.5 py-0.5 rounded-full bg-white/95 text-[#025afc] text-[10px] font-extrabold uppercase tracking-wider shadow-xs">
                      {item.category}
                    </span>
                  )}
                  {item.title && (
                    <h3 className="text-white text-sm sm:text-[15px] font-bold leading-snug line-clamp-1 m-0 drop-shadow-xs">
                      {item.title}
                    </h3>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Inline keyframe style */}
      <style>{`
        @keyframes ourWorksTrainScroll {
          0% { transform: translate3d(0, 0, 0); }
          100% { transform: translate3d(-50%, 0, 0); }
        }
      `}</style>

      {/* Quick Lightbox Preview Modal */}
      {activePreview && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setPreviewIdx(null)}
        >
          <div
            className="relative max-w-4xl w-full bg-slate-900 rounded-3xl overflow-hidden border border-white/15 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setPreviewIdx(null)}
              className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-black/60 hover:bg-black text-white flex items-center justify-center border border-white/20 cursor-pointer"
              aria-label="Close Preview"
            >
              <FiX className="w-4 h-4" />
            </button>

            <div className="relative bg-black flex items-center justify-center max-h-[72vh]">
              <img
                src={activePreview.image}
                alt={activePreview.title || 'Work Preview'}
                className="w-full max-h-[70vh] object-contain"
              />
              {works.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => setPreviewIdx((prev) => (prev - 1 + works.length) % works.length)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 hover:bg-black text-white flex items-center justify-center border border-white/20 cursor-pointer"
                    aria-label="Previous work"
                  >
                    <FiChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewIdx((prev) => (prev + 1) % works.length)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 hover:bg-black text-white flex items-center justify-center border border-white/20 cursor-pointer"
                    aria-label="Next work"
                  >
                    <FiChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>

            <div className="px-6 py-4 flex flex-wrap items-center justify-between gap-3 bg-slate-900 border-t border-white/10">
              <div>
                {activePreview.category && (
                  <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-400">
                    {activePreview.category}
                  </span>
                )}
                <h4 className="text-base font-bold text-white m-0 mt-0.5">
                  {activePreview.title || 'Visual Blink Showcase'}
                </h4>
              </div>

              <button
                type="button"
                onClick={() => {
                  setPreviewIdx(null)
                  openFullPage()
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-[#025afc] to-[#6a32f0] text-white text-xs font-bold border-none cursor-pointer"
              >
                <span>Open Interactive Gallery</span>
                <FiArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
