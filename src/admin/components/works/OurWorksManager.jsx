import React, { useState, useEffect } from 'react';
import {
  Images,
  Upload,
  Cloud,
  Plus,
  Trash2,
  Edit3,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  CheckCircle2,
  X,
  Link2,
  Sparkles,
  Loader2
} from 'lucide-react';
import {
  subscribeToOurWorks,
  addOurWorkItem,
  updateOurWorkItem,
  deleteOurWorkItem,
  reorderOurWorks
} from '../../../services/firebase';
import { uploadToCloudinary } from '../../../services/cloudinary';
import { CloudinaryMediaPickerModal } from '../cloudinary/CloudinaryMediaPickerModal';

const formatFileTitle = (filename = '') => {
  const base = String(filename)
    .replace(/\.[^/.]+$/, '')
    .replace(/[-_]+/g, ' ')
    .trim();
  if (!base) return 'Showcase Work';
  return base.replace(/\b\w/g, (c) => c.toUpperCase());
};

export const OurWorksManager = () => {
  const [works, setWorks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStatusText, setUploadStatusText] = useState('');
  const [defaultCategory, setDefaultCategory] = useState('Featured Print');
  const [defaultTitle, setDefaultTitle] = useState('');
  const [pasteUrl, setPasteUrl] = useState('');
  const [pickerOpen, setPickerOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [toast, setToast] = useState('');

  useEffect(() => {
    const unsub = subscribeToOurWorks((list) => {
      setWorks(Array.isArray(list) ? list : []);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  const getNextOrder = () => {
    const maxOrder = works.reduce((m, w) => Math.max(m, Number(w.order) || 0), 0);
    return maxOrder + 10;
  };

  // Multi-photo upload directly to Cloudinary + Firestore
  const handleMultiPhotoUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setUploading(true);
    setUploadProgress(0);
    let addedCount = 0;
    let baseOrder = getNextOrder();

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      setUploadStatusText(`Uploading ${i + 1} of ${files.length}: ${file.name}`);
      try {
        const res = await uploadToCloudinary(file, 'our_works', (pct) => {
          const overall = Math.round(((i + pct / 100) / files.length) * 100);
          setUploadProgress(overall);
        });
        const imageUrl = res?.secureUrl || res?.url;
        if (imageUrl) {
          await addOurWorkItem({
            image: imageUrl,
            title: defaultTitle.trim() || formatFileTitle(file.name),
            category: defaultCategory.trim() || 'Featured Print',
            order: baseOrder,
            active: true
          });
          baseOrder += 10;
          addedCount += 1;
        }
      } catch (err) {
        alert(`Failed to upload ${file.name}: ${err.message}`);
      }
    }

    setUploading(false);
    setUploadProgress(0);
    setUploadStatusText('');
    e.target.value = '';
    if (addedCount > 0) {
      setDefaultTitle('');
      showToast(`${addedCount} work photo(s) published to Our Works gallery!`);
    }
  };

  const handleCloudinarySelect = async (selectedAssets) => {
    const list = Array.isArray(selectedAssets) ? selectedAssets : [selectedAssets];
    if (list.length === 0) return;
    let baseOrder = getNextOrder();
    let count = 0;
    for (const asset of list) {
      const url = asset?.url || asset?.secureUrl || (typeof asset === 'string' ? asset : '');
      if (!url) continue;
      await addOurWorkItem({
        image: url,
        title: defaultTitle.trim() || formatFileTitle(asset?.fileName || 'Portfolio Work'),
        category: defaultCategory.trim() || 'Featured Print',
        order: baseOrder,
        active: true
      });
      baseOrder += 10;
      count += 1;
    }
    if (count > 0) {
      setDefaultTitle('');
      showToast(`${count} photo(s) added from Cloudinary!`);
    }
  };

  const handlePasteUrlAdd = async (e) => {
    e.preventDefault();
    const url = pasteUrl.trim();
    if (!url) return;
    await addOurWorkItem({
      image: url,
      title: defaultTitle.trim() || 'Showcase Print Work',
      category: defaultCategory.trim() || 'Featured Print',
      order: getNextOrder(),
      active: true
    });
    setPasteUrl('');
    setDefaultTitle('');
    showToast('Photo URL added to Our Works!');
  };

  const ensurePersistedBeforeMutation = async (targetItem, overridePatch = null) => {
    // If gallery is still displaying starter sample items, copy active starters into Firestore first
    if (targetItem?.isDefault) {
      const cloned = [];
      for (let i = 0; i < works.length; i++) {
        const w = works[i];
        const isTarget = w.id === targetItem.id;
        if (overridePatch === '__DELETE__' && isTarget) continue;
        const payload = isTarget && overridePatch && overridePatch !== '__DELETE__'
          ? { ...w, ...overridePatch, order: (i + 1) * 10 }
          : { ...w, order: (i + 1) * 10 };
        const id = await addOurWorkItem(payload);
        cloned.push({ ...payload, id });
      }
      return cloned;
    }
    return null;
  };

  const handleToggleActive = async (item) => {
    if (item.isDefault) {
      await ensurePersistedBeforeMutation(item, { active: item.active === false });
      showToast('Starter gallery saved and updated.');
      return;
    }
    await updateOurWorkItem(item.id, { active: item.active === false });
    showToast(item.active === false ? 'Photo set visible on website' : 'Photo hidden from website');
  };

  const handleDelete = async (item) => {
    if (!window.confirm('Remove this photo from Our Works gallery?')) return;
    if (item.isDefault) {
      await ensurePersistedBeforeMutation(item, '__DELETE__');
      showToast('Photo removed from gallery.');
      return;
    }
    await deleteOurWorkItem(item.id);
    showToast('Photo removed from Our Works!');
  };

  const handleMove = async (index, direction) => {
    const swapIdx = index + direction;
    if (swapIdx < 0 || swapIdx >= works.length) return;
    const reordered = [...works];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(swapIdx, 0, moved);
    setWorks(reordered);

    if (reordered.some((w) => w.isDefault)) {
      for (let i = 0; i < reordered.length; i++) {
        await addOurWorkItem({ ...reordered[i], order: (i + 1) * 10 });
      }
    } else {
      await reorderOurWorks(reordered);
    }
    showToast('Display order updated!');
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingItem) return;
    setSavingEdit(true);
    try {
      const patch = {
        title: (editingItem.title || '').trim() || 'Showcase Work',
        category: (editingItem.category || '').trim() || 'Featured Print',
        image: (editingItem.image || '').trim(),
        active: editingItem.active !== false
      };
      if (editingItem.isDefault) {
        await ensurePersistedBeforeMutation(editingItem, patch);
      } else {
        await updateOurWorkItem(editingItem.id, patch);
      }
      setEditingItem(null);
      showToast('Work details updated!');
    } finally {
      setSavingEdit(false);
    }
  };

  const usingDefaultsOnly = works.length > 0 && works.every((w) => w.isDefault);

  return (
    <div className="space-y-6 pb-10">
      {/* Header Banner */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#025afc] to-[#6a32f0] text-white flex items-center justify-center shadow-md shrink-0">
            <Images className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 m-0">
              Our Works — Interactive Photo Gallery
            </h2>
            <p className="text-xs sm:text-[13px] text-slate-500 mt-1 m-0 max-w-2xl">
              Upload showcase photos from your actual print jobs & designs. They automatically stream on the Home Page and glide like interactive train coaches on <code className="text-blue-600 font-bold">/our-works</code>.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setPickerOpen(true)}
            disabled={uploading}
            className="px-4 py-2.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 font-bold text-xs flex items-center gap-2 cursor-pointer transition"
          >
            <Cloud className="w-4 h-4" /> Select from Cloudinary
          </button>

          <label className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#025afc] to-[#6a32f0] hover:opacity-95 text-white font-bold text-xs flex items-center gap-2 cursor-pointer shadow-sm transition">
            {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
            <span>{uploading ? `Uploading ${uploadProgress}%` : 'Upload Photos (Multi)'}</span>
            <input
              type="file"
              accept="image/*"
              multiple
              disabled={uploading}
              onChange={handleMultiPhotoUpload}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {toast && (
        <div className="px-4 py-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2 shadow-xs">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* Upload Progress */}
      {uploading && (
        <div className="bg-white rounded-2xl border border-blue-200 p-4 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-blue-700">
            <span>{uploadStatusText || 'Uploading photos to Cloudinary...'}</span>
            <span>{uploadProgress}%</span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#05defd] via-[#025afc] to-[#6a32f0] transition-all duration-200"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
        </div>
      )}

      {/* Quick Upload Settings & Direct URL Bar */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-5 shadow-xs space-y-4">
        <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-600">
          <Sparkles className="w-4 h-4 text-blue-600" />
          <span>Quick Upload Tag &amp; URL Paste (Optional)</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-3">
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              Default Category Tag
            </label>
            <input
              type="text"
              value={defaultCategory}
              onChange={(e) => setDefaultCategory(e.target.value)}
              placeholder="e.g. Visiting Cards, Packaging"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-900 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="md:col-span-3">
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              Optional Title (or auto from filename)
            </label>
            <input
              type="text"
              value={defaultTitle}
              onChange={(e) => setDefaultTitle(e.target.value)}
              placeholder="Leave blank for filename title"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-900 focus:outline-none focus:border-blue-500"
            />
          </div>

          <form onSubmit={handlePasteUrlAdd} className="md:col-span-6 flex items-end gap-2">
            <div className="flex-1">
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                Or Paste Direct Image URL
              </label>
              <div className="relative">
                <Link2 className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="url"
                  value={pasteUrl}
                  onChange={(e) => setPasteUrl(e.target.value)}
                  placeholder="https://res.cloudinary.com/..."
                  className="w-full pl-8 pr-3 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={!pasteUrl.trim()}
              className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white text-xs font-bold border-none cursor-pointer flex items-center gap-1.5 shrink-0"
            >
              <Plus className="w-4 h-4" /> Add URL
            </button>
          </form>
        </div>

        {usingDefaultsOnly && (
          <div className="px-3.5 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-[11.5px] font-semibold">
            Showing starter sample works until you upload your own photos. Uploading your first photo replaces starter samples with your real gallery automatically.
          </div>
        )}
      </div>

      {/* Uploaded Photos Grid */}
      {loading ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center text-sm font-bold text-slate-400">
          Loading gallery works...
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {works.map((item, idx) => (
            <div
              key={item.id || idx}
              className={`bg-white rounded-2xl border overflow-hidden shadow-xs flex flex-col transition-all ${
                item.active === false ? 'border-slate-200 opacity-65' : 'border-slate-200/90 hover:shadow-md'
              }`}
            >
              <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden group">
                <img
                  src={item.image}
                  alt={item.title || 'Our Work'}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-slate-950/75 text-white text-[10px] font-extrabold backdrop-blur-xs">
                  Coach #{String(idx + 1).padStart(2, '0')}
                </div>
                {item.category && (
                  <div className="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-full bg-white/95 text-slate-900 text-[10px] font-extrabold shadow-xs">
                    {item.category}
                  </div>
                )}
              </div>

              <div className="p-3.5 flex flex-col flex-1 justify-between gap-3">
                <div>
                  <h4 className="text-sm font-extrabold text-slate-900 line-clamp-1 m-0">
                    {item.title || 'Showcase Work'}
                  </h4>
                  <p className="text-[11px] font-semibold text-slate-400 m-0 mt-0.5">
                    {item.active === false ? 'Hidden from site' : 'Live on Homepage & /our-works'}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2.5 border-t border-slate-100 gap-1">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleMove(idx, -1)}
                      disabled={idx === 0}
                      title="Move earlier"
                      className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 disabled:opacity-35 text-slate-700 border-none cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMove(idx, 1)}
                      disabled={idx === works.length - 1}
                      title="Move later"
                      className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 disabled:opacity-35 text-slate-700 border-none cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleActive(item)}
                      title={item.active === false ? 'Show on website' : 'Hide from website'}
                      className={`p-1.5 rounded-lg border-none cursor-pointer ${
                        item.active === false
                          ? 'bg-amber-50 text-amber-700 hover:bg-amber-100'
                          : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                      }`}
                    >
                      {item.active === false ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setEditingItem({ ...item })}
                      title="Edit title or category"
                      className="p-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 border-none cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item)}
                      title="Delete photo"
                      className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 border-none cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit Modal */}
      {editingItem && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveEdit}
            className="bg-white rounded-3xl w-full max-w-md p-6 shadow-2xl border border-slate-200 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900 m-0">Edit Work Photo Details</h3>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="p-1.5 rounded-lg bg-slate-100 text-slate-600 border-none cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-600 mb-1">
                Photo Title / Caption
              </label>
              <input
                type="text"
                value={editingItem.title || ''}
                onChange={(e) => setEditingItem({ ...editingItem, title: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-900 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-600 mb-1">
                Category Badge
              </label>
              <input
                type="text"
                value={editingItem.category || ''}
                onChange={(e) => setEditingItem({ ...editingItem, category: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-900 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-600 mb-1">
                Image URL
              </label>
              <input
                type="url"
                required
                value={editingItem.image || ''}
                onChange={(e) => setEditingItem({ ...editingItem, image: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold border-none cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingEdit}
                className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold border-none cursor-pointer"
              >
                {savingEdit ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}

      <CloudinaryMediaPickerModal
        isOpen={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={handleCloudinarySelect}
        initialType="image"
        multiple={true}
        title="Pick Work Photos from Cloudinary"
        uploadFolder="our_works"
      />
    </div>
  );
};
