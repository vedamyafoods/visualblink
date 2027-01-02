import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Save, BookOpen, Upload, RefreshCw, Cloud, CheckCircle2, Globe } from 'lucide-react';
import { uploadToCloudinary } from '../../../services/cloudinary';
import {
  subscribeToHomepageBlogs,
  saveHomepageBlog,
  deleteHomepageBlog
} from '../../../services/firebase';
import { CloudinaryMediaPickerModal } from '../cloudinary/CloudinaryMediaPickerModal';
import { createSeoSlug } from '../../../utils/seoRouting';

const STARTER_BLOGS = [
  {
    id: 'blog_1',
    title: '5 Creative Business Card Ideas That Stand Out',
    slug: '5-creative-business-card-ideas-that-stand-out',
    url: '5-creative-business-card-ideas-that-stand-out',
    category: 'Design Tips',
    date: 'Mar 12, 2026',
    readTime: '4 min read',
    img: 'https://images.unsplash.com/photo-1612831819695-7e71f5ccf16c?auto=format&fit=crop&q=80&w=900',
    desc: 'Learn font hierarchy, bleed margins, spot UV placement, and textured stock choices that leave lasting corporate impressions.',
    content: 'Your visiting card is often the very first tactile touchpoint a client has with your brand. Upgrading from plain paper to 350–400 GSM matte velvet stock, Spot UV highlights, or metallic foil logos immediately elevates brand recall.\n\nKeep typography clean, give generous margins (3–5 mm trim safe area), and include a crisp scannable QR code linked directly to your WhatsApp or website.'
  },
  {
    id: 'blog_2',
    title: 'How Custom Packaging Can Boost Your Brand',
    slug: 'how-custom-packaging-can-boost-your-brand',
    url: 'how-custom-packaging-can-boost-your-brand',
    category: 'Business Growth',
    date: 'Mar 08, 2026',
    readTime: '5 min read',
    img: 'https://images.unsplash.com/photo-1586953208448-b95a79798f07?auto=format&fit=crop&q=80&w=900',
    desc: 'Discover why custom printed packaging boxes boost customer retention, perceived product value, and organic social sharing.',
    content: 'Branded corrugated mailers and printed folding cartons turn everyday deliveries into memorable unboxing experiences. Consistent exterior logo placement and inside-lid thank-you messaging drive repeat orders across D2C and retail brands.'
  },
  {
    id: 'blog_3',
    title: 'A Complete Guide to Choosing the Right Paper for Your Prints',
    slug: 'complete-guide-to-choosing-the-right-paper-for-your-prints',
    url: 'complete-guide-to-choosing-the-right-paper-for-your-prints',
    category: 'Print Guides',
    date: 'Feb 28, 2026',
    readTime: '6 min read',
    img: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=900',
    desc: 'Understand 130–170 GSM art paper vs 300–400 GSM card stock, matte vs gloss lamination, and uncoated letterheads.',
    content: 'Selecting the right GSM weight ensures brochures feel substantial without cracking along folds, while letterheads on 100 GSM maplitho write smoothly with pens and laser printers.'
  }
];

export const BlogsManager = () => {
  const [blogs, setBlogs] = useState([]);
  const [saving, setSaving] = useState(false);
  const [saveToast, setSaveToast] = useState('');
  const [uploadingObj, setUploadingObj] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [pickerIndex, setPickerIndex] = useState(null);
  const [manualSlugFlags, setManualSlugFlags] = useState({});

  useEffect(() => {
    const unsub = subscribeToHomepageBlogs((data) => {
      if (data && data.length > 0) {
        setBlogs(data);
      } else {
        setBlogs(STARTER_BLOGS);
      }
    });
    return () => unsub();
  }, []);

  const flashToast = (msg) => {
    setSaveToast(msg);
    setTimeout(() => setSaveToast(''), 3000);
  };

  const handleUpdate = (index, field, value) => {
    const newData = [...blogs];
    const item = { ...newData[index], [field]: value };

    if (field === 'title' && !manualSlugFlags[index]) {
      const nextSlug = createSeoSlug(value);
      item.slug = nextSlug;
      item.url = nextSlug;
    } else if (field === 'slug' || field === 'url') {
      const clean = value.toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+/, '');
      item.slug = clean;
      item.url = clean;
      setManualSlugFlags((prev) => ({ ...prev, [index]: true }));
    }

    newData[index] = item;
    setBlogs(newData);
  };

  const handleRegenerateSlug = (index) => {
    const item = blogs[index];
    const fresh = createSeoSlug(item?.title || '');
    setManualSlugFlags((prev) => ({ ...prev, [index]: false }));
    const next = [...blogs];
    next[index] = { ...item, slug: fresh, url: fresh };
    setBlogs(next);
  };

  const handleAdd = () => {
    const newPost = {
      id: `blog_${Date.now()}`,
      title: 'New Print & Branding Guide',
      slug: `new-print-branding-guide-${Date.now().toString().slice(-4)}`,
      url: `new-print-branding-guide-${Date.now().toString().slice(-4)}`,
      category: 'Print Guides',
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      readTime: '4 min read',
      img: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=900',
      desc: '',
      content: ''
    };
    setBlogs([newPost, ...blogs]);
  };

  const handleDelete = async (index, id) => {
    if (!window.confirm('Delete this blog post?')) return;
    if (id) await deleteHomepageBlog(id);
    setBlogs(blogs.filter((_, i) => i !== index));
    flashToast('Blog post deleted.');
  };

  const handleSaveOne = async (item) => {
    setSaving(true);
    await saveHomepageBlog(item);
    setSaving(false);
    flashToast(`Saved "${item.title}" to Firebase!`);
  };

  const handleSaveAll = async () => {
    setSaving(true);
    for (const item of blogs) {
      await saveHomepageBlog(item);
    }
    setSaving(false);
    flashToast('All blog posts published to Firebase!');
  };

  const handleImageUpload = async (e, index) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingObj(index);
    setUploadProgress(0);
    try {
      const res = await uploadToCloudinary(file, 'homepage_blogs', (pct) => {
        setUploadProgress(pct);
      });
      if (res && (res.secureUrl || res.url)) {
        handleUpdate(index, 'img', res.secureUrl || res.url);
      }
    } catch (err) {
      console.warn('Blog image upload error:', err);
    } finally {
      setUploadingObj(null);
      setUploadProgress(0);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-6 pb-12 font-sans text-slate-900">
      <div className="bg-gradient-to-r from-[#07152F] via-[#12264F] to-[#025afc] p-6 rounded-3xl text-white shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-white/15 border border-white/25 text-white text-[10px] font-bold uppercase tracking-widest mb-1.5">
            <BookOpen className="w-3 h-3" /> Content &amp; SEO Journal
          </span>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white m-0">
            Blog &amp; Articles Publisher (Firebase Live Sync)
          </h2>
          <p className="text-[13.5px] text-blue-100 max-w-2xl mt-1 font-medium m-0">
            Publish articles displayed in Home Page &ldquo;Latest from Our Blog&rdquo; &amp; <strong>/blog</strong> with automatic editable SEO URL slugs.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleAdd}
            className="px-4 py-2.5 rounded-2xl bg-white/15 hover:bg-white/25 text-white font-bold text-xs border border-white/25 flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> New Blog Post
          </button>
          <button
            type="button"
            onClick={handleSaveAll}
            disabled={saving}
            className="px-5 py-2.5 rounded-2xl bg-white hover:bg-blue-50 text-[#07152F] font-bold text-xs flex items-center gap-1.5 shadow-lg border-none cursor-pointer disabled:opacity-60"
          >
            <Save className="w-4 h-4" /> {saving ? 'Publishing...' : 'Publish All to Firebase'}
          </button>
        </div>
      </div>

      {saveToast && (
        <div className="px-4 py-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{saveToast}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {blogs.map((item, i) => {
          const previewSlug = item.slug || item.url || createSeoSlug(item.title);
          return (
            <div key={item.id || i} className="p-5 rounded-3xl border border-slate-200 bg-white shadow-xs space-y-4">
              <div className="flex justify-between items-center border-b border-slate-100 pb-2.5">
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#025afc]">
                  Article #{i + 1}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleSaveOne(item)}
                    className="px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-600 text-blue-700 hover:text-white font-bold text-[11px] border border-blue-200 transition cursor-pointer"
                  >
                    Save Article
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(i, item.id)}
                    className="p-1.5 rounded-xl text-rose-500 hover:bg-rose-50 border-none bg-transparent cursor-pointer"
                    title="Delete Blog"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <div className="space-y-2 shrink-0">
                  <div className="w-full sm:w-32 h-32 rounded-2xl border border-slate-200 overflow-hidden bg-slate-100 relative group">
                    {item.img ? (
                      <img src={item.img} alt="cover" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs text-slate-400 font-bold">
                        No Cover
                      </div>
                    )}
                    <label
                      className={`absolute inset-0 bg-slate-950/75 text-white flex flex-col items-center justify-center transition cursor-pointer text-[10px] font-bold p-1 text-center ${
                        uploadingObj === i ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                      }`}
                    >
                      {uploadingObj === i ? (
                        <div className="flex flex-col items-center gap-1 w-full px-2">
                          <div className="w-4 h-4 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
                          <span className="text-blue-300 font-mono text-[10px]">{uploadProgress}%</span>
                        </div>
                      ) : (
                        <>
                          <Upload className="w-4 h-4 mb-1" />
                          <span>Upload Cover</span>
                        </>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleImageUpload(e, i)}
                        disabled={uploadingObj === i}
                        className="hidden"
                      />
                    </label>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPickerIndex(i)}
                    className="w-full sm:w-32 px-2 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-[10.5px] border border-blue-200 flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Cloud className="w-3 h-3" /> Cloudinary
                  </button>
                </div>

                <div className="flex-1 space-y-3 min-w-0">
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
                      Blog Title *
                    </label>
                    <input
                      type="text"
                      value={item.title || ''}
                      onChange={(e) => handleUpdate(i, 'title', e.target.value)}
                      className="w-full p-2.5 border border-slate-200 rounded-xl text-sm font-bold bg-slate-50 focus:bg-white focus:outline-none focus:border-[#025afc]"
                    />
                  </div>

                  {/* Auto + Editable SEO Slug */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-[#025afc] flex items-center gap-1">
                        <Globe className="w-3 h-3" /> SEO URL Slug (Editable)
                      </label>
                      <button
                        type="button"
                        onClick={() => handleRegenerateSlug(i)}
                        className="text-[10px] font-bold text-slate-500 hover:text-[#025afc] flex items-center gap-1 bg-transparent border-none p-0 cursor-pointer"
                      >
                        <RefreshCw className="w-2.5 h-2.5" /> Auto from Title
                      </button>
                    </div>
                    <input
                      type="text"
                      value={item.slug || item.url || ''}
                      onChange={(e) => handleUpdate(i, 'slug', e.target.value)}
                      placeholder="auto-generated-from-title"
                      className="w-full p-2 border border-blue-200 rounded-xl text-xs font-mono font-bold text-blue-700 bg-blue-50/40 focus:outline-none focus:border-[#025afc]"
                    />
                    <span className="text-[10px] text-slate-400 font-mono block mt-0.5 truncate">
                      visualblink.com/blog/{previewSlug}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Category</label>
                      <input
                        type="text"
                        value={item.category || ''}
                        onChange={(e) => handleUpdate(i, 'category', e.target.value)}
                        className="w-full p-2 border border-slate-200 rounded-xl text-xs font-bold"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Date</label>
                      <input
                        type="text"
                        value={item.date || ''}
                        onChange={(e) => handleUpdate(i, 'date', e.target.value)}
                        className="w-full p-2 border border-slate-200 rounded-xl text-xs font-semibold"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Read Time</label>
                      <input
                        type="text"
                        value={item.readTime || '4 min read'}
                        onChange={(e) => handleUpdate(i, 'readTime', e.target.value)}
                        className="w-full p-2 border border-slate-200 rounded-xl text-xs font-semibold"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-2.5 pt-2 border-t border-slate-100">
                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">
                    Short Summary / Excerpt
                  </label>
                  <input
                    type="text"
                    value={item.desc || item.summary || ''}
                    onChange={(e) => handleUpdate(i, 'desc', e.target.value)}
                    placeholder="1-2 sentence overview displayed on cards..."
                    className="w-full p-2.5 border border-slate-200 rounded-xl text-xs font-medium bg-slate-50 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">
                    Full Article Content
                  </label>
                  <textarea
                    rows={3}
                    value={item.content || ''}
                    onChange={(e) => handleUpdate(i, 'content', e.target.value)}
                    placeholder="Write full article paragraphs here (shown when a visitor opens /blog/slug)..."
                    className="w-full p-2.5 border border-slate-200 rounded-xl text-xs font-medium bg-slate-50 focus:bg-white"
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {pickerIndex !== null && (
        <CloudinaryMediaPickerModal
          isOpen={true}
          initialType="image"
          uploadFolder="homepage_blogs"
          onClose={() => setPickerIndex(null)}
          onSelect={(url) => {
            handleUpdate(pickerIndex, 'img', url);
            setPickerIndex(null);
          }}
        />
      )}
    </div>
  );
};
