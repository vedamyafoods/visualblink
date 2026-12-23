import React, { useState, useEffect, useMemo } from 'react';
import {
  X,
  Search,
  Check,
  Image as ImageIcon,
  Video,
  FileCode,
  RefreshCw,
  Upload,
  Cloud
} from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import { fetchCloudinaryLibrary, uploadToCloudinary } from '../../../services/cloudinary';

const guessResourceType = (url, explicitType) => {
  if (explicitType) return explicitType;
  const lower = String(url || '').toLowerCase();
  if (lower.includes('/video/upload/') || /\.(mp4|webm|mov)(\?|$)/.test(lower)) return 'video';
  if (lower.includes('/raw/upload/') || /\.(cdr|psd|ai|eps|zip|pdf)(\?|$)/.test(lower)) return 'raw';
  return 'image';
};

const extractFileName = (url, explicitName) => {
  if (explicitName) return explicitName;
  try {
    const clean = String(url || '').split('?')[0];
    const last = clean.split('/').pop() || 'cloudinary-asset';
    return decodeURIComponent(last);
  } catch {
    return 'cloudinary-asset';
  }
};

export const CloudinaryMediaPickerModal = ({
  isOpen,
  onClose,
  onSelect,
  initialType = 'image', // 'image' | 'video' | 'raw' | 'all'
  multiple = false,
  title = 'Select Media from Cloudinary Library',
  uploadFolder = 'media_library'
}) => {
  const {
    cloudinaryMedia = [],
    products = [],
    socialMediaServices = [],
    templates = [],
    homepageSettings
  } = useAdmin();

  const [remoteAssets, setRemoteAssets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState(initialType || 'image');
  const [selectedUrls, setSelectedUrls] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const loadLibrary = async () => {
    setLoading(true);
    try {
      const list = await fetchCloudinaryLibrary('all');
      setRemoteAssets(list || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    setSelectedUrls([]);
    setTypeFilter(initialType || 'image');
    loadLibrary();
  }, [isOpen, initialType]);

  // Combine live Cloudinary API results + AdminContext assets + already-used product/template/service media
  const allAssets = useMemo(() => {
    const map = new Map();

    const addItem = (url, meta = {}) => {
      if (!url || typeof url !== 'string') return;
      const trimmed = url.trim();
      if (!trimmed || trimmed.startsWith('data:') || trimmed.startsWith('/hero_banner')) return;
      if (map.has(trimmed)) return;
      const rType = guessResourceType(trimmed, meta.resourceType);
      map.set(trimmed, {
        url: trimmed,
        secureUrl: trimmed,
        publicId: meta.publicId || '',
        resourceType: rType,
        fileName: extractFileName(trimmed, meta.fileName || meta.title),
        bytes: Number(meta.bytes || 0),
        format: meta.format || ''
      });
    };

    remoteAssets.forEach((a) => addItem(a.secureUrl || a.url, a));
    cloudinaryMedia.forEach((m) => addItem(m.url, { fileName: m.title, publicId: m.publicId, format: m.format }));

    // Also surface images/videos/CDRs already saved on products, services, templates & banners
    socialMediaServices.forEach((s) => {
      (Array.isArray(s.images) ? s.images : []).forEach((u) => addItem(u, { fileName: `${s.title || 'Service'} Image`, resourceType: 'image' }));
      if (s.image) addItem(s.image, { fileName: `${s.title || 'Service'} Cover`, resourceType: 'image' });
    });

    templates.forEach((t) => {
      (Array.isArray(t.images) ? t.images : []).forEach((u) => addItem(u, { fileName: `${t.title || 'Template'} Preview`, resourceType: 'image' }));
      if (t.image) addItem(t.image, { fileName: `${t.title || 'Template'} Cover`, resourceType: 'image' });
      if (t.videoUrl) addItem(t.videoUrl, { fileName: `${t.title || 'Template'} Video`, resourceType: 'video' });
      if (t.cdrFileUrl) addItem(t.cdrFileUrl, { fileName: t.cdrFileName || `${t.title || 'Template'}.cdr`, resourceType: 'raw', bytes: t.cdrFileSize });
    });

    products.forEach((p) => {
      (Array.isArray(p.images) ? p.images : []).forEach((u) => addItem(u, { fileName: p.title, resourceType: 'image' }));
      if (p.image) addItem(p.image, { fileName: p.title, resourceType: 'image' });
    });

    if (homepageSettings?.hero?.bannerImage) {
      addItem(homepageSettings.hero.bannerImage, { fileName: 'Hero Banner', resourceType: 'image' });
    }
    (homepageSettings?.hero?.slides || []).forEach((sl, idx) => {
      addItem(sl?.image, { fileName: sl?.title || `Hero Slide ${idx + 1}`, resourceType: 'image' });
      addItem(sl?.mobileImage, { fileName: `${sl?.title || 'Hero'} Mobile`, resourceType: 'image' });
    });

    return Array.from(map.values());
  }, [remoteAssets, cloudinaryMedia, socialMediaServices, templates, products, homepageSettings]);

  const filteredAssets = useMemo(() => {
    return allAssets.filter((item) => {
      if (typeFilter !== 'all' && item.resourceType !== typeFilter) return false;
      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase();
        return (
          item.fileName.toLowerCase().includes(q) ||
          item.url.toLowerCase().includes(q) ||
          item.format.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [allAssets, typeFilter, searchTerm]);

  const handleToggleItem = (asset) => {
    if (!multiple) {
      onSelect(asset);
      onClose();
      return;
    }
    setSelectedUrls((prev) =>
      prev.includes(asset.url) ? prev.filter((u) => u !== asset.url) : [...prev, asset.url]
    );
  };

  const handleConfirmMultiple = () => {
    const chosen = allAssets.filter((a) => selectedUrls.includes(a.url));
    if (chosen.length > 0) {
      onSelect(chosen);
    }
    onClose();
  };

  const handleDirectUploadInPicker = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploading(true);
    setUploadProgress(0);
    const newlyUploaded = [];
    for (let i = 0; i < files.length; i++) {
      try {
        const res = await uploadToCloudinary(files[i], uploadFolder, (pct) => {
          setUploadProgress(Math.round(((i + pct / 100) / files.length) * 100));
        });
        if (res?.secureUrl || res?.url) {
          const url = res.secureUrl || res.url;
          newlyUploaded.push({
            url,
            secureUrl: url,
            publicId: res.publicId || '',
            resourceType: res.cloudinaryResourceType || guessResourceType(url),
            fileName: res.originalFileName || files[i].name,
            bytes: res.fileSize || files[i].size || 0,
            format: res.format || ''
          });
        }
      } catch (err) {
        console.warn('Picker upload note:', err.message);
      }
    }
    setUploading(false);
    setUploadProgress(0);
    e.target.value = '';
    if (newlyUploaded.length > 0) {
      await loadLibrary();
      if (multiple) {
        setSelectedUrls((prev) => Array.from(new Set([...prev, ...newlyUploaded.map((x) => x.url)])));
      } else {
        onSelect(newlyUploaded[0]);
        onClose();
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[70] bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
      <div className="bg-white rounded-3xl w-full max-w-4xl max-h-[88vh] flex flex-col overflow-hidden shadow-2xl border border-slate-200 text-slate-900">
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-white shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100">
              <Cloud className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900 m-0">{title}</h3>
              <p className="text-[11.5px] text-slate-500 font-medium m-0">
                Choose from already-uploaded Cloudinary assets or upload a new file directly.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <label className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition">
              <Upload className="w-3.5 h-3.5" />
              <span>{uploading ? `${uploadProgress}%...` : 'Upload New'}</span>
              <input
                type="file"
                multiple={multiple}
                accept={typeFilter === 'video' ? 'video/*' : typeFilter === 'raw' ? '.cdr,.psd,.ai,.pdf,.eps,.zip' : typeFilter === 'image' ? 'image/*' : '*/*'}
                disabled={uploading}
                onChange={handleDirectUploadInPicker}
                className="hidden"
              />
            </label>

            <button
              type="button"
              onClick={loadLibrary}
              disabled={loading}
              title="Refresh Cloudinary list"
              className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border-none cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border-none cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Search & Type Filter Bar */}
        <div className="px-5 sm:px-6 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search uploaded files by name or URL..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex items-center gap-1.5">
            {[
              { id: 'image', label: 'Images' },
              { id: 'video', label: 'Videos' },
              { id: 'raw', label: 'CDR / Raw' },
              { id: 'all', label: 'All' }
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setTypeFilter(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer transition ${
                  typeFilter === tab.id
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Grid Body */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1">
          {loading && filteredAssets.length === 0 ? (
            <div className="py-16 text-center text-slate-500 text-sm font-semibold">
              Loading media from Cloudinary...
            </div>
          ) : filteredAssets.length === 0 ? (
            <div className="py-14 text-center space-y-2 text-slate-500">
              <ImageIcon className="w-10 h-10 mx-auto text-slate-300" />
              <p className="text-sm font-bold text-slate-700 m-0">No matching Cloudinary files found</p>
              <p className="text-xs text-slate-500 m-0">
                Try switching the filter tab or click &ldquo;Upload New&rdquo; in the top right.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
              {filteredAssets.map((asset) => {
                const isSelected = selectedUrls.includes(asset.url);
                return (
                  <button
                    key={asset.url}
                    type="button"
                    onClick={() => handleToggleItem(asset)}
                    className={`text-left rounded-2xl border-2 overflow-hidden bg-white transition cursor-pointer p-0 flex flex-col justify-between group ${
                      isSelected
                        ? 'border-blue-600 ring-2 ring-blue-500/25 shadow-md'
                        : 'border-slate-200 hover:border-blue-400 hover:shadow-sm'
                    }`}
                  >
                    <div className="aspect-[4/3] w-full bg-slate-900 relative overflow-hidden flex items-center justify-center">
                      {asset.resourceType === 'video' ? (
                        <div className="flex flex-col items-center justify-center text-white gap-1">
                          <Video className="w-7 h-7 text-purple-400" />
                          <span className="text-[10px] font-bold uppercase text-purple-200">Video File</span>
                        </div>
                      ) : asset.resourceType === 'raw' ? (
                        <div className="flex flex-col items-center justify-center text-white gap-1 px-2 text-center">
                          <FileCode className="w-7 h-7 text-emerald-400" />
                          <span className="text-[10px] font-bold uppercase text-emerald-200">
                            {asset.format || 'CDR / RAW'}
                          </span>
                        </div>
                      ) : (
                        <img
                          src={asset.url}
                          alt={asset.fileName}
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      )}

                      {multiple && (
                        <span
                          className={`absolute top-2 right-2 w-6 h-6 rounded-full flex items-center justify-center border shadow-xs ${
                            isSelected
                              ? 'bg-blue-600 border-blue-600 text-white'
                              : 'bg-white/90 border-slate-300 text-transparent'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </div>

                    <div className="p-2.5 w-full">
                      <span className="block text-[11.5px] font-bold text-slate-800 truncate">
                        {asset.fileName}
                      </span>
                      <span className="block text-[10px] text-slate-400 font-semibold uppercase mt-0.5">
                        {asset.resourceType}
                        {asset.bytes > 0 ? ` • ${(asset.bytes / (1024 * 1024)).toFixed(2)} MB` : ''}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer (shown cleanly for multi-select or dismiss) */}
        <div className="px-5 sm:px-6 py-3.5 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-3 shrink-0">
          <span className="text-xs font-bold text-slate-500">
            {multiple
              ? `${selectedUrls.length} file(s) selected`
              : 'Click any file to select immediately'}
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
            >
              Cancel
            </button>
            {multiple && (
              <button
                type="button"
                disabled={selectedUrls.length === 0}
                onClick={handleConfirmMultiple}
                className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-bold border-none cursor-pointer"
              >
                Use Selected ({selectedUrls.length})
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
