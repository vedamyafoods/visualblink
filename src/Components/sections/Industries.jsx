
import { motion } from 'framer-motion'
import { FiArrowRight, FiArrowUpRight } from 'react-icons/fi'

export function Industries({ setCurrentPage }) {

  const businessSolutions = [
    {
      title: 'Startups & Small Business',
      desc: 'Make a strong first impression with custom print materials.',
      img: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&q=85&w=700',
      query: 'Startups',
      tag: 'BUSINESS ESSENTIALS',
    },
    {
      title: 'Restaurants & Cafes',
      desc: 'Menus, table tents, packaging and more.',
      img: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&q=85&w=700',
      query: 'Restaurant',
      tag: 'FOOD & HOSPITALITY',
    },
    {
      title: 'Events & Promotions',
      desc: 'Stand out with high-quality event printing.',
      img: 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&q=85&w=700',
      query: 'Events',
      tag: 'EVENT SOLUTIONS',
    },
    {
      title: 'Corporate Teams',
      desc: 'Elevate your brand with professional print materials.',
      img: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=85&w=700',
      query: 'Corporate',
      tag: 'CORPORATE PRINTING',
    },
  ]

  const handleLink = (query) => {
    if (typeof setCurrentPage === 'function') {
      setCurrentPage(
        'products',
        query ? { category: query } : {},
        '#catalog'
      )
    }

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    })
  }

  return (
    <section className="
      py-12 sm:py-14 lg:py-16
      bg-[#F9FAFB]
      font-sans
      border-b border-[#E2E8F0]
    ">

      <div className="
        max-w-[1440px] mx-auto
        px-3 sm:px-5 lg:px-6
      ">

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
                SOLUTIONS FOR EVERY INDUSTRY
              </span>
              <span className="h-[2px] w-8 bg-gradient-to-r from-[#05defd] to-[#6a32f0] rounded-full" />
            </div>

            <h2 className="text-3xl sm:text-4xl font-bold text-[#0F172A] tracking-tight">
              Built for Your{' '}
              <span className="text-gradient">
                Business
              </span>
            </h2>

            <p className="text-slate-500 text-sm sm:text-[15px] mt-2">
              Printing solutions for every business.
            </p>

          </motion.div>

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
            <span>View All</span>
            <FiArrowRight className="w-4 h-4" />
          </button>

        </div>


        {/* ================= INDUSTRY CARDS ================= */}

        <div className="
          grid
          grid-cols-2
          sm:grid-cols-2
          lg:grid-cols-4
          gap-3 sm:gap-4 lg:gap-5
        ">

          {businessSolutions.map((sol, idx) => (

            <motion.div
              key={sol.title}

              initial={{
                opacity: 0,
                y: 18
              }}

              whileInView={{
                opacity: 1,
                y: 0
              }}

              whileHover={{ y: -6, scale: 1.015 }}
              whileTap={{ scale: 0.98 }}

              viewport={{
                once: true,
                amount: 0.15
              }}

              transition={{
                delay: idx * 0.06,
                duration: 0.35
              }}

              onClick={() => handleLink(sol.query)}

              className="
                group
                min-w-0
                flex flex-col
                bg-white
                rounded-xl sm:rounded-2xl
                overflow-hidden
                border border-slate-200/80
                shadow-sm
                hover:shadow-lg
                hover:-translate-y-1
                transition-all duration-300
                cursor-pointer
              "
            >

              {/* ================= IMAGE ================= */}

              <div className="
                relative
                w-full
                aspect-square
                overflow-hidden
                bg-slate-100
                p-1.5 sm:p-2
              ">

                <div className="
                  relative
                  w-full h-full
                  overflow-hidden
                  rounded-lg sm:rounded-xl
                  bg-slate-200
                ">

                  <img
                    src={sol.img}
                    alt={sol.title}
                    loading="lazy"
                    className="
                      w-full h-full
                      object-cover
                      group-hover:scale-105
                      transition-transform
                      duration-500
                    "
                  />

                  {/* Image Overlay */}

                  <div className="
                    absolute inset-0
                    bg-gradient-to-t
                    from-black/35
                    via-transparent
                    to-transparent
                    opacity-60
                    group-hover:opacity-80
                    transition-opacity
                  " />

                  {/* Category Badge */}

                  <span className="
                    absolute
                    top-2 left-2
                    px-2 py-1
                    rounded-md
                    bg-white/95
                    backdrop-blur-sm
                    text-[#025afc]
                    text-[8px] sm:text-[9px]
                    font-extrabold
                    tracking-wide
                    shadow-sm
                  ">
                    {sol.tag}
                  </span>

                  {/* Image Arrow */}

                  <div className="
                    absolute
                    bottom-2 right-2
                    w-7 h-7 sm:w-8 sm:h-8
                    rounded-full
                    bg-white
                    text-[#025afc]
                    flex items-center justify-center
                    shadow-md
                    opacity-0
                    translate-y-2
                    group-hover:opacity-100
                    group-hover:translate-y-0
                    transition-all duration-300
                  ">
                    <FiArrowUpRight className="
                      w-4 h-4
                    " />
                  </div>

                </div>

              </div>


              {/* ================= CARD CONTENT ================= */}

              <div className="
                px-2.5 sm:px-4
                pt-2 pb-3 sm:pb-4
                flex flex-col
                flex-1
              ">

                <h3 className="
                  text-[14px] sm:text-[15px]
                  font-bold
                  text-[#0F172A]
                  leading-snug
                  group-hover:text-[#025afc]
                  transition-colors
                  sm:min-h-[12x]
                ">
                  {sol.title}
                </h3>

                <p className="
                  text-[12px] sm:text-[13px]
                  text-slate-500
                  leading-relaxed
                  mt-1
                  line-clamp-2
                  sm:min-h-[42px]
                ">
                  {sol.desc}
                </p>


                {/* Explore Footer */}

                <div className="
                  mt-3 sm:mt-4
                  pt-2.5
                  border-t border-slate-100
                  flex items-center
                  justify-between
                  gap-1
                ">

                  <span className="
                    text-[10px] sm:text-[13px]
                    font-bold
                    text-[#025afc]
                    group-hover:text-[#6a32f0]
                    transition-colors
                  ">
                    Explore
                  </span>

                  <span className="
                    w-6 h-6 sm:w-8 sm:h-8
                    rounded-full
                    bg-[#025afc]
                    text-white
                    flex items-center justify-center
                    group-hover:bg-[#6a32f0]
                    group-hover:translate-x-0.5
                    transition-all duration-300
                    shrink-0
                  ">

                    <FiArrowRight className="
                      w-3 h-3 sm:w-4 sm:h-4
                    " />

                  </span>

                </div>

              </div>

            </motion.div>

          ))}

        </div>

        {/* Mobile View All */}
        <div className="flex justify-center mt-5 sm:hidden">
          <button
            type="button"
            onClick={() => handleLink()}
            className="flex items-center gap-2 text-sm font-bold text-[#025afc] hover:text-[#6a32f0] transition-colors bg-transparent border-none cursor-pointer"
          >
            <span>View All Solutions</span>
            <FiArrowRight className="w-4 h-4" />
          </button>
        </div>

      </div>

    </section>
  )
}
