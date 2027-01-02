import { useState, useEffect, useMemo } from 'react';
import { FiArrowRight, FiArrowLeft, FiClock, FiSearch, FiCalendar } from 'react-icons/fi';
import { subscribeToHomepageBlogs } from '../services/firebase';
import { parseLocationRoute, createSeoSlug } from '../utils/seoRouting';

const FALLBACK_BLOG_POSTS = [
  {
    id: 'blog_1',
    slug: '5-creative-business-card-ideas-that-stand-out',
    category: 'Design Guide',
    title: '5 Crucial Tips for Designing High-Impact Business Cards',
    desc: 'Learn font hierarchy, bleed margins, spot UV placement, and stock choices that leave lasting corporate impressions.',
    content:
      'Your business card is often the first physical impression of your brand. Choosing 350–400 GSM velvet matte paper with metallic foil or raised Spot UV draws immediate visual and tactile attention.\n\nKeep margins clear (3–5 mm inside trim edges), convert all fonts to curves before sending to print, and pair clean typography with a trackable QR code.',
    date: 'Mar 12, 2026',
    readTime: '4 min read',
    img: 'https://images.unsplash.com/photo-1612831819695-7e71f5ccf16c?auto=format&fit=crop&q=80&w=900'
  },
  {
    id: 'blog_2',
    slug: 'how-custom-packaging-can-boost-your-brand',
    category: 'Packaging',
    title: 'How Custom Mailer Boxes Increase Unboxing Brand Engagement',
    desc: 'Discover why custom printed packaging boxes boost customer retention and organic social sharing.',
    content:
      'Custom printed packaging transforms routine shipping into a memorable brand ritual. Consistent color matching, structural dieline precision, and interior messaging build immediate trust and boost repeat customer orders.',
    date: 'Mar 08, 2026',
    readTime: '5 min read',
    img: 'https://images.unsplash.com/photo-1586953208448-b95a79798f07?auto=format&fit=crop&q=80&w=900'
  },
  {
    id: 'blog_3',
    slug: 'choosing-the-right-paper-for-your-prints',
    category: 'Print Guides',
    title: 'GSM Breakdown: Choosing the Right Paper Weight for Brochures',
    desc: 'A complete breakdown of 150gsm, 300gsm, matte coatings, and eco-recycled kraft paper options.',
    content:
      'Brochures and product catalogues benefit from 170 GSM art paper inner pages paired with a 300 GSM matte-laminated cover. Lighter 100 GSM maplitho works cleanly for bill books and letterheads written on with pens.',
    date: 'Feb 28, 2026',
    readTime: '6 min read',
    img: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=900'
  }
];

export function BlogPage({ setCurrentPage }) {
  const [liveBlogs, setLiveBlogs] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSlug, setSelectedSlug] = useState(() => parseLocationRoute().slug || '');

  useEffect(() => {
    const unsub = subscribeToHomepageBlogs((data) => {
      setLiveBlogs(data && data.length > 0 ? data : []);
    });
    return () => {
      if (typeof unsub === 'function') unsub();
    };
  }, []);

  useEffect(() => {
    const syncRoute = () => {
      setSelectedSlug(parseLocationRoute().slug || '');
    };
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('urlchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('urlchange', syncRoute);
    };
  }, []);

  const posts = useMemo(() => {
    const source = liveBlogs.length > 0 ? liveBlogs : FALLBACK_BLOG_POSTS;
    return source.map((p, idx) => ({
      ...p,
      id: p.id || `blog_${idx}`,
      slug: p.slug || p.url || createSeoSlug(p.title),
      tag: p.category || p.tag || 'Insights',
      image: p.img || p.image || FALLBACK_BLOG_POSTS[0].img,
      readTime: p.readTime || '4 min read',
      desc: p.desc || p.summary || p.content || 'Insights from Visual Blink Print & Growth Studio.'
    }));
  }, [liveBlogs]);

  const activeArticle = useMemo(() => {
    if (!selectedSlug) return null;
    const clean = createSeoSlug(selectedSlug);
    return (
      posts.find(
        (p) =>
          createSeoSlug(p.slug) === clean ||
          createSeoSlug(p.url) === clean ||
          createSeoSlug(p.title) === clean ||
          String(p.id) === selectedSlug
      ) || null
    );
  }, [posts, selectedSlug]);

  useEffect(() => {
    if (activeArticle) {
      document.title = `${activeArticle.title} | VisualBlink Blog`;
    } else {
      document.title = 'Blog & Print Insights | VisualBlink';
    }
  }, [activeArticle]);

  const openArticle = (post) => {
    const slug = post.slug || createSeoSlug(post.title);
    setSelectedSlug(slug);
    if (setCurrentPage) {
      setCurrentPage('blog', { slug });
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const backToList = () => {
    setSelectedSlug('');
    if (setCurrentPage) {
      setCurrentPage('blog');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (activeArticle) {
    const paragraphs = String(activeArticle.content || activeArticle.desc || '')
      .split(/\n+/)
      .map((s) => s.trim())
      .filter(Boolean);

    return (
      <div className="bg-[#FAFBFD] font-sans min-h-screen text-[#0B1633] pb-20">
        <section className="bg-[#07152F] text-white py-10 sm:py-14 border-b border-slate-800">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-4">
            <button
              type="button"
              onClick={backToList}
              className="inline-flex items-center gap-2 text-xs font-bold text-blue-300 hover:text-white bg-white/10 px-3.5 py-1.5 rounded-full border border-white/15 cursor-pointer"
            >
              <FiArrowLeft className="w-3.5 h-3.5" /> All Blog Articles
            </button>

            <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-slate-300">
              <span className="px-3 py-1 rounded-full bg-[#025afc] text-white">{activeArticle.tag}</span>
              <span className="flex items-center gap-1.5">
                <FiCalendar className="w-3.5 h-3.5" /> {activeArticle.date}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1.5">
                <FiClock className="w-3.5 h-3.5" /> {activeArticle.readTime}
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl lg:text-[40px] font-extrabold text-white leading-tight m-0">
              {activeArticle.title}
            </h1>
          </div>
        </section>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
          <div className="rounded-3xl overflow-hidden border border-slate-200 shadow-lg bg-white aspect-[16/9]">
            <img
              src={activeArticle.image}
              alt={activeArticle.title}
              className="w-full h-full object-cover"
            />
          </div>

          <article className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/80 shadow-xs space-y-5">
            {activeArticle.desc && (
              <p className="text-base sm:text-lg font-semibold text-slate-800 leading-relaxed border-l-4 border-[#025afc] pl-4 m-0">
                {activeArticle.desc}
              </p>
            )}

            <div className="space-y-4 text-[15px] text-slate-600 leading-relaxed">
              {paragraphs.map((p, idx) => (
                <p key={idx} className="m-0">
                  {p}
                </p>
              ))}
            </div>
          </article>

          <div className="bg-gradient-to-r from-[#07152F] to-[#1d2b64] rounded-3xl p-6 sm:p-8 text-white flex flex-wrap items-center justify-between gap-4 shadow-lg">
            <div>
              <h3 className="text-lg font-bold m-0 text-white">Ready to print your next project?</h3>
              <p className="text-xs sm:text-sm text-blue-100 mt-1 m-0">
                Explore custom visiting cards, packaging boxes, brochures &amp; Growth Studio campaigns.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCurrentPage && setCurrentPage('products')}
              className="px-6 py-3 rounded-full bg-white text-[#07152F] font-bold text-xs uppercase tracking-wider border-none cursor-pointer shadow-md"
            >
              Browse Catalog →
            </button>
          </div>
        </div>
      </div>
    );
  }

  const filtered = posts.filter(
    (p) =>
      p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.tag.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="bg-[#FAFBFD] font-sans min-h-screen text-[#0B1633] pb-16">
      {/* Page Hero Header — Deep Navy #07152F */}
      <section className="bg-[#07152F] text-white py-14 sm:py-18 relative overflow-hidden border-b border-slate-800">
        <div className="absolute top-0 right-1/3 w-[500px] h-[300px] bg-[#025afc]/10 blur-[120px] pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center sm:text-left">
          <div className="flex items-center gap-2 mb-3 justify-center sm:justify-start text-[14px] font-semibold text-slate-400">
            <button
              type="button"
              onClick={() => setCurrentPage && setCurrentPage('home')}
              className="hover:text-white bg-transparent border-none p-0 text-slate-400 cursor-pointer font-semibold"
            >
              Home
            </button>
            <span>/</span>
            <span className="text-[#025afc] font-bold">Blog &amp; Insights</span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight mb-3">
            Print &amp; Growth Insights
          </h1>
          <p className="text-slate-300 text-[15px] max-w-2xl leading-relaxed">
            Expert articles on prepress setup, paper stock comparisons, foil stamping techniques, and brand collateral strategies.
          </p>
        </div>
      </section>

      {/* Main Articles Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="mb-10 max-w-md relative">
          <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-[#667085] w-5 h-5" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search articles..."
            className="w-full pl-12 pr-4 py-3 bg-white border border-[#E7EAF0] rounded-[12px] text-[14px] text-[#0B1633] focus:outline-none focus:border-[#025afc]"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {filtered.map((post) => (
            <article
              key={post.id}
              onClick={() => openArticle(post)}
              className="group bg-white rounded-2xl overflow-hidden border border-[#E7EAF0] hover:border-[#025afc]/40 hover:shadow-xl transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between cursor-pointer"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F7F8FA]">
                <img
                  src={post.image}
                  alt={post.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <span className="absolute top-3.5 left-3.5 bg-[#025afc] text-white text-xs font-bold px-3 py-1 rounded-full">
                  {post.tag}
                </span>
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-3 text-xs text-[#667085] font-semibold mb-2">
                    <span>{post.date}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <FiClock className="w-3.5 h-3.5" /> {post.readTime}
                    </span>
                  </div>
                  <h2 className="text-lg font-bold text-[#0B1633] group-hover:text-[#025afc] transition-colors leading-snug mb-2.5">
                    {post.title}
                  </h2>
                  <p className="text-[#667085] text-[13.5px] leading-relaxed mb-5 line-clamp-3">
                    {post.desc}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#E7EAF0]">
                  <span className="text-[#025afc] font-bold text-[13.5px] inline-flex items-center gap-1.5 group-hover:gap-2.5 transition-all">
                    Read Full Article <FiArrowRight className="w-4 h-4" />
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
