
import { useState, useEffect, useRef, useCallback } from 'react'
import { motion } from 'framer-motion'

import {
  FiArrowRight,
  FiChevronLeft,
  FiChevronRight,
  FiCalendar
} from 'react-icons/fi'

import { subscribeToHomepageBlogs } from '../../services/firebase'


export function LatestBlog({ setCurrentPage }) {

  const [blogPosts, setBlogPosts] = useState([])

  const sliderRef = useRef(null)

  const [canPrev, setCanPrev] = useState(false)
  const [canNext, setCanNext] = useState(true)
  const [isPaused, setIsPaused] = useState(false)


  // ==========================================
  // DEFAULT BLOG DATA
  // ==========================================

  const defaultPosts = [
    {
      slug: '5-creative-business-card-ideas-that-stand-out',
      title: '5 Creative Business Card Ideas That Stand Out',
      category: 'Design Tips',
      date: 'Mar 12, 2024',
      img: 'https://images.unsplash.com/photo-1612831819695-7e71f5ccf16c?auto=format&fit=crop&q=80&w=900',
    },
    {
      slug: 'how-custom-packaging-can-boost-your-brand',
      title: 'How Custom Packaging Can Boost Your Brand',
      category: 'Business Growth',
      date: 'Mar 8, 2024',
      img: 'https://images.unsplash.com/photo-1586953208448-b95a79798f07?auto=format&fit=crop&q=80&w=900',
    },
    {
      slug: 'complete-guide-to-choosing-right-paper-for-prints',
      title: 'A Complete Guide to Choosing the Right Paper for Your Prints',
      category: 'Print Guides',
      date: 'Feb 28, 2024',
      img: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=900',
    },
  ]


  // ==========================================
  // FIREBASE SUBSCRIPTION
  // ==========================================

  useEffect(() => {

    const unsub = subscribeToHomepageBlogs((data) => {

      setBlogPosts(
        data && data.length > 0
          ? data
          : defaultPosts
      )

    })

    return () => unsub()

  }, [])


  // ==========================================
  // NAVIGATION
  // ==========================================

  const handleLink = (slug = '') => {

    if (typeof setCurrentPage === 'function') {
      if (slug) {
        setCurrentPage('blog', { slug })
      } else {
        setCurrentPage('blog')
      }
    }

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    })

  }


  // ==========================================
  // SLIDER POSITION
  // ==========================================

  const updateSliderButtons = useCallback(() => {

    const slider = sliderRef.current

    if (!slider) return

    const maxScroll =
      slider.scrollWidth - slider.clientWidth

    setCanPrev(slider.scrollLeft > 5)

    setCanNext(slider.scrollLeft < maxScroll - 5)

  }, [])


  useEffect(() => {

    const slider = sliderRef.current

    if (!slider) return

    updateSliderButtons()

    slider.addEventListener(
      'scroll',
      updateSliderButtons,
      { passive: true }
    )

    window.addEventListener(
      'resize',
      updateSliderButtons
    )

    return () => {

      slider.removeEventListener(
        'scroll',
        updateSliderButtons
      )

      window.removeEventListener(
        'resize',
        updateSliderButtons
      )

    }

  }, [blogPosts, updateSliderButtons])


  // ==========================================
  // SLIDER CONTROLS
  // ==========================================

  const scrollSlider = (direction) => {

    const slider = sliderRef.current

    if (!slider) return

    const firstCard = slider.querySelector(
      '[data-blog-card]'
    )

    const cardWidth = firstCard
      ? firstCard.getBoundingClientRect().width
      : slider.clientWidth

    const gap = 24

    slider.scrollBy({
      left: direction * (cardWidth + gap),
      behavior: 'smooth'
    })

  }


  // ==========================================
  // AUTO SLIDE
  // ==========================================

  useEffect(() => {

    if (isPaused || blogPosts.length <= 3) {
      return
    }

    const interval = setInterval(() => {

      const slider = sliderRef.current

      if (!slider) return

      const maxScroll =
        slider.scrollWidth - slider.clientWidth

      if (slider.scrollLeft >= maxScroll - 10) {

        slider.scrollTo({
          left: 0,
          behavior: 'smooth'
        })

      } else {

        scrollSlider(1)

      }

    }, 5000)

    return () => clearInterval(interval)

  }, [isPaused, blogPosts.length])


  // ==========================================
  // RENDER
  // ==========================================

  return (

    <section className="
      py-12
      sm:py-14
      lg:py-16
      bg-[#F9FAFB]
      font-sans
      border-b
      border-[#E2E8F0]
      overflow-hidden
    ">

      <div className="
        max-w-[1440px]
        mx-auto
        px-3
        sm:px-5
        lg:px-6
      ">


        {/* ======================================
            SECTION HEADER (Centered Matching Shop by Category)
        ====================================== */}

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
                TIPS, IDEAS & INSPIRATION
              </span>

              <span className="h-[2px] w-8 bg-gradient-to-r from-[#05defd] to-[#6a32f0] rounded-full"/>

            </div>


            <h2 className="text-3xl sm:text-4xl font-bold text-[#0F172A] tracking-tight">

              Latest from Our{' '}

              <span className="text-gradient">
                Blog
              </span>

            </h2>


            <p className="text-slate-500 text-sm sm:text-[15px] mt-2">

              Ideas, insights and inspiration for your business.

            </p>

          </motion.div>


          {/* VIEW ALL */}

          <button

            onClick={() => handleLink()}

            className="
              hidden
              sm:flex
              absolute
              right-0
              top-3
              items-center
              gap-1.5
              text-[14px]
              font-bold
              text-[#025afc]
              hover:text-[#6a32f0]
              transition-colors
              bg-transparent
              border-none
              cursor-pointer
              whitespace-nowrap
              group
            "
          >

            <span>View All</span>

            <FiArrowRight className="
              w-4
              h-4
              transition-transform
              group-hover:translate-x-1
            "/>

          </button>

        </div>


        {/* ======================================
            SLIDER NAVIGATION
        ====================================== */}

        <div className="
          flex
          justify-end
          items-center
          gap-2
          mb-4
        ">

          <button

            type="button"

            onClick={() => scrollSlider(-1)}

            disabled={!canPrev}

            aria-label="Previous blog posts"

            className="
              w-9
              h-9
              rounded-full
              border
              border-slate-200
              bg-white
              text-[#025afc]
              flex
              items-center
              justify-center
              hover:bg-[#025afc]
              hover:text-white
              hover:border-[#025afc]
              disabled:opacity-40
              disabled:cursor-not-allowed
              transition-all
              shadow-sm
            "
          >

            <FiChevronLeft className="w-5 h-5"/>

          </button>


          <button

            type="button"

            onClick={() => scrollSlider(1)}

            disabled={!canNext}

            aria-label="Next blog posts"

            className="
              w-9
              h-9
              rounded-full
              border
              border-slate-200
              bg-white
              text-[#025afc]
              flex
              items-center
              justify-center
              hover:bg-[#025afc]
              hover:text-white
              hover:border-[#025afc]
              disabled:opacity-40
              disabled:cursor-not-allowed
              transition-all
              shadow-sm
            "
          >

            <FiChevronRight className="w-5 h-5"/>

          </button>

        </div>


        {/* ======================================
            BLOG CAROUSEL
        ====================================== */}

        <div

          ref={sliderRef}

          onMouseEnter={() => setIsPaused(true)}

          onMouseLeave={() => setIsPaused(false)}

          onTouchStart={() => setIsPaused(true)}

          onTouchEnd={() => setIsPaused(false)}

          className="
            flex
            gap-4
            sm:gap-6
            overflow-x-auto
            overflow-y-hidden
            snap-x
            snap-mandatory
            scroll-smooth
            pb-3
            -mb-3
            [scrollbar-width:none]
            [&::-webkit-scrollbar]:hidden
          "
        >

          {blogPosts.map((post, i) => (

            <motion.article

              key={post.id || post.title}

              data-blog-card

              initial={{
                opacity: 0,
                y: 15
              }}

              whileInView={{
                opacity: 1,
                y: 0
              }}

              whileHover={{ y: -6 }}

              viewport={{
                once: true
              }}

              transition={{
                delay: Math.min(i * 0.05, 0.2),
                duration: 0.35
              }}

              onClick={() => handleLink(post.slug || '')}

              className="
                group
                flex
                flex-col
                flex-shrink-0
                snap-start
                basis-[88%]
                sm:basis-[48%]
                lg:basis-[calc((100%-3rem)/3)]
                bg-white
                rounded-2xl
                overflow-hidden
                border
                border-slate-200
                hover:border-[#025afc]/30
                shadow-sm
                hover:shadow-xl
                transition-all
                duration-300
                cursor-pointer
              "
            >

              {/* IMAGE */}

              <div className="
                relative
                w-full
                aspect-[16/9]
                overflow-hidden
                bg-slate-100
              ">

                <img

                  src={post.img}

                  alt={post.title}

                  loading="lazy"

                  onError={(e) => {
                    e.currentTarget.style.visibility = 'hidden'
                  }}

                  className="
                    w-full
                    h-full
                    object-cover
                    group-hover:scale-105
                    transition-transform
                    duration-700
                  "
                />


                {/* CATEGORY BADGE */}

                <div className="
                  absolute
                  top-3
                  left-3
                  z-10
                ">

                  <span className="
                    inline-flex
                    items-center
                    bg-white/95
                    backdrop-blur-md
                    text-[#025afc]
                    text-[10px]
                    sm:text-[11px]
                    font-bold
                    px-3
                    py-1.5
                    rounded-full
                    shadow-sm
                    border
                    border-white/70
                  ">

                    {post.category || 'Insights'}

                  </span>

                </div>

              </div>


              {/* BLOG CONTENT */}

              <div className="
                flex
                flex-col
                flex-1
                p-4
                sm:p-5
              ">


                {/* DATE */}

                <div className="
                  flex
                  items-center
                  gap-1.5
                  text-[11px]
                  sm:text-xs
                  text-slate-400
                  font-medium
                  mb-3
                ">

                  <FiCalendar className="
                    w-3.5
                    h-3.5
                  "/>

                  <span>
                    {post.date || 'Latest Article'}
                  </span>

                </div>


                {/* TITLE */}

                <h3 className="
                  text-[16px]
                  sm:text-[17px]
                  font-bold
                  text-[#0F172A]
                  leading-snug
                  tracking-tight
                  group-hover:text-[#025afc]
                  transition-colors
                  line-clamp-2
                  min-h-[44px]
                ">

                  {post.title}

                </h3>


                {/* DESCRIPTION - OPTIONAL */}

                {(post.description || post.desc || post.summary) && (

                  <p className="
                    text-[13px]
                    text-slate-500
                    leading-relaxed
                    mt-2
                    line-clamp-2
                  ">

                    {post.description || post.desc || post.summary}

                  </p>

                )}


                {/* READ ARTICLE */}

                <div className="
                  mt-auto
                  pt-5
                  flex
                  items-center
                  justify-between
                  border-t
                  border-slate-100
                  mt-4
                ">

                  <span className="
                    inline-flex
                    items-center
                    gap-1.5
                    text-[13px]
                    font-bold
                    text-[#025afc]
                    group-hover:text-[#6a32f0]
                    transition-colors
                  ">

                    Read Article

                    <FiArrowRight className="
                      w-4
                      h-4
                      transition-transform
                      group-hover:translate-x-1
                    "/>

                  </span>


                  <span className="
                    text-[11px]
                    text-slate-400
                    font-medium
                  ">

                    Read More

                  </span>

                </div>

              </div>

            </motion.article>

          ))}

        </div>


        {/* ======================================
            MOBILE SLIDER INDICATOR
        ====================================== */}

        <div className="
          flex
          lg:hidden
          items-center
          justify-center
          gap-2
          mt-5
        ">

          <span className="
            text-[11px]
            text-slate-400
            font-medium
          ">

            Swipe to explore more articles

          </span>

          <FiArrowRight className="
            w-3.5
            h-3.5
            text-[#025afc]
          "/>

        </div>


      </div>

    </section>

  )

}
