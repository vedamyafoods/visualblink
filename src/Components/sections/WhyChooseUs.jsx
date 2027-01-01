import { motion } from 'framer-motion'
import { FiLayers, FiClock, FiDollarSign, FiHeadphones } from 'react-icons/fi'

export function WhyChooseUs() {
  const features = [
    {
      icon: FiLayers,
      title: 'Premium Quality',
      desc: 'Finest materials and latest printing technology.',
    },
    {
      icon: FiClock,
      title: 'Fast Turnaround',
      desc: 'On-time production and delivery.',
    },
    {
      icon: FiDollarSign,
      title: 'Affordable Pricing',
      desc: 'Best value for your money with transparent pricing.',
    },
    {
      icon: FiHeadphones,
      title: 'Design Support',
      desc: 'Expert design assistance to bring your ideas to life.',
    },
  ]

  return (
    <section className="py-12 sm:py-14 lg:py-16 bg-[#F9FAFB] font-sans border-b border-[#E2E8F0]">
      <div className="max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-6">

        {/* Centered Section Header matching Shop by Category */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col items-center text-center mb-8 sm:mb-9"
        >
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-[#025afc] text-[14px] font-bold tracking-widest uppercase">
              OUR PROMISE
            </span>
            <span className="h-[2px] w-8 bg-gradient-to-r from-[#05defd] to-[#6a32f0] rounded-full" />
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-[#0F172A] tracking-tight">
            Why Choose <span className="text-gradient">Visual Blink</span>
          </h2>
          <p className="text-slate-500 text-sm sm:text-[15px] mt-2">
            Craftsmanship, speed, transparent pricing and dedicated support on every order
          </p>
        </motion.div>

        {/* 4 Feature Columns */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 lg:gap-6">
          {features.map((f, i) => {
            const Icon = f.icon
            return (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                whileHover={{ y: -5, scale: 1.02 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06, duration: 0.35 }}
                className="group flex items-start gap-4 text-left p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs hover:shadow-lg hover:border-blue-200 transition-all"
              >
                <div className="w-11 h-11 rounded-full bg-blue-100/80 text-[#025afc] flex items-center justify-center flex-shrink-0 shadow-xs group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300">
                  <Icon className="w-5.5 h-5.5" />
                </div>
                <div>
                  <h3 className="text-[15.5px] font-bold text-[#0F172A] mb-1">
                    {f.title}
                  </h3>
                  <p className="text-slate-500 text-[14px] font-normal leading-relaxed">
                    {f.desc}
                  </p>
                </div>
              </motion.div>
            )
          })}
        </div>

      </div>
    </section>
  )
}

