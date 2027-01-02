import { useEffect, useState, lazy, Suspense } from 'react'
import { motion } from 'framer-motion'
import { CommandPalette } from './Components/layout/CommandPalette'
import { CursorGlow } from './Components/layout/CursorGlow'
import { FloatingActions } from './Components/layout/FloatingActions'
import { Footer } from './Components/layout/Footer'
import { Navbar } from './Components/layout/Navbar'
import { useLenis } from './hooks/useLenis'
import { useScrollProgress } from './hooks/useScrollProgress'
import { HomePage } from './pages/HomePage'

// Sub pages imports
import { ProductsPage } from './pages/ProductsPage'
import { GrowthPlansPage } from './pages/GrowthPlansPage'
import { ServicesPage } from './pages/ServicesPage'
import { TemplatesPage } from './pages/TemplatesPage'
import { OurWorksPage } from './pages/OurWorksPage'
import { AboutPage } from './pages/AboutPage'
import { ContactPage } from './pages/ContactPage'
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage'
import { TermsConditionsPage } from './pages/TermsConditionsPage'
import { TrackOrderPage } from './pages/TrackOrderPage'
import { HelpCenterPage } from './pages/HelpCenterPage'
import { BlogPage } from './pages/BlogPage'
import { CartPage } from './pages/CartPage'
import { CheckoutPage } from './pages/CheckoutPage'
import { OrderSuccessPage } from './pages/OrderSuccessPage'
import { PaymentPendingPage, PaymentFailedPage } from './pages/PaymentResultPages'
import { OrdersPage } from './pages/OrdersPage'
import { OrderDetailsPage } from './pages/OrderDetailsPage'
import { CustomQuotePage } from './pages/CustomQuotePage'
import { LoginPage } from './pages/LoginPage'
import { SignupPage } from './pages/SignupPage'
import { VerifyOtpPage } from './pages/VerifyOtpPage'
import { AccountPage } from './pages/AccountPage'

const AdminApp = lazy(() => import('./admin/AdminApp').then(m => ({ default: m.AdminApp || m.default })))

import { AuthProvider } from './context/AuthContext'
import { AuthModal } from './Components/auth/AuthModal'
import { buildSeoUrl, parseLocationRoute } from './utils/seoRouting'

function AppContent() {
  const [darkMode, setDarkMode] = useState(false)
  const [commandOpen, setCommandOpen] = useState(false)
  const progress = useScrollProgress()
  useLenis()

  // Initial page state resolved cleanly from SEO path OR legacy ?page=... query params
  const getPageFromUrl = () => {
    const parsed = parseLocationRoute(window.location);
    return parsed.page || 'home';
  };

  const [currentPage, setCurrentPageState] = useState(getPageFromUrl);

  // Synchronize state with clean SEO path URLs and browser history (pushState)
  const setCurrentPage = (page, extraParams = {}, fragment = '') => {
    const targetPage = page || 'home';
    setCurrentPageState(targetPage);
    try {
      const seoUrl = buildSeoUrl(targetPage, extraParams, fragment);
      window.history.pushState(null, '', seoUrl);
      window.dispatchEvent(new Event('popstate'));
      window.dispatchEvent(new Event('urlchange'));
    } catch (e) { }
  };

  // Canonicalize legacy ?page=... query URLs to clean SEO path URLs on first mount
  useEffect(() => {
    try {
      const sp = new URLSearchParams(window.location.search);
      if (sp.has('page')) {
        const parsed = parseLocationRoute(window.location);
        const cleanUrl = buildSeoUrl(
          parsed.page,
          {
            menu: parsed.menu,
            submenu: parsed.submenu,
            category: parsed.category,
            subcategory: parsed.subcategory,
            slug: parsed.slug,
            view: parsed.view,
            search: parsed.search,
            orderId: parsed.orderId,
            tab: parsed.tab
          },
          window.location.hash
        );
        window.history.replaceState(null, '', cleanUrl);
      }
    } catch (e) { }
  }, []);

  // Sync state on browser back/forward buttons (popstate, urlchange & hashchange)
  useEffect(() => {
    const handleUrlChange = () => {
      const page = getPageFromUrl();
      setCurrentPageState(page);

      // Handle smooth scrolling for hash fragments if present
      if (window.location.hash) {
        const targetId = window.location.hash.replace('#', '');
        const el = document.getElementById(targetId);
        if (el) {
          setTimeout(() => {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 100);
        }
      }
    };

    window.addEventListener('popstate', handleUrlChange);
    window.addEventListener('urlchange', handleUrlChange);
    window.addEventListener('hashchange', handleUrlChange);
    return () => {
      window.removeEventListener('popstate', handleUrlChange);
      window.removeEventListener('urlchange', handleUrlChange);
      window.removeEventListener('hashchange', handleUrlChange);
    };
  }, []);

  // Smooth scroll to fragment if present when currentPage mounts
  useEffect(() => {
    if (window.location.hash) {
      const targetId = window.location.hash.replace('#', '');
      const el = document.getElementById(targetId);
      if (el) {
        setTimeout(() => {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 150);
      } else {
        window.scrollTo(0, 0);
      }
    } else {
      window.scrollTo(0, 0);
    }
  }, [currentPage]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode)
  }, [darkMode])

  useEffect(() => {
    const onKey = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setCommandOpen(true)
      }
    }

    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  if (currentPage === 'admin') {
    return (
      <Suspense fallback={
        <div className="min-h-screen bg-slate-900 flex items-center justify-center text-white">
          <div className="flex flex-col items-center gap-3">
            <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-sm font-semibold text-slate-300">Loading Admin Portal...</p>
          </div>
        </div>
      }>
        <AdminApp />
      </Suspense>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors duration-300 relative selection:bg-purple-500 selection:text-white w-full max-w-full overflow-x-clip">
      {/* Top Scroll Progress Indicator */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-purple-500 via-pink-500 to-[#025afc] z-50 transform-gpu origin-left"
        style={{ scaleX: progress }}
      />

      <CursorGlow />

      <Navbar currentPage={currentPage} setCurrentPage={setCurrentPage} />

      <main className="flex-1">
        {currentPage === 'home' && <HomePage setCurrentPage={setCurrentPage} />}
        {currentPage === 'products' && (
          <ProductsPage
            onNavigateCart={() => setCurrentPage('cart')}
            setCurrentPage={setCurrentPage}
          />
        )}
        {currentPage === 'growth-plans' && <GrowthPlansPage setCurrentPage={setCurrentPage} />}
        {currentPage === 'services' && <ServicesPage setCurrentPage={setCurrentPage} />}
        {currentPage === 'templates' && <TemplatesPage setCurrentPage={setCurrentPage} />}
        {currentPage === 'our-works' && <OurWorksPage setCurrentPage={setCurrentPage} />}
        {currentPage === 'about' && <AboutPage setCurrentPage={setCurrentPage} />}
        {currentPage === 'contact' && <ContactPage setCurrentPage={setCurrentPage} />}
        {currentPage === 'privacy-policy' && <PrivacyPolicyPage setCurrentPage={setCurrentPage} />}
        {(currentPage === 'terms-conditions' || currentPage === 'terms-and-conditions') && (
          <TermsConditionsPage setCurrentPage={setCurrentPage} />
        )}
        {currentPage === 'track' && <TrackOrderPage setCurrentPage={setCurrentPage} />}
        {currentPage === 'help' && <HelpCenterPage setCurrentPage={setCurrentPage} />}
        {currentPage === 'blog' && <BlogPage setCurrentPage={setCurrentPage} />}
        {currentPage === 'cart' && (
          <CartPage
            onNavigateCheckout={() => setCurrentPage('checkout')}
            onNavigateProducts={() => setCurrentPage('products')}
            setCurrentPage={setCurrentPage}
          />
        )}
        {currentPage === 'checkout' && (
          <CheckoutPage
            setCurrentPage={setCurrentPage}
            onSuccess={() => setCurrentPage('order-success')}
            onNavigateCart={() => setCurrentPage('cart')}
          />
        )}
        {currentPage === 'order-success' && (
          <OrderSuccessPage
            setCurrentPage={setCurrentPage}
            onNavigateHome={() => setCurrentPage('home')}
            onNavigateOrders={() => setCurrentPage('orders')}
          />
        )}
        {currentPage === 'payment-pending' && (
          <PaymentPendingPage
            setCurrentPage={setCurrentPage}
          />
        )}
        {currentPage === 'payment-failed' && (
          <PaymentFailedPage
            setCurrentPage={setCurrentPage}
          />
        )}
        {currentPage === 'orders' && (
          <OrdersPage
            setCurrentPage={setCurrentPage}
            onNavigateHome={() => setCurrentPage('home')}
            onNavigateDetails={(orderId) => setCurrentPage('order-details', { id: orderId, orderId })}
          />
        )}
        {currentPage === 'order-details' && (
          <OrderDetailsPage
            setCurrentPage={setCurrentPage}
            onBack={() => setCurrentPage('orders')}
          />
        )}
        {currentPage === 'quote' && (
          <CustomQuotePage
            onNavigateHome={() => setCurrentPage('home')}
          />
        )}
        {currentPage === 'login' && (
          <LoginPage
            setCurrentPage={setCurrentPage}
            onNavigateSignup={() => setCurrentPage('signup')}
            onSuccess={() => setCurrentPage('home')}
          />
        )}
        {currentPage === 'signup' && (
          <SignupPage
            setCurrentPage={setCurrentPage}
            onNavigateLogin={() => setCurrentPage('login')}
            onSuccess={() => setCurrentPage('verify-otp')}
          />
        )}
        {currentPage === 'verify-otp' && (
          <VerifyOtpPage
            setCurrentPage={setCurrentPage}
            destinationPage="account"
          />
        )}
        {currentPage === 'account' && (
          <AccountPage
            setCurrentPage={setCurrentPage}
            onNavigateOrders={() => setCurrentPage('orders')}
          />
        )}
      </main>

      <Footer setCurrentPage={setCurrentPage} />

      <FloatingActions
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        setCommandOpen={setCommandOpen}
      />

      <CommandPalette
        isOpen={commandOpen}
        onClose={() => setCommandOpen(false)}
        setCurrentPage={setCurrentPage}
      />

      <AuthModal />
    </div>
  )
}

export function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}

export default App
