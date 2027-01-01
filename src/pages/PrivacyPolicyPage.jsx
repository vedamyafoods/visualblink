import { FiShield, FiLock, FiDatabase, FiUploadCloud, FiCreditCard, FiMail } from 'react-icons/fi';
import { BRANDING } from '../config/branding';
import { APP_CONFIG } from '../config/appConfig';

export function PrivacyPolicyPage({ setCurrentPage }) {
  const sections = [
    {
      icon: FiDatabase,
      title: '1. Information We Collect',
      items: [
        'Account & Contact Information: Name, email address, 10-digit mobile number, optional company name, and delivery address details when you register, sign in via Google/Firebase Authentication, request a custom quote, subscribe to our newsletter, or place an order.',
        'Order & Preference Data: Selected print specifications (paper stock, sizes, finishes, quantities), Growth Studio plan enquiries, saved wishlist items, and cart configurations stored securely via Google Cloud Firestore and browser local storage.',
        'Uploaded Artwork & Reference Files: Print-ready and reference files (.CDR, .PSD, .AI, .PDF, .JPG, .PNG, .SVG, .WEBP, .ZIP up to 200 MB) submitted with custom print orders or design requests.'
      ]
    },
    {
      icon: FiUploadCloud,
      title: '2. Cloudinary File Storage & 7-Day Large File Retention',
      items: [
        'All custom design and artwork uploads are transmitted securely to Cloudinary CDN solely to inspect, proof, print, and fulfill your order.',
        `Storage Hygiene Policy: Files exceeding ${APP_CONFIG.LARGE_FILE_THRESHOLD_MB} MB (such as heavy .CDR and .PSD print layouts) are automatically scheduled for permanent deletion ${APP_CONFIG.LARGE_FILE_AUTO_DELETE_DAYS} days after order placement, or may be deleted earlier by our production team once printing/service delivery is completed.`
      ]
    },
    {
      icon: FiCreditCard,
      title: '3. Payments, OTP Verification & Third-Party APIs',
      items: [
        'Payment Processing: Online payments (UPI, Cards, NetBanking, Wallets, and Installment Payment Links) are processed via Cashfree Payment Gateway with server-side webhook verification. Visual Blink does not store your raw card numbers, CVV, or UPI PINs.',
        'Authentication & OTP Security: Account verification uses Firebase Authentication alongside time-limited, SHA-256 salted OTP codes delivered via SMTP email and capped at 5 verification attempts.',
        'Logistics & Transactional Messaging: Shipping details are shared only with integrated courier partners (such as Shiprocket and partner air/surface carriers) for dispatch updates, alongside order emails and WhatsApp status notifications.'
      ]
    },
    {
      icon: FiLock,
      title: '4. Cookies, Local Caching & Meta Pixel Analytics',
      items: [
        'We use browser local storage and lightweight caching to keep your shopping cart, recently loaded catalog settings, and storefront experience fast and reliable.',
        'Our storefront includes Meta Pixel (Pixel ID: 1612338337307187) to measure aggregate page views and campaign performance. You may manage cookie and tracking preferences in your browser settings at any time.'
      ]
    },
    {
      icon: FiMail,
      title: '5. Your Rights, Data Deletion & Contact',
      items: [
        'We never sell, rent, or trade customer artwork, phone numbers, emails, or client creatives to third-party marketers.',
        `You may request access, correction, or removal of your personal profile data or uploaded artwork files by contacting our support team at support@visualblink.com or WhatsApp ${APP_CONFIG.CONTACT_NUMBER}.`
      ]
    }
  ];

  return (
    <div className="bg-[#FAFBFD] min-h-screen text-[#0B1633] font-sans pb-20">
      {/* Header Banner */}
      <section className="bg-[#07152F] text-white py-12 sm:py-16 border-b border-slate-800 relative overflow-hidden">
        <div className="absolute top-0 right-1/4 w-[420px] h-[260px] bg-[#025afc]/15 blur-[110px] pointer-events-none" />
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-3">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-400">
            <button
              type="button"
              onClick={() => setCurrentPage && setCurrentPage('home')}
              className="hover:text-white bg-transparent border-none p-0 text-slate-400 cursor-pointer font-semibold"
            >
              Home
            </button>
            <span>/</span>
            <span className="text-[#025afc] font-bold">Privacy Policy</span>
          </div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-bold uppercase tracking-wider text-blue-300">
            <FiShield className="w-3.5 h-3.5" /> Data &amp; Artwork Protection
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white m-0">
            Privacy Policy
          </h1>
          <p className="text-slate-300 text-sm sm:text-[15px] max-w-2xl leading-relaxed m-0">
            How Visual Blink ({BRANDING.legalEntityLine}) collects, safeguards, processes, and retains your personal details, order records, and custom design files.
          </p>
        </div>
      </section>

      {/* Policy Sections */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-6">
        <div className="bg-blue-50/70 border border-blue-200 rounded-2xl p-4 sm:p-5 text-xs sm:text-[13.5px] text-slate-700 font-medium flex flex-wrap items-center justify-between gap-2">
          <span>
            <strong>Last Updated:</strong> January 2027 • Applies to <strong>visualblink.com</strong> &amp; Visual Blink Print / Growth Studio services.
          </span>
          <button
            type="button"
            onClick={() => setCurrentPage && setCurrentPage('terms-conditions')}
            className="text-[#025afc] font-bold hover:underline bg-transparent border-none p-0 cursor-pointer"
          >
            Read Terms &amp; Conditions →
          </button>
        </div>

        {sections.map((sec) => {
          const Icon = sec.icon;
          return (
            <div key={sec.title} className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-xs space-y-3.5">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
                <span className="w-10 h-10 rounded-2xl bg-blue-50 text-[#025afc] flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </span>
                <h2 className="text-lg sm:text-xl font-bold text-[#07152F] m-0">{sec.title}</h2>
              </div>
              <ul className="space-y-2.5 m-0 p-0 list-none">
                {sec.items.map((text, idx) => (
                  <li key={idx} className="text-[13.5px] sm:text-[14.5px] text-slate-600 leading-relaxed flex items-start gap-2.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#025afc] mt-2 shrink-0" />
                    <span>{text}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}
