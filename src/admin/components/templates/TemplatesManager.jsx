import React, { useState, useMemo } from 'react';
import {
  FileCode,
  Plus,
  Search,
  Edit3,
  Trash2,
  X,
  Upload,
  Video,
  Download,
  Image as ImageIcon,
  RefreshCw,
  CheckCircle2,
  Tag,
  Cloud,
  Globe
} from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import { uploadToCloudinary } from '../../../services/cloudinary';
import { CloudinaryMediaPickerModal } from '../cloudinary/CloudinaryMediaPickerModal';

const DEFAULT_TEMPLATE_CATEGORIES = [
  'Packaging',
  'Rice Bag',
  'Wedding Card',
  'Brochure & Flyer',
  'Visiting Card',
  'Sticker & Label',
  'Social Media',
  'Poster & Banner'
];

const createTplSlug = (str) =>
  (str || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const EMPTY_FORM = {
  id: '',
  title: '',
  slug: '',
  category: 'Packaging',
  isFree: true,
  price: 0,
  originalPrice: 0,
  images: [],
  videoUrl: '',
  cdrFileUrl: '',
  cdrFileName: '',
  cdrFileSize: 0,
  fileType: 'CDR, JPG, PDF, EPS',
  dimension: 'Scalable Vector',
  fontUsed: 'Editable Text',
  designBy: 'VisualBlink Studio',
  publishedDate: new Date().toISOString().slice(0, 10),
  totalSales: 0,
  description: '',
  active: true
};

export const TemplatesManager = () => {
  const { templates = [], saveTemplate, removeTemplate } = useAdmin();

  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all'); // 'all' | 'free' | 'premium'
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploadingType, setUploadingType] = useState(null); // 'image' | 'video' | 'cdr'
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState('');
  const [pickerTarget, setPickerTarget] = useState(null); // 'image' | 'video' | 'cdr' | null
  const [slugEdited, setSlugEdited] = useState(false);

  const stats = useMemo(() => {
    const total = templates.length;
    const freeCount = templates.filter((t) => t.isFree).length;
    const premiumCount = templates.filter((t) => !t.isFree).length;
    const totalDownloads = templates.reduce((acc, t) => acc + (Number(t.downloadsCount ?? t.totalSales ?? 0) || 0), 0);
    return { total, freeCount, premiumCount, totalDownloads };
  }, [templates]);

  const filtered = useMemo(() => {
    return templates.filter((t) => {
      if (filterType === 'free' && !t.isFree) return false;
      if (filterType === 'premium' && t.isFree) return false;
      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase();
        return (
          (t.title || '').toLowerCase().includes(q) ||
          (t.category || '').toLowerCase().includes(q) ||
          (t.designBy || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [templates, filterType, searchTerm]);

  const openAddModal = () => {
    setForm({
      ...EMPTY_FORM,
      publishedDate: new Date().toISOString().slice(0, 10)
    });
    setImageUrlInput('');
    setUploadError('');
    setSlugEdited(false);
    setModalOpen(true);
  };

  const openEditModal = (tpl) => {
    setForm({
      ...EMPTY_FORM,
      ...tpl,
      slug: tpl.slug || createTplSlug(tpl.title || ''),
      images: Array.isArray(tpl.images) && tpl.images.length > 0 ? tpl.images : (tpl.image ? [tpl.image] : [])
    });
    setImageUrlInput('');
    setUploadError('');
    setSlugEdited(Boolean(tpl.slug));
    setModalOpen(true);
    setModalOpen(true);
  };

  const handleUploadMedia = async (e, type) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setUploadError('');
    setUploadingType(type);
    setUploadProgress(0);

    try {
      if (type === 'image') {
        const uploadedUrls = [];
        for (const f of files) {
          const res = await uploadToCloudinary(f, 'templates_images', (pct) => setUploadProgress(pct));
          if (res?.secureUrl || res?.url) {
            uploadedUrls.push(res.secureUrl || res.url);
          } else {
            setUploadError(res?.error || 'Image upload failed. Please try again.');
          }
        }
        if (uploadedUrls.length > 0) {
          setForm((prev) => ({
            ...prev,
            images: [...(prev.images || []), ...uploadedUrls]
          }));
        }
      } else if (type === 'video') {
        const file = files[0];
        const res = await uploadToCloudinary(file, 'templates_videos', (pct) => setUploadProgress(pct));
        if (res?.secureUrl || res?.url) {
          setForm((prev) => ({ ...prev, videoUrl: res.secureUrl || res.url }));
        } else {
          setUploadError(res?.error || 'Video upload failed.');
        }
      } else if (type === 'cdr') {
        const file = files[0];
        if (file.size > 200 * 1024 * 1024) {
          setUploadError('File exceeds 200MB limit.');
          return;
        }
        const res = await uploadToCloudinary(file, 'templates_cdr_files', (pct) => setUploadProgress(pct));
        if (res?.secureUrl || res?.url) {
          setForm((prev) => ({
            ...prev,
            cdrFileUrl: res.secureUrl || res.url,
            cdrFileName: res.originalFileName || file.name,
            cdrFileSize: file.size || res.fileSize || 0
          }));
        } else {
          setUploadError(res?.error || 'CDR file upload failed.');
        }
      }
    } catch (err) {
      setUploadError(err.message || 'Upload failed.');
    } finally {
      setUploadingType(null);
      setUploadProgress(0);
      e.target.value = '';
    }
  };

  const handleAddImageUrl = () => {
    const clean = imageUrlInput.trim();
    if (!clean) return;
    setForm((prev) => ({
      ...prev,
      images: [...(prev.images || []), clean]
    }));
    setImageUrlInput('');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      alert('Please enter a Template Name.');
      return;
    }
    setSaving(true);
    try {
      await saveTemplate({
        ...form,
        title: form.title.trim(),
        slug: (form.slug || createTplSlug(form.title)).replace(/^-|-$/g, ''),
        price: form.isFree ? 0 : Math.max(0, Number(form.price) || 0),
        originalPrice: form.isFree ? 0 : Math.max(Number(form.price) || 0, Number(form.originalPrice) || Number(form.price) || 0)
      });
      setModalOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const previewDiscount = (!form.isFree && Number(form.originalPrice) > Number(form.price))
    ? Math.round(((Number(form.originalPrice) - Number(form.price)) / Number(form.originalPrice)) * 100)
    : 0;

  return (
    <div className="space-y-6 text-slate-800 font-sans pb-12">
      {/* Hero Banner Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-6 rounded-3xl text-white shadow-xl">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-3 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-[10px] font-bold uppercase tracking-widest">
              CDR &amp; Editable Templates Hub
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight flex items-center gap-2 text-white m-0">
            <FileCode className="w-6 h-6 text-emerald-400" />
            Templates Studio (Free &amp; Premium CDR)
          </h2>
          <p className="text-[13.5px] text-slate-300 max-w-2xl mt-1 mb-0">
            Upload preview images, demo video, downloadable .CDR/.PSD/.AI files, pricing, dimensions, and designer info.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="px-5 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-extrabold text-[13.5px] flex items-center gap-2 shadow-lg transition cursor-pointer border-none"
        >
          <Plus className="w-4 h-4" /> Upload New Template
        </button>
      </div>

      {/* Stats Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-[11px] font-bold uppercase text-slate-400 block">Total Templates</span>
          <span className="text-2xl font-extrabold text-slate-900">{stats.total}</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-[11px] font-bold uppercase text-emerald-600 block">Free CDR Templates</span>
          <span className="text-2xl font-extrabold text-emerald-600">{stats.freeCount}</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-[11px] font-bold uppercase text-amber-600 block">Premium Templates</span>
          <span className="text-2xl font-extrabold text-amber-600">{stats.premiumCount}</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-[11px] font-bold uppercase text-blue-600 block">Total Downloads / Sales</span>
          <span className="text-2xl font-extrabold text-blue-600">{stats.totalDownloads}</span>
        </div>
      </div>

      {/* Search & Filter Row */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search templates by name, category or designer..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="flex items-center gap-1.5">
          {[
            { id: 'all', label: 'All Templates' },
            { id: 'free', label: 'Free CDR' },
            { id: 'premium', label: 'Premium Paid' }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterType(tab.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border cursor-pointer transition ${
                filterType === tab.id
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Templates Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 space-y-3">
          <FileCode className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-lg font-bold text-slate-800 m-0">No Templates Found</h3>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            Click &ldquo;Upload New Template&rdquo; above to publish Free or Premium CDR templates with images, preview video, and downloadable source files.
          </p>
          <button
            type="button"
            onClick={openAddModal}
            className="px-5 py-2.5 rounded-xl bg-blue-600 text-white font-bold text-xs border-none cursor-pointer"
          >
            + Add Your First Template
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filtered.map((tpl) => {
            const thumb = (tpl.images && tpl.images[0]) || tpl.image;
            return (
              <div
                key={tpl.id}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[4/3] bg-slate-900 relative overflow-hidden">
                    {thumb ? (
                      <img src={thumb} alt={tpl.title} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-500 text-xs font-semibold">
                        No Preview Image
                      </div>
                    )}
                    <span
                      className={`absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider ${
                        tpl.isFree ? 'bg-emerald-500 text-white' : 'bg-amber-400 text-slate-950'
                      }`}
                    >
                      {tpl.isFree ? 'FREE' : `PREMIUM • ₹${tpl.price}`}
                    </span>

                    {tpl.videoUrl && (
                      <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-md bg-black/75 text-white text-[10px] font-bold flex items-center gap-1">
                        <Video className="w-3 h-3 text-rose-400" /> Video
                      </span>
                    )}
                  </div>

                  <div className="p-4 space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-bold text-blue-600">
                      <span>{tpl.category}</span>
                      <span className="text-slate-400">{tpl.fileType}</span>
                    </div>
                    <h4 className="font-bold text-sm text-slate-900 line-clamp-2 m-0">
                      {tpl.title}
                    </h4>
                    <div className="text-[11.5px] text-slate-500 font-medium space-y-0.5">
                      <div>Dimension: <strong className="text-slate-700">{tpl.dimension}</strong></div>
                      <div>Designer: <strong className="text-slate-700">{tpl.designBy}</strong></div>
                      <div className="flex items-center gap-1">
                        CDR File:{' '}
                        {tpl.cdrFileUrl ? (
                          <span className="text-emerald-600 font-bold flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" /> Attached
                          </span>
                        ) : (
                          <span className="text-rose-500 font-bold">Missing</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-slate-500">
                    {tpl.downloadsCount || 0} downloads
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEditModal(tpl)}
                      className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-blue-400 text-xs font-bold text-slate-700 flex items-center gap-1 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm(`Delete "${tpl.title}"?`)) {
                          removeTemplate(tpl.id);
                        }
                      }}
                      className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 border-none cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Template Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl w-full max-w-3xl max-h-[92vh] overflow-y-auto shadow-2xl border border-slate-200">
            <div className="sticky top-0 bg-white border-b border-slate-100 px-6 py-4 flex items-center justify-between z-10">
              <h3 className="text-lg font-bold text-slate-900 m-0 flex items-center gap-2">
                <FileCode className="w-5 h-5 text-blue-600" />
                {form.id ? 'Edit Template Details' : 'Upload New CDR / Design Template'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 border-none cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-6">
              {uploadError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">
                  {uploadError}
                </div>
              )}

              {/* Basic Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                    Template Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => {
                      const nextTitle = e.target.value;
                      setForm((prev) => ({
                        ...prev,
                        title: nextTitle,
                        slug: slugEdited ? (prev.slug || '') : createTplSlug(nextTitle)
                      }));
                    }}
                    placeholder="e.g. Premium Basmati Rice Bag Packaging Design CDR"
                    className="w-full p-3 rounded-xl border border-slate-200 text-sm font-bold focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div className="sm:col-span-2">
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[10.5px] font-bold uppercase text-blue-700 flex items-center gap-1">
                      <Globe className="w-3.5 h-3.5" /> SEO Template URL Slug (Auto-generated &amp; Editable)
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setSlugEdited(false);
                        setForm((prev) => ({ ...prev, slug: createTplSlug(prev.title) }));
                      }}
                      className="text-[10.5px] font-bold text-slate-500 hover:text-blue-600 flex items-center gap-1 bg-transparent border-none p-0 cursor-pointer"
                    >
                      <RefreshCw className="w-3 h-3" /> Auto from Name
                    </button>
                  </div>
                  <input
                    type="text"
                    value={form.slug || ''}
                    onChange={(e) => {
                      setSlugEdited(true);
                      const clean = e.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+/, '');
                      setForm((prev) => ({ ...prev, slug: clean }));
                    }}
                    placeholder="e.g. basmati-rice-bag-packaging-cdr"
                    className="w-full p-2.5 rounded-xl border border-blue-200 bg-blue-50/40 font-mono font-bold text-blue-700 text-xs focus:outline-none focus:border-blue-500"
                  />
                  <span className="text-[10.5px] text-slate-400 font-mono block mt-1 truncate">
                    Live Link: visualblink.com/templates/{form.slug || createTplSlug(form.title) || 'template-slug'}
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                    Category
                  </label>
                  <select
                    value={DEFAULT_TEMPLATE_CATEGORIES.includes(form.category) ? form.category : '__custom__'}
                    onChange={(e) => {
                      if (e.target.value !== '__custom__') {
                        setForm({ ...form, category: e.target.value });
                      }
                    }}
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-bold bg-white mb-1.5"
                  >
                    {DEFAULT_TEMPLATE_CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                    <option value="__custom__">Custom Category...</option>
                  </select>
                  <input
                    type="text"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    placeholder="Type custom category name"
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                    Pricing Type &amp; Amount
                  </label>
                  <div className="flex items-center gap-2 mb-2">
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, isFree: true, price: 0 })}
                      className={`flex-1 py-2 rounded-xl text-xs font-extrabold border cursor-pointer ${
                        form.isFree
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-slate-50 text-slate-600 border-slate-200'
                      }`}
                    >
                      Free CDR
                    </button>
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, isFree: false, price: form.price || 299 })}
                      className={`flex-1 py-2 rounded-xl text-xs font-extrabold border cursor-pointer ${
                        !form.isFree
                          ? 'bg-amber-500 text-slate-950 border-amber-500'
                          : 'bg-slate-50 text-slate-600 border-slate-200'
                      }`}
                    >
                      Premium Paid
                    </button>
                  </div>

                  {!form.isFree && (
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <span className="text-[10px] font-bold text-slate-400">Selling Price (₹)</span>
                        <input
                          type="number"
                          min="0"
                          value={form.price}
                          onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                          className="w-full p-2 rounded-xl border border-slate-200 text-xs font-bold text-emerald-700"
                        />
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-slate-400">Original MRP (₹)</span>
                        <input
                          type="number"
                          min="0"
                          value={form.originalPrice}
                          onChange={(e) => setForm({ ...form, originalPrice: Number(e.target.value) })}
                          className="w-full p-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-500"
                        />
                      </div>
                      {previewDiscount > 0 && (
                        <div className="col-span-2 text-[11px] font-bold text-emerald-600 flex items-center gap-1">
                          <Tag className="w-3 h-3" /> Shows -{previewDiscount}% OFF badge on detail page
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Spec Metadata Grid (Screenshot 3 right card rows) */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 m-0">
                  Template Specifications (Shown in Detail Card)
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">File Type</label>
                    <input
                      type="text"
                      value={form.fileType}
                      onChange={(e) => setForm({ ...form, fileType: e.target.value })}
                      placeholder="CDR, JPG, PDF, EPS"
                      className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Dimension</label>
                    <input
                      type="text"
                      value={form.dimension}
                      onChange={(e) => setForm({ ...form, dimension: e.target.value })}
                      placeholder="380×460×90 or A4"
                      className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Font Used</label>
                    <input
                      type="text"
                      value={form.fontUsed}
                      onChange={(e) => setForm({ ...form, fontUsed: e.target.value })}
                      placeholder="Editable Text"
                      className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Design By</label>
                    <input
                      type="text"
                      value={form.designBy}
                      onChange={(e) => setForm({ ...form, designBy: e.target.value })}
                      placeholder="Designer or VisualBlink Studio"
                      className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Published Date</label>
                    <input
                      type="date"
                      value={form.publishedDate}
                      onChange={(e) => setForm({ ...form, publishedDate: e.target.value })}
                      className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Total Sales / Downloads</label>
                    <input
                      type="number"
                      min="0"
                      value={form.totalSales}
                      onChange={(e) => setForm({ ...form, totalSales: Number(e.target.value) || 0, downloadsCount: Number(e.target.value) || 0 })}
                      className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold"
                    />
                  </div>
                </div>
              </div>

              {/* Preview Images Uploader */}
              <div className="bg-blue-50/50 p-4 rounded-2xl border border-blue-100 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-800 flex items-center gap-1.5 m-0">
                    <ImageIcon className="w-4 h-4 text-blue-600" /> Preview Images (Multiple Supported)
                  </h4>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPickerTarget('image')}
                      className="px-3 py-2 rounded-xl bg-white hover:bg-blue-100 text-blue-700 text-xs font-bold border border-blue-200 flex items-center gap-1.5 cursor-pointer"
                    >
                      <Cloud className="w-3.5 h-3.5" /> Select from Cloudinary
                    </button>
                    <label className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      {uploadingType === 'image' ? `Uploading ${uploadProgress}%...` : 'Upload Images'}
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        disabled={Boolean(uploadingType)}
                        onChange={(e) => handleUploadMedia(e, 'image')}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                {uploadingType === 'image' && (
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] font-bold text-blue-700">
                      <span className="flex items-center gap-1"><RefreshCw className="w-3 h-3 animate-spin" /> Uploading...</span>
                      <span>{uploadProgress}%</span>
                    </div>
                    <div className="w-full h-2 bg-blue-100 rounded-full overflow-hidden">
                      <div className="h-full bg-blue-600 transition-all" style={{ width: `${uploadProgress}%` }} />
                    </div>
                  </div>
                )}

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={imageUrlInput}
                    onChange={(e) => setImageUrlInput(e.target.value)}
                    placeholder="Or paste preview image URL..."
                    className="flex-1 p-2.5 rounded-xl border border-slate-200 bg-white text-xs font-mono"
                  />
                  <button
                    type="button"
                    onClick={handleAddImageUrl}
                    className="px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold border-none cursor-pointer"
                  >
                    Add URL
                  </button>
                </div>

                {(form.images || []).length > 0 && (
                  <div className="flex flex-wrap gap-2.5">
                    {form.images.map((imgUrl, idx) => (
                      <div key={idx} className="relative w-20 h-20 rounded-xl overflow-hidden border border-slate-200 bg-white group">
                        <img src={imgUrl} alt={`Preview ${idx + 1}`} className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setForm((prev) => ({
                            ...prev,
                            images: prev.images.filter((_, i) => i !== idx)
                          }))}
                          className="absolute top-1 right-1 w-5 h-5 rounded-full bg-rose-600 text-white text-[10px] font-bold border-none cursor-pointer flex items-center justify-center opacity-90 hover:opacity-100"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Video Uploader + CDR File Uploader Side-by-Side */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Video Uploader */}
                <div className="bg-purple-50/50 p-4 rounded-2xl border border-purple-100 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-extrabold uppercase text-slate-800 flex items-center gap-1.5">
                      <Video className="w-4 h-4 text-purple-600" /> Preview Video (Optional)
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setPickerTarget('video')}
                        className="px-2.5 py-1.5 rounded-xl bg-white hover:bg-purple-100 text-purple-700 text-[11px] font-bold border border-purple-200 flex items-center gap-1 cursor-pointer"
                      >
                        <Cloud className="w-3 h-3" /> Cloudinary
                      </button>
                      <label className="px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold cursor-pointer flex items-center gap-1">
                        <Upload className="w-3 h-3" />
                        {uploadingType === 'video' ? `${uploadProgress}%` : 'Upload Video'}
                        <input
                          type="file"
                          accept="video/mp4,video/webm,video/quicktime"
                          disabled={Boolean(uploadingType)}
                          onChange={(e) => handleUploadMedia(e, 'video')}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>

                  {uploadingType === 'video' && (
                    <div className="w-full h-2 bg-purple-100 rounded-full overflow-hidden">
                      <div className="h-full bg-purple-600 transition-all" style={{ width: `${uploadProgress}%` }} />
                    </div>
                  )}

                  <input
                    type="text"
                    value={form.videoUrl || ''}
                    onChange={(e) => setForm({ ...form, videoUrl: e.target.value })}
                    placeholder="https://res.cloudinary.com/...video.mp4"
                    className="w-full p-2 rounded-xl border border-slate-200 bg-white text-[11px] font-mono"
                  />

                  {form.videoUrl && (
                    <video
                      src={form.videoUrl}
                      controls
                      className="w-full h-28 rounded-xl bg-black object-cover"
                    />
                  )}
                </div>

                {/* Downloadable CDR / Source File Uploader */}
                <div className="bg-emerald-50/50 p-4 rounded-2xl border border-emerald-200 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-extrabold uppercase text-slate-800 flex items-center gap-1.5">
                      <Download className="w-4 h-4 text-emerald-600" /> Downloadable CDR File
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setPickerTarget('cdr')}
                        className="px-2.5 py-1.5 rounded-xl bg-white hover:bg-emerald-100 text-emerald-700 text-[11px] font-bold border border-emerald-200 flex items-center gap-1 cursor-pointer"
                      >
                        <Cloud className="w-3 h-3" /> Cloudinary
                      </button>
                      <label className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer flex items-center gap-1">
                        <Upload className="w-3 h-3" />
                        {uploadingType === 'cdr' ? `${uploadProgress}%` : 'Upload CDR'}
                        <input
                          type="file"
                          accept=".cdr,.psd,.ai,.pdf,.eps,.zip"
                          disabled={Boolean(uploadingType)}
                          onChange={(e) => handleUploadMedia(e, 'cdr')}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>

                  {uploadingType === 'cdr' && (
                    <div className="w-full h-2 bg-emerald-100 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-600 transition-all" style={{ width: `${uploadProgress}%` }} />
                    </div>
                  )}

                  <input
                    type="text"
                    value={form.cdrFileUrl || ''}
                    onChange={(e) => setForm({ ...form, cdrFileUrl: e.target.value })}
                    placeholder="Direct CDR / ZIP file URL..."
                    className="w-full p-2 rounded-xl border border-slate-200 bg-white text-[11px] font-mono"
                  />

                  {form.cdrFileUrl && (
                    <div className="p-2 rounded-xl bg-white border border-emerald-200 text-[11px] font-bold text-emerald-800 truncate">
                      ✓ Ready: {form.cdrFileName || 'Template File'}{' '}
                      {form.cdrFileSize > 0 && `(${(form.cdrFileSize / (1024 * 1024)).toFixed(2)} MB)`}
                    </div>
                  )}
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Description &amp; Usage Details
                </label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Describe editable layers, CorelDraw version compatibility, dieline instructions, etc..."
                  className="w-full p-3 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:border-blue-500 resize-none"
                />
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.active !== false}
                    onChange={(e) => setForm({ ...form, active: e.target.checked })}
                    className="accent-blue-600"
                  />
                  Publish Template Live on Storefront
                </label>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 font-bold text-xs border-none cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving || Boolean(uploadingType)}
                    className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-bold text-xs border-none cursor-pointer shadow-md"
                  >
                    {saving ? 'Saving...' : form.id ? 'Update Template' : 'Publish Template'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Cloudinary Already-Uploaded Media Picker Modal */}
      <CloudinaryMediaPickerModal
        isOpen={Boolean(pickerTarget)}
        onClose={() => setPickerTarget(null)}
        initialType={pickerTarget === 'video' ? 'video' : pickerTarget === 'cdr' ? 'raw' : 'image'}
        multiple={pickerTarget === 'image'}
        uploadFolder={
          pickerTarget === 'video'
            ? 'templates_videos'
            : pickerTarget === 'cdr'
              ? 'templates_cdr_files'
              : 'templates_images'
        }
        title={
          pickerTarget === 'video'
            ? 'Select Preview Video from Cloudinary'
            : pickerTarget === 'cdr'
              ? 'Select CDR / Source File from Cloudinary'
              : 'Select Preview Images from Cloudinary'
        }
        onSelect={(picked) => {
          if (pickerTarget === 'image') {
            const urls = (Array.isArray(picked) ? picked : [picked])
              .map((a) => a?.url || a?.secureUrl)
              .filter(Boolean);
            if (urls.length > 0) {
              setForm((prev) => ({
                ...prev,
                images: Array.from(new Set([...(prev.images || []), ...urls]))
              }));
            }
          } else if (pickerTarget === 'video' && picked) {
            setForm((prev) => ({ ...prev, videoUrl: picked.url || picked.secureUrl || '' }));
          } else if (pickerTarget === 'cdr' && picked) {
            setForm((prev) => ({
              ...prev,
              cdrFileUrl: picked.url || picked.secureUrl || '',
              cdrFileName: picked.fileName || prev.cdrFileName || 'template.cdr',
              cdrFileSize: Number(picked.bytes) || prev.cdrFileSize || 0
            }));
          }
        }}
      />
    </div>
  );
};
