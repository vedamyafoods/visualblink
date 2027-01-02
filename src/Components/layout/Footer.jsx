import { useState } from 'react'
import { FiArrowRight } from 'react-icons/fi'
import { FaFacebookF, FaInstagram, FaLinkedinIn, FaYoutube } from 'react-icons/fa6'
import { BRANDING } from '../../config/branding'
import { subscribeNewsletter } from '../../services/firebase'

export function Footer({ setCurrentPage }) {
  const [email, setEmail] = useState('')
  const [subscribed, setSubscribed] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleLink = (pageId, extraParams = {}, fragment = '') => {
    if (typeof setCurrentPage === 'function') {
      setCurrentPage(pageId, extraParams, fragment)
    }
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSubscribe = async (e) => {
    e.preventDefault()
    if (!email || isSubmitting) return
    setIsSubmitting(true)
    try {
      await subscribeNewsletter(email)
      setSubscribed(true)
      setEmail('')
      setTimeout(() => setSubscribed(false), 5000)
    } catch (err) {
      console.warn("Failed to subscribe newsletter:", err)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <footer className="bg-[#F9FAFB] text-[#0F172A] font-sans pt-14 pb-8 border-t border-[#E2E8F0]">
      <div className="max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-6">

        {/* Top 4 Column Grid (Matching Screenshot 2) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 pb-12 border-b border-slate-200">

          {/* Col 1: Brand Info & Socials (4 Cols) */}
          <div className="lg:col-span-4 flex flex-col text-left">
            <button
              onClick={() => handleLink('home')}
              className="flex flex-col text-left mb-3 border-none bg-transparent cursor-pointer group w-fit"
            >
              <img src={BRANDING.logoUrl} alt={BRANDING.logoAlt} className="h-23 w-auto object-contain" />
            </button>

            <p className="text-[13.5px] text-slate-500 font-normal leading-relaxed mb-6 max-w-sm">
              Turning your ideas into prints that people remember.
            </p>

            {/* Real Social Media Brand Icons */}
            <div className="flex items-center gap-2.5">
              {/* Facebook */}
              <a
                href="https://www.facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="w-9 h-9 rounded-full bg-[#1877F2] text-white flex items-center justify-center transition-all duration-200 hover:scale-110 hover:shadow-md hover:brightness-105 active:scale-95 shadow-xs"
              >
                <FaFacebookF className="w-4 h-4" />
              </a>

              {/* Instagram */}
              <a
                href="https://www.instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#f9ce34] via-[#ee2a7b] to-[#6228d7] text-white flex items-center justify-center transition-all duration-200 hover:scale-110 hover:shadow-md hover:brightness-105 active:scale-95 shadow-xs"
              >
                <FaInstagram className="w-4 h-4" />
              </a>

              {/* LinkedIn */}
              <a
                href="https://www.linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="w-9 h-9 rounded-full bg-[#0A66C2] text-white flex items-center justify-center transition-all duration-200 hover:scale-110 hover:shadow-md hover:brightness-105 active:scale-95 shadow-xs"
              >
                <FaLinkedinIn className="w-4 h-4" />
              </a>

              {/* YouTube */}
              <a
                href="https://www.youtube.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
                className="w-9 h-9 rounded-full bg-[#FF0000] text-white flex items-center justify-center transition-all duration-200 hover:scale-110 hover:shadow-md hover:brightness-105 active:scale-95 shadow-xs"
              >
                <FaYoutube className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Col 2: Quick Links (2 Cols) */}
          <div className="lg:col-span-2 text-left">
            <h4 className="text-[14px] font-bold text-[#0F172A] uppercase tracking-wider mb-4">Quick Links</h4>
            <ul className="space-y-2.5 text-[14px] font-semibold text-slate-500">
              <li><button onClick={() => handleLink('home')} className="hover:text-[#025afc] transition-colors border-none bg-transparent cursor-pointer p-0">Home</button></li>
              <li><button onClick={() => handleLink('products')} className="hover:text-[#025afc] transition-colors border-none bg-transparent cursor-pointer p-0">Products</button></li>
              <li><button onClick={() => handleLink('our-works')} className="hover:text-[#025afc] transition-colors border-none bg-transparent cursor-pointer p-0">Our Works</button></li>
              <li><button onClick={() => handleLink('blog')} className="hover:text-[#025afc] transition-colors border-none bg-transparent cursor-pointer p-0">Blog</button></li>
              <li><button onClick={() => handleLink('services')} className="hover:text-[#025afc] transition-colors border-none bg-transparent cursor-pointer p-0">Services</button></li>
              <li><button onClick={() => handleLink('about')} className="hover:text-[#025afc] transition-colors border-none bg-transparent cursor-pointer p-0">About</button></li>
              <li><button onClick={() => handleLink('contact')} className="hover:text-[#025afc] transition-colors border-none bg-transparent cursor-pointer p-0">Contact</button></li>
            </ul>
          </div>

          {/* Col 3: Our Services (3 Cols) */}
          <div className="lg:col-span-3 text-left">
            <h4 className="text-[14px] font-bold text-[#0F172A] uppercase tracking-wider mb-4">Our Services</h4>
            <ul className="space-y-2.5 text-[14px] font-semibold text-slate-500">
              <li><button onClick={() => handleLink('services')} className="hover:text-[#025afc] transition-colors border-none bg-transparent cursor-pointer p-0">Design Support</button></li>
              <li><button onClick={() => handleLink('growth-plans')} className="hover:text-[#025afc] transition-colors border-none bg-transparent cursor-pointer p-0">Growth Studio Plans</button></li>
              <li><button onClick={() => handleLink('products')} className="hover:text-[#025afc] transition-colors border-none bg-transparent cursor-pointer p-0">Custom Printing</button></li>
              <li><button onClick={() => handleLink('products', { category: 'Gifts' })} className="hover:text-[#025afc] transition-colors border-none bg-transparent cursor-pointer p-0">Corporate Gifting</button></li>
              <li><button onClick={() => handleLink('quote')} className="hover:text-[#025afc] transition-colors border-none bg-transparent cursor-pointer p-0">Bulk Orders</button></li>
              <li><button onClick={() => handleLink('help')} className="hover:text-[#025afc] transition-colors border-none bg-transparent cursor-pointer p-0">Pan India Delivery</button></li>
            </ul>
          </div>

          {/* Col 4: Newsletter (3 Cols - Matching Screenshot 2) */}
          <div className="lg:col-span-3 text-left">
            <h4 className="text-[14px] font-bold text-[#0F172A] uppercase tracking-wider mb-2">Newsletter</h4>
            <p className="text-[14px] text-slate-500 font-normal leading-relaxed mb-4">
              Get updates on new products & offers.
            </p>

            <form onSubmit={handleSubscribe} className="relative flex items-center">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                disabled={isSubmitting}
                className="w-full bg-slate-200/60 border border-slate-200 rounded-full py-2.5 pl-4 pr-12 text-[14px] text-[#0F172A] placeholder-slate-400 focus:outline-none focus:border-[#025afc] font-medium"
                required
              />
              <button
                type="submit"
                disabled={isSubmitting}
                className="absolute right-1 w-8.5 h-8.5 rounded-full btn-gradient text-white flex items-center justify-center transition-transform hover:scale-105 border-none cursor-pointer disabled:opacity-60"
              >
                {subscribed ? '✓' : <FiArrowRight className="w-4 h-4" />}
              </button>
            </form>
            {subscribed && (
              <p className="text-[12px] font-bold text-emerald-600 mt-2 animate-in fade-in flex items-center gap-1">
                <span>✓</span> Subscribed! You will receive our latest offers.
              </p>
            )}
          </div>

        </div>

        {/* Bottom Sub-footer Row */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6 text-[13.5px] font-semibold text-slate-400">
          <div className="text-center sm:text-left">
            <p>© 2026 Visual Blink. All rights reserved.</p>
            <p className="mt-1 text-[13px] text-slate-500 font-normal">
              A unit of <span className="font-bold text-slate-700">{BRANDING.parentCompany}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 text-[13px] font-bold text-slate-500">
            <button
              type="button"
              onClick={() => handleLink('privacy-policy')}
              className="hover:text-[#025afc] transition-colors bg-transparent border-none p-0 cursor-pointer"
            >
              Privacy Policy
            </button>
            <span className="text-slate-300">•</span>
            <button
              type="button"
              onClick={() => handleLink('terms-conditions')}
              className="hover:text-[#025afc] transition-colors bg-transparent border-none p-0 cursor-pointer"
            >
              Terms &amp; Conditions
            </button>
          </div>

          <p className="flex items-center gap-1">
            designed by{' '}
            <a
              href="https://www.letskillify.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#6a32f0] hover:underline font-semibold"
            >
              Letskillify
            </a>{' '}
            <span className="text-[#6a32f0]">❤️</span>
          </p>
        </div>

      </div>
    </footer>
  )
}

