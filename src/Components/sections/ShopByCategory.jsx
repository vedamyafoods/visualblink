
import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import * as FiIcons from 'react-icons/fi'
import { subscribeToHomepageCategories } from '../../services/firebase'

export function ShopByCategory({ setCurrentPage }) {
  const [categoriesList, setCategoriesList] = useState([])
  const sliderRef = useRef(null)

  // Subscribe to Firebase Categories
  useEffect(() => {
    const fallbackCategories = [
      {
        title: 'Business Cards',
        sub: 'Premium cards with foil & matte finishes',
        query: 'Business Cards',
        icon: 'FiCreditCard',
        img: 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&q=80&w=600',
      },
      {
        title: 'Brochures & Flyers',
        sub: 'Professional marketing materials',
        query: 'Brochures',
        icon: 'FiBookOpen',
        img: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=600',
      },
      {
        title: 'Posters & Banners',
        sub: 'Outdoor & event displays',
        query: 'Posters',
        icon: 'FiTv',
        img: 'https://images.unsplash.com/photo-1572949645841-094f3a9c4c94?auto=format&fit=crop&q=80&w=600',
      },
      {
        title: 'Invitations',
        sub: 'Beautiful invitations for special occasions',
        query: 'Gifts',
        icon: 'FiGift',
        img: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&q=80&w=600',
      },
      {
        title: 'Stickers & Labels',
        sub: 'Custom die-cut vinyl & roll labels',
        query: 'Labels & Stickers',
        icon: 'FiTag',
        img: 'https://images.unsplash.com/photo-1572375992501-4b0892d50c69?auto=format&fit=crop&q=80&w=600',
      },
      {
        title: 'Custom Packaging',
        sub: 'Custom mailer boxes & packaging',
        query: 'Packaging',
        icon: 'FiBox',
        img: 'https://images.unsplash.com/photo-1586953208448-b95a79798f07?auto=format&fit=crop&q=80&w=600',
      },
      {
        title: 'Stationery',
        sub: 'Branded letterheads & notebooks',
        query: 'Stationery',
        icon: 'FiFileText',
        img: 'https://images.unsplash.com/photo-1586717791821-3f44a563fa4c?auto=format&fit=crop&q=80&w=600',
      },
      {
        title: 'Photo Printing',
        sub: 'High quality prints & canvas frames',
        query: 'Displays',
        icon: 'FiImage',
        img: 'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&q=80&w=600',
      },
    ]

    const unsub = subscribeToHomepageCategories((data) => {
      setCategoriesList(
        data && data.length > 0 ? data : fallbackCategories
      )
    })

    return () => {
      if (typeof unsub === 'function') unsub()
    }
  }, [])

  // Category Navigation
  const handleLink = (categoryQuery) => {
    if (typeof setCurrentPage === 'function') {
      setCurrentPage(
        'products',
        categoryQuery ? { category: categoryQuery } : {},
        '#catalog'
      )
    }

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    })
  }

  // Slider Navigation
  const scrollSlider = (direction) => {
    if (!sliderRef.current) return

    const slider = sliderRef.current
    const firstCard = slider.querySelector('[data-category-card]')

    if (!firstCard) return

    const cardWidth = firstCard.getBoundingClientRect().width
    const gap = 16

    slider.scrollBy({
      left:
        direction === 'right'
          ? cardWidth + gap
          : -(cardWidth + gap),
      behavior: 'smooth',
    })
  }

  return (
    <section className="py-9 bg-[#F9FAFB] font-sans border-b border-[#E2E8F0]">

      <div className="max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-6">

        {/* ================= SECTION HEADER ================= */}

        <div className="relative mb-8 sm:mb-9">

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center text-center"
          >

            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-[#025afc] text-[14px] font-bold tracking-widest uppercase">
                OUR PRODUCTS
              </span>

              <span className="h-[2px] w-8 bg-gradient-to-r from-[#05defd] to-[#6a32f0] rounded-full" />
            </div>

            <h2 className="text-3xl sm:text-4xl font-bold text-[#0F172A] tracking-tight">
              Shop by <span className="text-gradient">Category</span>
            </h2>

            <p className="text-slate-500 text-sm sm:text-[15px] mt-2">
              Explore our wide range of premium printing products
            </p>

          </motion.div>

          {/* Desktop View All */}
          <button
            type="button"
            onClick={() => handleLink()}
            className="
              hidden sm:flex
              absolute right-0 top-3
              items-center gap-1.5
              text-[14px] font-bold
              text-[#025afc]
              hover:text-[#6a32f0]
              transition-colors
              bg-transparent border-none cursor-pointer
            "
          >
            View All
            <FiIcons.FiArrowRight size={16} />
          </button>

        </div>

        {/* ================= CATEGORY SLIDER ================= */}

        <div className="relative group/slider">

          {/* Slider Track */}

          <div
            ref={sliderRef}
            className="
              flex gap-4
              overflow-x-auto
              scroll-smooth
              snap-x snap-mandatory
              pb-3 px-1
              [&::-webkit-scrollbar]:hidden
              [-ms-overflow-style:none]
              [scrollbar-width:none]
            "
          >

            {categoriesList.map((cat, idx) => {

              const Icon =
                typeof cat.icon === 'string'
                  ? FiIcons[cat.icon]
                  : cat.icon

              return (
                <motion.div
                  key={cat.id || cat.title || idx}
                  data-category-card
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  whileHover={{ y: -6, scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  viewport={{ once: true }}
                  transition={{
                    delay: idx * 0.04,
                    duration: 0.3,
                  }}
                  onClick={() => handleLink(cat.query)}

                  className="
                    group/card
                    snap-start
                    shrink-0

                    w-[190px]
                    sm:w-[210px]

                    lg:w-[calc((100%-64px)/5)]
                    lg:min-w-0

                    h-[290px]

                    bg-white
                    rounded-[22px]
                    border border-slate-200

                    hover:border-[#025afc]/30
                    hover:shadow-lg
                    hover:-translate-y-1

                    transition-all duration-300
                    cursor-pointer
                    overflow-hidden

                    flex flex-col
                    p-3
                  "
                >

                  {/* IMAGE CONTAINER */}

                  <div
                    className="
                      relative
                      w-full
                      h-[155px]
                      shrink-0
                      rounded-[15px]
                      overflow-hidden
                      bg-[#F5F7FA]
                    "
                  >

                    {cat.img ? (
                      <img
                        src={cat.img}
                        alt={cat.title || 'Category'}
                        loading="lazy"
                        decoding="async"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none'
                        }}
                        className="
                          w-full h-full
                          object-cover
                          group-hover/card:scale-105
                          transition-transform duration-500
                        "
                      />
                    ) : (
                      <div className="
                        w-full h-full
                        flex items-center justify-center
                        text-[#025afc]
                      ">
                        {Icon ? (
                          <Icon size={35} />
                        ) : (
                          <FiIcons.FiImage size={35} />
                        )}
                      </div>
                    )}

                  </div>

                  {/* CARD INFORMATION */}

                  <div className="
                    flex flex-col
                    items-center
                    text-center
                    pt-3
                  ">

                    <h3 className="
                      text-[15px]
                      font-bold
                      text-[#0F172A]
                      leading-tight
                      line-clamp-1
                      group-hover/card:text-[#025afc]
                      transition-colors
                    ">
                      {cat.title}
                    </h3>

                    <p className="
                      mt-1.5
                      text-[12px]
                      text-slate-500
                      font-normal
                      leading-[17px]
                      line-clamp-2
                      min-h-[22px]
                    ">
                      {cat.sub || cat.description || ''}
                    </p>

                    {/* ARROW BUTTON */}

                    <div className="
                      mt-1
                      w-[32px]
                      h-[32px]
                      rounded-full
                      bg-[#025afc]
                      text-white
                      flex items-center justify-center
                      group-hover/card:bg-[#6a32f0]
                      group-hover/card:scale-110
                      transition-all duration-300
                    ">
                      <FiIcons.FiArrowRight size={16} />
                    </div>

                  </div>

                </motion.div>
              )
            })}

          </div>

          {/* ================= LEFT ARROW ================= */}

          <button
            type="button"
            onClick={() => scrollSlider('left')}
            aria-label="Previous categories"
            className="
              absolute
              left-1
              top-[40%]
              -translate-y-1/2
              z-20

              w-10 h-10
              rounded-full

              bg-white
              border border-slate-200
              shadow-md

              flex items-center justify-center

              text-[#025afc]
              hover:bg-[#025afc]
              hover:text-white

              transition-all duration-300

              opacity-100
              lg:opacity-0
              lg:group-hover/slider:opacity-100
            "
          >
            <FiIcons.FiChevronLeft size={20} />
          </button>

          {/* ================= RIGHT ARROW ================= */}

          <button
            type="button"
            onClick={() => scrollSlider('right')}
            aria-label="Next categories"
            className="
              absolute
              right-1
              top-[40%]
              -translate-y-1/2
              z-20

              w-10 h-10
              rounded-full

              bg-white
              border border-slate-200
              shadow-md

              flex items-center justify-center

              text-[#025afc]
              hover:bg-[#025afc]
              hover:text-white

              transition-all duration-300

              opacity-100
              lg:opacity-0
              lg:group-hover/slider:opacity-100
            "
          >
            <FiIcons.FiChevronRight size={20} />
          </button>

        </div>

        {/* ================= MOBILE VIEW ALL ================= */}

        <div className="flex justify-center mt-4 sm:hidden">

          <button
            type="button"
            onClick={() => handleLink()}
            className="
              flex items-center gap-2
              text-sm font-bold
              text-[#025afc]
              hover:text-[#6a32f0]
              transition-colors
            "
          >
            View All Products
            <FiIcons.FiArrowRight size={16} />
          </button>

        </div>

      </div>

    </section>
  )
}
