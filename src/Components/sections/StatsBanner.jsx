
import { useState, useEffect, useRef } from 'react'
import { animate, motion, useInView } from 'framer-motion'
import { subscribeToHomepageStats } from '../../services/firebase'


// ================= COUNTER =================

function CounterNumber({ value, suffix = '', decimals = 0 }) {
  const ref = useRef(null)

  const isInView = useInView(ref, {
    once: true,
    amount: 0.3
  })

  const [displayVal, setDisplayVal] = useState('0')

  useEffect(() => {
    if (!isInView) return

    const controls = animate(0, value, {
      duration: 1.5,
      ease: [0.22, 1, 0.36, 1],

      onUpdate(latest) {
        if (decimals > 0) {
          setDisplayVal(latest.toFixed(decimals))
        } else {
          setDisplayVal(
            Math.floor(latest).toLocaleString('en-US')
          )
        }
      }
    })

    return () => controls.stop()

  }, [isInView, value, decimals])

  return (
    <span ref={ref}>
      {displayVal}{suffix}
    </span>
  )
}


// ================= STATS BANNER =================

export function StatsBanner() {

  const [statsList, setStatsList] = useState([])

  useEffect(() => {

    const unsub = subscribeToHomepageStats((data) => {

      const defaultStats = [
        {
          value: 1000,
          suffix: '+',
          label: 'Happy Customers'
        },
        {
          value: 3000,
          suffix: '+',
          label: 'Orders Completed'
        },
        {
          value: 200,
          suffix: '+',
          label: 'Premium Products'
        },
        {
          value: 90,
          decimals: 1,
          suffix: '%',
          label: 'Customer Satisfaction'
        }
      ]

      setStatsList(
        data && data.length > 0
          ? [...data].sort((a, b) => a.value - b.value)
          : defaultStats
      )

    })

    return () => unsub()

  }, [])


  return (

    <section className="
      py-12 sm:py-14 lg:py-16
      bg-[#07152F]
      text-white
      font-sans
      border-y border-slate-800
      relative overflow-hidden
    ">
      <div className="absolute -top-24 left-1/4 w-96 h-96 bg-[#025afc]/15 rounded-full blur-[110px] pointer-events-none" />
      <div className="absolute -bottom-24 right-1/4 w-96 h-96 bg-[#6a32f0]/15 rounded-full blur-[110px] pointer-events-none" />

      <div className="
        max-w-[1440px] mx-auto
        px-3 sm:px-5 lg:px-6
        relative z-10
      ">

        {/* Centered Header Matching Shop by Category */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col items-center text-center mb-8 sm:mb-9"
        >
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-[#05defd] text-[14px] font-bold tracking-widest uppercase">
              OUR IMPACT
            </span>
            <span className="h-[2px] w-8 bg-gradient-to-r from-[#05defd] to-[#6a32f0] rounded-full" />
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
            Trusted Across <span className="text-gradient">India</span>
          </h2>
          <p className="text-slate-300 text-sm sm:text-[15px] mt-2">
            Delivering consistent print precision and timely service at scale
          </p>
        </motion.div>

        {/* STATS GRID */}

        <div className="
          grid
          grid-cols-2
          lg:grid-cols-4
          divide-x divide-y
          divide-slate-700/70
        ">

          {statsList.map((st, i) => (

            <motion.div
              key={st.label}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              whileHover={{ scale: 1.05 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08, duration: 0.4 }}
              className="
                flex flex-col
                items-center justify-center
                text-center
                min-w-0
                px-2
                py-6
                sm:px-4
                sm:py-7
                lg:py-2
                cursor-default
              "
            >

              {/* NUMBER */}

              <div className="
                text-[27px]
                sm:text-3xl
                lg:text-[40px]
                font-extrabold
                text-white
                leading-none
                tracking-tight
                whitespace-nowrap
              ">

                <CounterNumber
                  value={st.value}
                  suffix={st.suffix}
                  decimals={st.decimals || 0}
                />

              </div>


              {/* LABEL */}

              <div className="
                mt-2
                text-[12px]
                sm:text-[14px]
                lg:text-[15px]
                text-slate-300
                font-medium
                leading-snug
                text-center
                max-w-full
              ">

                {st.label}

              </div>

            </motion.div>

          ))}

        </div>

      </div>

    </section>

  )
}
