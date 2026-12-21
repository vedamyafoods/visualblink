import { useState, useEffect, useMemo } from 'react'
import {
  FiDownload,
  FiSearch,
  FiChevronLeft,
  FiChevronRight,
  FiShoppingCart,
  FiZap,
  FiLock,
  FiShield,
  FiVideo,
  FiArrowLeft,
  FiExternalLink,
  FiPrinter
} from 'react-icons/fi'
import { useAuth } from '../context/AuthContext'
import {
  subscribeToTemplates,
  incrementTemplateDownloadsInFirestore
} from '../services/firebase'

const createSlug = (str) =>
  (str || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

const formatPublishedDate = (dateStr) => {
  if (!dateStr) return 'Recent'
  try {
    const d = new Date(dateStr)
    if (Number.isNaN(d.getTime())) return dateStr
    return d.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })
  } catch {
    return dateStr
  }
}

// Clean starter templates shown ONLY if Admin hasn't uploaded any live templates yet
const STARTER_TEMPLATES = [
  {
    id: 'starter_tpl_1',
    slug: 'dry-ginger-powder-packaging-cdr',
    title: 'Dry Ginger Powder Packaging Design CDR - Editable CorelDraw Template',
    category: 'Packaging',
    isFree: true,
    price: 0,
    originalPrice: 0,
    discountPercent: 0,
    image: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&q=80&w=900',
    images: ['https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&q=80&w=900'],
    videoUrl: '',
    cdrFileUrl: '',
    fileType: 'CDR, JPG, PDF, EPS',
    dimension: '120×175×45 mm',
    fontUsed: 'Editable Text',
    designBy: 'VisualBlink Studio',
    publishedDate: '2026-12-15',
    downloadsCount: 185,
    totalSales: 185,
    description: 'Fully layered editable CorelDraw packaging template ready for CMYK offset printing with bleed and dielines included.'
  },
  {
    id: 'starter_tpl_2',
    slug: 'premium-basmati-rice-bag-packaging-cdr',
    title: 'Premium Basmati Rice Bag Packaging Design CDR - Fully Editable CorelDraw Template',
    category: 'Rice Bag',
    isFree: false,
    price: 299,
    originalPrice: 1499,
    discountPercent: 80,
    image: 'https://images.unsplash.com/photo-1586717791821-3f44a563fa4c?auto=format&fit=crop&q=80&w=900',
    images: ['https://images.unsplash.com/photo-1586717791821-3f44a563fa4c?auto=format&fit=crop&q=80&w=900'],
    videoUrl: '',
    cdrFileUrl: '',
    fileType: 'CDR, JPG, PDF, EPS',
    dimension: '380×460×90',
    fontUsed: 'Editable Text',
    designBy: 'VisualBlink Studio',
    publishedDate: '2026-12-18',
    downloadsCount: 42,
    totalSales: 42,
    description: 'High-impact export-grade Basmati Rice pouch packaging design in editable CorelDraw CDR + print-ready PDF.'
  }
]

const triggerDirectDownload = (fileUrl, fileName) => {
  if (!fileUrl) return
  try {
    const a = document.createElement('a')
    a.href = fileUrl
    a.target = '_blank'
    a.rel = 'noopener noreferrer'
    a.download = fileName || 'template-cdr-file'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
  } catch {
    window.open(fileUrl, '_blank', 'noopener,noreferrer')
  }
}

export function TemplatesPage({ setCurrentPage }) {
  const { addToCart } = useAuth()

  const [liveTemplates, setLiveTemplates] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [activeCategory, setActiveCategory] = useState('All')
  const [pricingFilter, setPricingFilter] = useState('all') // 'all' | 'free' | 'premium'
  const [designerFilter, setDesignerFilter] = useState('')
  const [selectedSlug, setSelectedSlug] = useState(() => {
    try {
      const sp = new URLSearchParams(window.location.search)
      return sp.get('slug') || ''
    } catch {
      return ''
    }
  })

  // Subscribe to Admin-managed Templates from Firestore
  useEffect(() => {
    const unsub = subscribeToTemplates((data) => {
      setLiveTemplates((data || []).filter((t) => t.active !== false))
    })
    return () => unsub()
  }, [])

  // Keep detail view synced with URL ?slug=
  useEffect(() => {
    const syncSlug = () => {
      try {
        const sp = new URLSearchParams(window.location.search)
        setSelectedSlug(sp.get('slug') || '')
      } catch {
        setSelectedSlug('')
      }
    }
    window.addEventListener('popstate', syncSlug)
    window.addEventListener('urlchange', syncSlug)
    return () => {
      window.removeEventListener('popstate', syncSlug)
      window.removeEventListener('urlchange', syncSlug)
    }
  }, [])

  const catalog = useMemo(() => {
    return liveTemplates.length > 0 ? liveTemplates : STARTER_TEMPLATES
  }, [liveTemplates])

  const selectedTemplate = useMemo(() => {
    if (!selectedSlug) return null
    const clean = selectedSlug.toLowerCase().trim()
    return catalog.find((t) => {
      const tSlug = (t.slug || createSlug(t.title)).toLowerCase()
      return tSlug === clean || t.id === selectedSlug
    }) || null
  }, [catalog, selectedSlug])

  const openTemplateDetail = (tpl) => {
    const slug = tpl.slug || createSlug(tpl.title) || tpl.id
    setSelectedSlug(slug)
    if (typeof setCurrentPage === 'function') {
      setCurrentPage('templates', { slug })
    }
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const backToTemplatesList = () => {
    setSelectedSlug('')
    if (typeof setCurrentPage === 'function') {
      setCurrentPage('templates')
    }
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const categories = useMemo(() => {
    const set = new Set(['All'])
    catalog.forEach((t) => {
      if (t.category) set.add(t.category)
    })
    return Array.from(set)
  }, [catalog])

  const filteredTemplates = useMemo(() => {
    return catalog.filter((t) => {
      if (activeCategory !== 'All' && t.category !== activeCategory) return false
      if (pricingFilter === 'free' && !t.isFree) return false
      if (pricingFilter === 'premium' && t.isFree) return false
      if (designerFilter && (t.designBy || '').toLowerCase() !== designerFilter.toLowerCase()) return false
      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase()
        return (
          (t.title || '').toLowerCase().includes(q) ||
          (t.category || '').toLowerCase().includes(q) ||
          (t.designBy || '').toLowerCase().includes(q) ||
          (t.fileType || '').toLowerCase().includes(q)
        )
      }
      return true
    })
  }, [catalog, activeCategory, pricingFilter, designerFilter, searchTerm])

  // Render Detail View (Screenshot 3 style) when a template is selected
  if (selectedTemplate) {
    return (
      <TemplateDetailView
        template={selectedTemplate}
        onBack={backToTemplatesList}
        onFilterByDesigner={(designerName) => {
          setDesignerFilter(designerName)
          backToTemplatesList()
        }}
        onAddToCart={(tpl, goCart = false) => {
          addToCart({
            id: tpl.id,
            name: tpl.title,
            qty: 1,
            unitPrice: tpl.price,
            totalPrice: tpl.price,
            image: tpl.image || tpl.images?.[0] || '',
            isTemplate: true,
            cdrFileUrl: tpl.cdrFileUrl || '',
            fileType: tpl.fileType || 'CDR',
            selectedOptions: {
              Category: tpl.category,
              FileType: tpl.fileType,
              Dimension: tpl.dimension
            }
          })
          if (goCart && typeof setCurrentPage === 'function') {
            setCurrentPage('cart')
          }
        }}
        setCurrentPage={setCurrentPage}
      />
    )
  }

  return (
    <div className="bg-[#0b0d10] font-sans min-h-screen text-white pb-20">
      {/* Header Banner */}
      <section className="bg-gradient-to-b from-[#07152F] to-[#0b0d10] border-b border-slate-800/80 py-10 sm:py-12">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-6 space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 mb-2">
                <button
                  type="button"
                  onClick={() => setCurrentPage && setCurrentPage('home')}
                  className="bg-transparent border-none p-0 text-slate-400 hover:text-white cursor-pointer font-semibold"
                >
                  Home
                </button>
                <span>/</span>
                <span className="text-emerald-400 font-bold">Templates &amp; Free CDR</span>
              </div>
              <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight m-0">
                Latest Designs &amp; CDR Templates
              </h1>
              <p className="text-slate-400 text-xs sm:text-sm mt-1.5 mb-0">
                Browse editable CorelDraw (.CDR), PSD, AI &amp; print-ready packaging templates curated for instant download.
              </p>
            </div>

            {/* Search Input */}
            <div className="relative w-full md:w-80">
              <FiSearch className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search CDR designs, rice bag, wedding..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white placeholder-slate-400 text-xs sm:text-sm font-semibold focus:outline-none focus:border-emerald-400"
              />
            </div>
          </div>

          {/* Filters Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="flex flex-wrap items-center gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold border cursor-pointer transition ${
                    activeCategory === cat
                      ? 'bg-emerald-500 text-slate-950 border-emerald-500'
                      : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-500'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              {designerFilter && (
                <button
                  type="button"
                  onClick={() => setDesignerFilter('')}
                  className="px-3 py-1.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/40 text-xs font-bold cursor-pointer"
                >
                  Designer: {designerFilter} ×
                </button>
              )}
              {[
                { id: 'all', label: 'All' },
                { id: 'free', label: 'Free Only' },
                { id: 'premium', label: 'Premium' }
              ].map((pf) => (
                <button
                  key={pf.id}
                  type="button"
                  onClick={() => setPricingFilter(pf.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition ${
                    pricingFilter === pf.id
                      ? 'bg-white text-slate-950 border-white'
                      : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-500'
                  }`}
                >
                  {pf.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Main Grid Matching Screenshot 2 */}
      <div className="max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-6 pt-8">
        {filteredTemplates.length === 0 ? (
          <div className="bg-[#15181e] rounded-2xl p-12 text-center border border-slate-800 space-y-3">
            <p className="text-base font-bold text-slate-300 m-0">No matching templates found.</p>
            <button
              type="button"
              onClick={() => {
                setSearchTerm('')
                setActiveCategory('All')
                setPricingFilter('all')
                setDesignerFilter('')
              }}
              className="px-5 py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs border-none cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-5">
            {filteredTemplates.map((item) => {
              const thumb = (item.images && item.images[0]) || item.image || 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&q=80&w=600'
              const downloads = item.downloadsCount ?? item.totalSales ?? 0

              return (
                <div
                  key={item.id}
                  onClick={() => openTemplateDetail(item)}
                  className="group bg-[#15171c] rounded-2xl overflow-hidden border border-slate-800 hover:border-amber-400/60 transition-all duration-300 flex flex-col justify-between cursor-pointer shadow-md"
                >
                  <div>
                    {/* Thumbnail */}
                    <div className="relative aspect-[4/4.1] w-full overflow-hidden bg-slate-900">
                      <img
                        src={thumb}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />

                      {/* FREE / PREMIUM Badge matching Screenshot 2 */}
                      <span
                        className={`absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider shadow ${
                          item.isFree
                            ? 'bg-[#22c55e] text-white'
                            : 'bg-[#facc15] text-slate-950'
                        }`}
                      >
                        {item.isFree ? 'FREE' : `◆ PREMIUM${item.price ? ` • ₹${item.price}` : ''}`}
                      </span>

                      {item.videoUrl && (
                        <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-md bg-black/75 text-white text-[10px] font-bold flex items-center gap-1 border border-white/15">
                          <FiVideo className="w-3 h-3 text-rose-400" /> Video
                        </span>
                      )}
                    </div>

                    {/* Title + Designer & Count */}
                    <div className="p-3.5 text-center space-y-2">
                      <h3 className="text-[13px] font-bold text-slate-100 group-hover:text-amber-300 transition-colors leading-snug line-clamp-2 min-h-[2.4rem] m-0">
                        {item.title}
                      </h3>

                      <div className="flex items-center justify-center gap-2 text-[11px] font-semibold">
                        <span className="text-slate-400 truncate">
                          Design By <span className="text-emerald-400">{item.designBy || 'VisualBlink'}</span>
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold text-[10px]">
                          ↓ {downloads}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Outline Download CTA matching Screenshot 2 */}
                  <div className="px-3.5 pb-3.5">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        openTemplateDetail(item)
                      }}
                      className="w-full py-2.5 px-3 rounded-xl bg-transparent hover:bg-amber-400 text-white hover:text-slate-950 font-bold text-xs border border-amber-400/70 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <FiDownload className="w-3.5 h-3.5" />
                      <span>{item.isFree ? 'Download Free CDR' : 'Download CDR'}</span>
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

function TemplateDetailView({
  template,
  onBack,
  onFilterByDesigner,
  onAddToCart,
  setCurrentPage
}) {
  const mediaSlides = useMemo(() => {
    const imgs = (Array.isArray(template.images) && template.images.length > 0
      ? template.images
      : (template.image ? [template.image] : [])
    ).map((url, idx) => ({ type: 'image', url, id: `img_${idx}` }))

    if (template.videoUrl) {
      imgs.push({ type: 'video', url: template.videoUrl, id: 'video_0' })
    }
    if (imgs.length === 0) {
      imgs.push({
        type: 'image',
        url: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&q=80&w=900',
        id: 'fallback_0'
      })
    }
    return imgs
  }, [template])

  const [activeSlideIdx, setActiveSlideIdx] = useState(0)
  const [addedMsg, setAddedMsg] = useState(false)
  const [localDownloads, setLocalDownloads] = useState(template.downloadsCount ?? template.totalSales ?? 0)

  useEffect(() => {
    setActiveSlideIdx(0)
    setAddedMsg(false)
    setLocalDownloads(template.downloadsCount ?? template.totalSales ?? 0)
  }, [template.id, template.downloadsCount, template.totalSales])

  const activeMedia = mediaSlides[activeSlideIdx] || mediaSlides[0]

  const handleFreeDownload = async () => {
    if (!template.cdrFileUrl) {
      alert('CDR file link is not attached yet. Please contact us on WhatsApp to receive this file.')
      return
    }
    triggerDirectDownload(template.cdrFileUrl, template.cdrFileName || `${template.slug || 'template'}.cdr`)
    setLocalDownloads((prev) => prev + 1)
    await incrementTemplateDownloadsInFirestore(template.id, localDownloads)
  }

  const handleWhatsAppDesigner = () => {
    const msg = encodeURIComponent(`Hello VisualBlink, I want customization / info about CDR template: ${template.title}`)
    window.open(`https://wa.me/919669155225?text=${msg}`, '_blank', 'noopener,noreferrer')
  }

  const specRows = [
    { label: 'File Type', value: template.fileType || 'CDR, JPG, PDF, EPS' },
    { label: 'Total Sales', value: `${localDownloads} Times`, hasFire: true },
    { label: 'Dimension', value: template.dimension || 'Scalable Vector' },
    { label: 'Font Used', value: template.fontUsed || 'Editable Text' },
    { label: 'Category', value: template.category || 'Packaging' },
    { label: 'Published', value: formatPublishedDate(template.publishedDate) }
  ]

  return (
    <div className="bg-white font-sans min-h-screen text-slate-900 pb-20">
      {/* Breadcrumb Bar matching Screenshot 3 */}
      <div className="bg-slate-50 border-b border-slate-200 py-3.5">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs sm:text-[13px] font-medium text-slate-500 min-w-0">
            <button
              type="button"
              onClick={() => setCurrentPage && setCurrentPage('home')}
              className="hover:text-[#025afc] bg-transparent border-none p-0 text-slate-500 font-semibold cursor-pointer"
            >
              Home
            </button>
            <span>/</span>
            <button
              type="button"
              onClick={onBack}
              className="hover:text-[#025afc] bg-transparent border-none p-0 text-slate-500 font-semibold cursor-pointer"
            >
              Templates
            </button>
            <span>/</span>
            <span className="text-slate-900 font-bold truncate max-w-[60vw]">{template.title}</span>
          </div>

          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#025afc] hover:underline bg-transparent border-none cursor-pointer"
          >
            <FiArrowLeft className="w-3.5 h-3.5" /> Back to All Templates
          </button>
        </div>
      </div>

      {/* Main Two-Column Detail View matching Screenshot 3 */}
      <div className="max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT COLUMN: Gallery + Video + Thumbnails */}
          <div className="lg:col-span-6 space-y-3.5">
            <div className="relative aspect-square max-h-[540px] w-full rounded-2xl overflow-hidden bg-slate-950 border border-slate-200 shadow-sm flex items-center justify-center">
              {activeMedia?.type === 'video' ? (
                <video
                  src={activeMedia.url}
                  controls
                  autoPlay
                  muted
                  loop
                  playsInline
                  className="w-full h-full object-contain bg-black"
                />
              ) : (
                <img
                  src={activeMedia?.url}
                  alt={template.title}
                  className="w-full h-full object-cover"
                />
              )}

              {mediaSlides.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => setActiveSlideIdx((prev) => (prev - 1 + mediaSlides.length) % mediaSlides.length)}
                    aria-label="Previous preview"
                    className="w-10 h-10 rounded-full bg-white/90 hover:bg-white text-slate-900 shadow-md flex items-center justify-center border-none cursor-pointer absolute left-3 top-1/2 -translate-y-1/2 z-10"
                  >
                    <FiChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveSlideIdx((prev) => (prev + 1) % mediaSlides.length)}
                    aria-label="Next preview"
                    className="w-10 h-10 rounded-full bg-white/90 hover:bg-white text-slate-900 shadow-md flex items-center justify-center border-none cursor-pointer absolute right-3 top-1/2 -translate-y-1/2 z-10"
                  >
                    <FiChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>

            {/* Thumbnail Strip (Images + Video Thumbnail) */}
            {mediaSlides.length > 1 && (
              <div className="flex flex-wrap items-center gap-2.5">
                {mediaSlides.map((slide, idx) => (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => setActiveSlideIdx(idx)}
                    className={`w-20 h-20 rounded-xl overflow-hidden border-2 cursor-pointer p-0 bg-slate-900 transition ${
                      idx === activeSlideIdx
                        ? 'border-slate-900 ring-2 ring-blue-500/30'
                        : 'border-slate-200 opacity-75 hover:opacity-100'
                    }`}
                  >
                    {slide.type === 'video' ? (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-slate-900 text-white gap-1">
                        <FiVideo className="w-5 h-5 text-rose-400" />
                        <span className="text-[10px] font-bold">Video</span>
                      </div>
                    ) : (
                      <img src={slide.url} alt={`Thumb ${idx + 1}`} className="w-full h-full object-cover" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* RIGHT COLUMN: Price Header + Dark Spec Card + CTAs matching Screenshot 3 */}
          <div className="lg:col-span-6 space-y-5">
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight mb-2">
                {template.title}
              </h1>

              {/* Price Row matching Screenshot 3 */}
              <div className="flex flex-wrap items-center gap-3">
                {template.isFree ? (
                  <span className="px-3.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-sm font-extrabold">
                    FREE CDR Template
                  </span>
                ) : (
                  <>
                    <span className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                      Rs. {Number(template.price || 0).toFixed(2)}
                    </span>
                    {Number(template.originalPrice) > Number(template.price) && (
                      <span className="text-base sm:text-lg text-slate-400 line-through font-semibold">
                        Rs. {Number(template.originalPrice).toFixed(2)}
                      </span>
                    )}
                    {Number(template.discountPercent) > 0 && (
                      <span className="px-2.5 py-0.5 rounded bg-emerald-100 text-emerald-700 text-xs font-extrabold">
                        -{template.discountPercent}%
                      </span>
                    )}
                  </>
                )}
              </div>
            </div>

            {/* Dark Specification Card matching Screenshot 3 */}
            <div className="bg-[#121316] text-white rounded-2xl p-5 sm:p-6 border border-slate-800 shadow-xl space-y-4">
              <div className="divide-y divide-slate-800/90 text-[13.5px]">
                {specRows.map((row) => (
                  <div key={row.label} className="py-3 flex items-center justify-between gap-4">
                    <span className="text-slate-400 font-medium flex items-center gap-1.5">
                      {row.label}
                      {row.hasFire && <span role="img" aria-label="popular">🔥</span>}
                    </span>
                    <span className="px-3 py-1 rounded-full border border-slate-700 bg-slate-900/80 text-white font-bold text-xs">
                      {row.value}
                    </span>
                  </div>
                ))}

                {/* Design By Row */}
                <div className="py-3 flex items-center justify-between gap-4">
                  <span className="text-slate-400 font-medium">Design By</span>
                  <button
                    type="button"
                    onClick={() => onFilterByDesigner(template.designBy || 'VisualBlink Studio')}
                    className="px-3 py-1 rounded-full border border-slate-600 bg-slate-900 text-white font-bold text-xs underline cursor-pointer hover:border-amber-400"
                  >
                    {template.designBy || 'VisualBlink Studio'}
                  </button>
                </div>
              </div>

              {/* Designer Quick Pills */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => onFilterByDesigner(template.designBy || 'VisualBlink Studio')}
                  className="px-3.5 py-1.5 rounded-full border border-amber-400/50 bg-amber-400/10 hover:bg-amber-400/20 text-amber-300 text-xs font-bold cursor-pointer transition"
                >
                  More Designs by {template.designBy || 'VisualBlink Studio'}
                </button>
                <button
                  type="button"
                  onClick={handleWhatsAppDesigner}
                  className="px-3.5 py-1.5 rounded-full border border-emerald-400/50 bg-emerald-400/10 hover:bg-emerald-400/20 text-emerald-300 text-xs font-bold cursor-pointer transition"
                >
                  Contact Designer
                </button>
              </div>

              {/* Trust Badges Strip */}
              <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 py-2 text-[11.5px] font-semibold text-slate-400 border-t border-slate-800/80">
                <span className="flex items-center gap-1.5">
                  <FiZap className="w-3.5 h-3.5 text-amber-400" /> Instant Download
                </span>
                <span className="flex items-center gap-1.5">
                  <FiShield className="w-3.5 h-3.5 text-amber-400" /> Secure Payment
                </span>
                <span className="flex items-center gap-1.5">
                  <FiLock className="w-3.5 h-3.5 text-amber-400" /> Lifetime Access
                </span>
              </div>

              {/* Action Buttons matching Screenshot 3 */}
              {template.isFree ? (
                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={handleFreeDownload}
                    className="w-full py-3.5 px-5 rounded-xl bg-[#a3e635] hover:bg-[#bef264] text-slate-950 font-extrabold text-sm flex items-center justify-center gap-2 border-none cursor-pointer transition shadow-lg"
                  >
                    <FiDownload className="w-4 h-4" />
                    <span>{template.cdrFileUrl ? 'Download Free CDR File Now' : 'Request / Download Free CDR'}</span>
                  </button>
                  {template.cdrFileUrl && (
                    <p className="text-[11px] text-center text-slate-400 m-0 flex items-center justify-center gap-1">
                      <FiExternalLink className="w-3 h-3" /> Direct file: {template.cdrFileName || 'Editable CDR'}
                    </p>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      onAddToCart(template, false)
                      setAddedMsg(true)
                      setTimeout(() => setAddedMsg(false), 3000)
                    }}
                    className="w-full py-3.5 px-4 rounded-xl bg-[#1b1d22] hover:bg-slate-800 text-white font-bold text-sm flex items-center justify-center gap-2 border border-slate-700 cursor-pointer transition"
                  >
                    <FiShoppingCart className="w-4 h-4 text-[#a3e635]" />
                    <span>{addedMsg ? 'Added to Cart!' : 'Add to Cart'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onAddToCart(template, true)}
                    className="w-full py-3.5 px-4 rounded-xl bg-[#a3e635] hover:bg-[#bef264] text-slate-950 font-extrabold text-sm flex items-center justify-center gap-2 border-none cursor-pointer transition shadow-lg"
                  >
                    <FiZap className="w-4 h-4" />
                    <span>Buy Now — Rs. {Number(template.price || 0).toFixed(2)}</span>
                  </button>
                </div>
              )}
            </div>

            {/* "Need this printed?" Box matching Screenshot 3 bottom right */}
            <div className="bg-gradient-to-r from-[#07152F] to-[#0f294a] text-white rounded-2xl p-5 border border-slate-800 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-extrabold text-white m-0">Need this printed?</h3>
                <p className="text-xs text-slate-300 m-0 mt-0.5">
                  Get custom offset/digital printing &amp; doorstep delivery by VisualBlink.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCurrentPage && setCurrentPage('quote')}
                className="px-4 py-2 rounded-xl bg-white hover:bg-blue-50 text-slate-950 font-bold text-xs flex items-center gap-1.5 border-none cursor-pointer shrink-0"
              >
                <FiPrinter className="w-3.5 h-3.5 text-[#025afc]" /> Get Print Quote
              </button>
            </div>
          </div>
        </div>

        {/* Full Template Description Section */}
        {template.description && (
          <div className="mt-10 bg-slate-50 rounded-2xl p-6 border border-slate-200 space-y-2">
            <h3 className="text-base font-extrabold text-slate-900 m-0">Template Description &amp; Details</h3>
            <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line m-0">
              {template.description}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
