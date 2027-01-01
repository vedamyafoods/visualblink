import { FiFileText, FiCheckCircle, FiAlertCircle, FiTruck, FiDollarSign, FiShield } from 'react-icons/fi';
import { BRANDING } from '../config/branding';
import { APP_CONFIG } from '../config/appConfig';

export function TermsConditionsPage({ setCurrentPage }) {
  const sections = [
    {
      icon: FiFileText,
      title: '1. Acceptance & Scope of Services',
      items: [
        `By accessing visualblink.com, configuring custom print products, booking Growth Studio / Social Media marketing plans, or downloading CDR templates, you agree to these Terms & Conditions issued by Visual Blink (${BRANDING.legalEntityLine}).`,
        'Custom print jobs enter automated prepress and production queues shortly after confirmation; therefore, bespoke print and digital service terms apply as outlined below.'
      ]
    },
    {
      icon: FiDollarSign,
      title: '2. All-Inclusive Pricing, Advance Payments & COD',
      items: [
        'All-Inclusive Pricing: Every product price, package tier, addon, and checkout total displayed on Visual Blink is inclusive of all applicable taxes with zero extra GST surcharge added at checkout.',
        `Shipping & Express Turnaround: Orders above ₹${APP_CONFIG.FREE_SHIPPING_THRESHOLD} qualify for free standard shipping (₹${APP_CONFIG.STANDARD_SHIPPING_FEE} standard fee otherwise). Optional 24-hour Express Priority Turnaround incurs ₹${APP_CONFIG.EXPRESS_SHIPPING_FEE}.`,
        `Payment Modes & Advance Policy: Payments are accepted securely via Cashfree (UPI, Cards, NetBanking, Wallets, Payment Links) and Cash on Delivery (eligible orders up to ₹${APP_CONFIG.COD_MAX_ORDER_AMOUNT.toLocaleString()}). Certain custom orders require an initial 50% advance payment to allocate stock and machine press slots, with the remaining balance due prior to courier dispatch.`
      ]
    },
    {
      icon: FiCheckCircle,
      title: '3. Artwork Guidelines, Ownership & Auto-Cleanup',
      items: [
        'Artwork Review & Print Approval: Customers are responsible for verifying spelling, phone numbers, QR codes, bleed margins (3 mm recommended), CMYK color profiles, 300 DPI resolution, and curved/embedded fonts before checking the print-approval confirmation.',
        'Color Variance Tolerance: Digital RGB monitors illuminate colors differently than physical CMYK offset or digital inks on textured/matte paper. Standard commercial print chromatic tolerance of ±5–10% applies.',
        'Intellectual Property: You confirm that you hold legal rights or licenses to all logos, photos, trademarks, and brand assets uploaded. Visual Blink reserves the right to decline unlawful or infringing artwork.',
        `Large File Retention: Uploaded files over ${APP_CONFIG.LARGE_FILE_THRESHOLD_MB} MB (e.g., .CDR/.PSD up to ${APP_CONFIG.MAX_ARTWORK_FILE_SIZE_MB} MB) are automatically purged ${APP_CONFIG.LARGE_FILE_AUTO_DELETE_DAYS} days after upload to preserve server bandwidth and security. Keep local backups of your master files.`
      ]
    },
    {
      icon: FiShield,
      title: '4. Social Media Marketing, Growth Plans & CDR Templates',
      items: [
        'Social Media & Digital Plans: Service deliverables (posts, reels, ad setups, websites) begin upon brief alignment and WhatsApp/onboarding confirmation. Ad budgets for Meta or Google campaigns are billed directly by the respective ad platforms and remain separate from Visual Blink management fees unless explicitly bundled.',
        'Templates (CDR / Editable Files): Free and paid downloadable templates are licensed for personal and commercial client print design use; reselling or redistributing raw template packages on competing marketplaces is prohibited.'
      ]
    },
    {
      icon: FiTruck,
      title: '5. Cancellations, Dispatch & Re-Print Guarantee',
      items: [
        'Cancellations: Because custom printing materials are customized immediately upon prepress approval, orders cannot be cancelled or refunded once production printing has begun.',
        'Re-Print Guarantee: In the event of a verified manufacturing defect (wrong size, damaged stock in transit, lamination fault, or trim defect outside standard bleed margins), report the issue with clear photographs within 48 hours of delivery for a complimentary expedited re-print.',
        `Dispute & Support Desk: Reach us on WhatsApp (${APP_CONFIG.CONTACT_NUMBER}) or support@visualblink.com for rapid resolution.`
      ]
    },
    {
      icon: FiAlertCircle,
      title: '6. Governing Law & Updates',
      items: [
        'These Terms & Conditions are governed by applicable Indian commercial and digital commerce laws. Visual Blink may update these terms as new services or payment integrations are introduced.'
      ]
    }
  ];

  return (
    <div className="bg-[#FAFBFD] min-h-screen text-[#0B1633] font-sans pb-20">
      {/* Header Banner */}
      <section className="bg-[#07152F] text-white py-12 sm:py-16 border-b border-slate-800 relative overflow-hidden">
        <div className="absolute top-0 left-1/4 w-[420px] h-[260px] bg-purple-600/15 blur-[110px] pointer-events-none" />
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
            <span className="text-[#025afc] font-bold">Terms &amp; Conditions</span>
          </div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-bold uppercase tracking-wider text-purple-300">
            <FiFileText className="w-3.5 h-3.5" /> Service &amp; Print Agreement
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white m-0">
            Terms &amp; Conditions
          </h1>
          <p className="text-slate-300 text-sm sm:text-[15px] max-w-2xl leading-relaxed m-0">
            Commercial printing guidelines, all-inclusive pricing, advance payment rules, Social Media Growth Studio terms, and re-print guarantees.
          </p>
        </div>
      </section>

      {/* Terms Sections */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-6">
        <div className="bg-purple-50/70 border border-purple-200 rounded-2xl p-4 sm:p-5 text-xs sm:text-[13.5px] text-slate-700 font-medium flex flex-wrap items-center justify-between gap-2">
          <span>
            <strong>Last Updated:</strong> January 2027 • Visual Blink ({BRANDING.legalEntityLine})
          </span>
          <button
            type="button"
            onClick={() => setCurrentPage && setCurrentPage('privacy-policy')}
            className="text-purple-700 font-bold hover:underline bg-transparent border-none p-0 cursor-pointer"
          >
            Read Privacy Policy →
          </button>
        </div>

        {sections.map((sec) => {
          const Icon = sec.icon;
          return (
            <div key={sec.title} className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-xs space-y-3.5">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
                <span className="w-10 h-10 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </span>
                <h2 className="text-lg sm:text-xl font-bold text-[#07152F] m-0">{sec.title}</h2>
              </div>
              <ul className="space-y-2.5 m-0 p-0 list-none">
                {sec.items.map((text, idx) => (
                  <li key={idx} className="text-[13.5px] sm:text-[14.5px] text-slate-600 leading-relaxed flex items-start gap-2.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-purple-600 mt-2 shrink-0" />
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
