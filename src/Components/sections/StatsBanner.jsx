
import { useState, useEffect, useRef } from 'react'
import { animate, useInView } from 'framer-motion'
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
      py-9 sm:py-12 lg:py-16
      bg-[#07152F]
      text-white
      font-sans
      border-y border-slate-800
    ">

      <div className="
        max-w-[1440px] mx-auto
        px-3 sm:px-5 lg:px-6
      ">

        {/* STATS GRID */}

        <div className="
          grid
          grid-cols-2
          lg:grid-cols-4
          divide-x divide-y
          divide-slate-700/70
        ">

          {statsList.map((st, i) => (

            <div
              key={st.label}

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

            </div>

          ))}

        </div>

      </div>

    </section>

  )
}
