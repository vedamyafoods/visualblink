import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Video,
  Plus,
  Trash2,
  Edit2,
  ExternalLink,
  Upload,
  Loader2,
  ArrowUp,
  ArrowDown,
  Check,
  X,
  Sparkles,
  Cloud,
  Settings,
  Image as ImageIcon
} from 'lucide-react';
import { FaInstagram } from 'react-icons/fa6';
import {
  subscribeToInstagramReels,
  addInstagramReel,
  updateInstagramReel,
  deleteInstagramReel,
  reorderInstagramReels,
  subscribeToInstagramReelsSettings,
  saveInstagramReelsSettingsToFirestore,
  DEFAULT_INSTAGRAM_REELS,
  DEFAULT_INSTAGRAM_REELS_SETTINGS
} from '../../../services/firebase';
import { uploadToCloudinary, getOptimizedVideoUrl, isDirectVideoUrl } from '../../../services/cloudinary';
import { CloudinaryMediaPickerModal } from '../cloudinary/CloudinaryMediaPickerModal';

const TAG_SUGGESTIONS = [
  'Print Studio',
  'Packaging',
  'Visiting Cards',
  'Offset Press',
  'Growth Studio',
  'Corporate Gifts',
  'Behind The Scenes'
];

export const InstagramReelsManager = () => {
  const [reels, setReels] = useState(DEFAULT_INSTAGRAM_REELS);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [sectionSettings, setSectionSettings] = useState(DEFAULT_INSTAGRAM_REELS_SETTINGS);
  const [showSettingsPanel, setShowSettingsPanel] = useState(false);

  // Modal / Form State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingReel, setEditingReel] = useState(null);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadingPoster, setUploadingPoster] = useState(false);
  const [posterProgress, setPosterProgress] = useState(0);
  const [mediaPickerMode, setMediaPickerMode] = useState(null); // null | 'video' | 'poster'

  const [formData, setFormData] = useState({
    title: '',
    video: '',
    poster: '',
    url: '',
    tag: 'Print Studio',
    duration: '0:30'
  });

  useEffect(() => {
    const unsubReels = subscribeToInstagramReels(
      (data) => {
        setReels(data || []);
        setLoading(false);
      },
      () => {
        setError('Failed to load reels from database.');
        setLoading(false);
      }
    );
    const unsubSettings = subscribeToInstagramReelsSettings((cfg) => {
      if (cfg) setSectionSettings(cfg);
    });
    return () => {
      if (typeof unsubReels === 'function') unsubReels();
      if (typeof unsubSettings === 'function') unsubSettings();
    };
  }, []);

  const flashSuccess = (msg) => {
    setSuccess(msg);
    setTimeout(() => setSuccess(''), 3500);
  };

  const openAddModal = () => {
    setEditingReel(null);
    setFormData({
      title: '',
      video: '',
      poster: '',
      url: sectionSettings.instagramProfileUrl || 'https://www.instagram.com/',
      tag: 'Print Studio',
      duration: '0:30'
    });
    setError('');
    setIsModalOpen(true);
  };

  const openEditModal = (reel) => {
    setEditingReel(reel);
    setFormData({
      title: reel.title || '',
      video: reel.video || '',
      poster: reel.poster || '',
      url: reel.url || '',
      tag: reel.tag || 'Print Studio',
      duration: reel.duration || '0:30'
    });
    setError('');
    setIsModalOpen(true);
  };

  const handleVideoFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('video/') && !file.type.startsWith('image/')) {
      setError('Please select a valid video file (.mp4, .mov, .webm).');
      return;
    }

    setUploadingVideo(true);
    setUploadProgress(0);
    setError('');
    try {
      const res = await uploadToCloudinary(file, 'instagram_reels', (pct) => {
        setUploadProgress(pct);
      });
      const uploadedUrl = res?.secureUrl || res?.url || '';
      if (!uploadedUrl) {
        throw new Error(res?.error || 'Upload returned empty URL.');
      }
      setFormData((prev) => ({ ...prev, video: uploadedUrl }));
      flashSuccess('Reel video uploaded cleanly to Cloudinary!');
    } catch (err) {
      setError(err?.message || 'Failed to upload video to Cloudinary.');
    } finally {
      setUploadingVideo(false);
      setUploadProgress(0);
      e.target.value = '';
    }
  };

  const handlePosterUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPoster(true);
    setPosterProgress(0);
    try {
      const res = await uploadToCloudinary(file, 'instagram_reels', (pct) => setPosterProgress(pct));
      const url = res?.secureUrl || res?.url || '';
      if (url) {
        setFormData((prev) => ({ ...prev, poster: url }));
      }
    } catch (err) {
      setError(err?.message || 'Cover image upload failed.');
    } finally {
      setUploadingPoster(false);
      setPosterProgress(0);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      setError('Please enter a Title / Caption for the Reel.');
      return;
    }
    if (!formData.video.trim() && !formData.poster.trim()) {
      setError('Please upload a Reel Video (or set a Cover Image URL).');
      return;
    }

    setLoading(true);
    setError('');
    try {
      if (editingReel) {
        if (editingReel.isDefault) {
          await addInstagramReel({
            ...formData,
            order: editingReel.order || Date.now()
          });
        } else {
          await updateInstagramReel(editingReel.id, formData);
        }
        flashSuccess('Reel post updated successfully!');
      } else {
        const maxOrder = reels.length > 0 ? Math.max(...reels.map((r) => r.order || 0)) : 0;
        await addInstagramReel({
          ...formData,
          order: maxOrder + 10
        });
        flashSuccess('New Reel post added to homepage!');
      }
      setIsModalOpen(false);
    } catch (err) {
      setError(err?.message || 'Failed to save reel. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (reel) => {
    if (!window.confirm(`Delete "${reel.title}" reel?`)) return;
    try {
      if (!reel.isDefault) {
        await deleteInstagramReel(reel.id);
      }
      setReels((prev) => prev.filter((r) => r.id !== reel.id));
      flashSuccess('Reel removed.');
    } catch (err) {
      setError(err?.message || 'Failed to delete reel.');
    }
  };

  const handleMove = async (index, direction) => {
    if (direction === -1 && index === 0) return;
    if (direction === 1 && index === reels.length - 1) return;

    const newReels = [...reels];
    const temp = newReels[index];
    newReels[index] = newReels[index + direction];
    newReels[index + direction] = temp;
    setReels(newReels);

    try {
      await reorderInstagramReels(newReels);
    } catch (err) {
      setError(err?.message || 'Failed to update reel display order.');
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    await saveInstagramReelsSettingsToFirestore(sectionSettings);
    flashSuccess('Updated Instagram Reels section header & handle.');
    setShowSettingsPanel(false);
  };

  return (
    <div className="space-y-6 pb-12 font-sans text-slate-900">
      {/* Top Banner Header */}
      <div className="bg-gradient-to-r from-[#07152F] via-[#311b92] to-[#db2777] p-6 rounded-3xl text-white shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-white/15 border border-white/25 text-white text-[10px] font-bold uppercase tracking-widest mb-1.5">
            <FaInstagram className="w-3 h-3 text-pink-300" /> Homepage Reels Carousel
          </span>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight flex items-center gap-2.5 text-white m-0">
            <Video className="w-6 h-6 text-pink-200" />
            Moments That Inspire Us — Reels Manager
          </h2>
          <p className="text-[13.5px] text-purple-100 max-w-2xl mt-1 font-medium m-0">
            Upload vertical Reels (.MP4/.MOV) directly to Cloudinary with live progress tracking and link them to your Instagram handle on the Homepage.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowSettingsPanel(!showSettingsPanel)}
            className="px-4 py-2.5 rounded-2xl bg-white/15 hover:bg-white/25 text-white font-bold text-[13px] flex items-center gap-2 border border-white/25 transition cursor-pointer"
          >
            <Settings className="w-4 h-4" /> Section &amp; Handle Settings
          </button>

          <button
            type="button"
            onClick={openAddModal}
            className="px-5 py-2.5 rounded-2xl bg-white hover:bg-pink-50 text-[#07152F] font-bold text-[13.5px] flex items-center gap-2 shadow-lg transition cursor-pointer border-none"
          >
            <Plus className="w-4 h-4" /> Add Video / Reel
          </button>
        </div>
      </div>

      {/* Notifications */}
      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center justify-between">
          <span>{error}</span>
          <button type="button" onClick={() => setError('')} className="bg-transparent border-none text-rose-600 cursor-pointer">
            <X size={16} />
          </button>
        </div>
      )}
      {success && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold flex items-center gap-2">
          <Check size={16} />
          <span>{success}</span>
        </div>
      )}

      {/* Optional Section & Instagram Handle Settings Drawer */}
      {showSettingsPanel && (
        <form onSubmit={handleSaveSettings} className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="font-bold text-base text-slate-900 m-0">Homepage Section Heading &amp; Instagram Handle</h3>
            <button type="button" onClick={() => setShowSettingsPanel(false)} className="text-slate-400 hover:text-slate-700 bg-transparent border-none cursor-pointer">
              <X size={18} />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Eyebrow Label</label>
              <input
                type="text"
                value={sectionSettings.eyebrow || ''}
                onChange={(e) => setSectionSettings({ ...sectionSettings, eyebrow: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-bold"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Heading Prefix</label>
              <input
                type="text"
                value={sectionSettings.headingPrefix || ''}
                onChange={(e) => setSectionSettings({ ...sectionSettings, headingPrefix: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-bold"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Gradient Highlight Word</label>
              <input
                type="text"
                value={sectionSettings.headingHighlight || ''}
                onChange={(e) => setSectionSettings({ ...sectionSettings, headingHighlight: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-bold text-[#025afc]"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Subtitle</label>
              <input
                type="text"
                value={sectionSettings.subtitle || ''}
                onChange={(e) => setSectionSettings({ ...sectionSettings, subtitle: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-medium"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Instagram Handle</label>
              <input
                type="text"
                value={sectionSettings.instagramHandle || ''}
                onChange={(e) => setSectionSettings({ ...sectionSettings, instagramHandle: e.target.value })}
                placeholder="@visualblink"
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-bold"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Instagram Profile URL</label>
              <input
                type="url"
                value={sectionSettings.instagramProfileUrl || ''}
                onChange={(e) => setSectionSettings({ ...sectionSettings, instagramProfileUrl: e.target.value })}
                placeholder="https://www.instagram.com/visualblink"
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-medium"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Bottom Button Label</label>
              <input
                type="text"
                value={sectionSettings.ctaLabel || ''}
                onChange={(e) => setSectionSettings({ ...sectionSettings, ctaLabel: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-bold"
              />
            </div>
          </div>
          <div className="flex justify-end">
            <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#025afc] text-white text-xs font-bold border-none cursor-pointer">
              Save Section Settings
            </button>
          </div>
        </form>
      )}

      {/* Reel Cards Grid (9:16 Vertical Cards Matching Velouraz Pattern) */}
      {loading && reels.length === 0 ? (
        <div className="py-16 flex flex-col items-center justify-center gap-3 bg-white rounded-3xl border border-slate-200">
          <Loader2 className="animate-spin text-purple-600" size={32} />
          <p className="text-sm text-slate-500 font-semibold">Loading video reels...</p>
        </div>
      ) : reels.length === 0 ? (
        <div className="p-12 text-center rounded-3xl border-2 border-dashed border-slate-200 bg-white space-y-3">
          <Video className="mx-auto text-slate-300" size={42} />
          <h3 className="text-lg font-bold text-slate-900">No Video Reels Added Yet</h3>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            Upload your custom print showcase &amp; behind-the-scenes Instagram reels to feature them in &ldquo;Moments That Inspire Us&rdquo;.
          </p>
          <button
            type="button"
            onClick={openAddModal}
            className="px-5 py-2.5 bg-purple-600 text-white font-bold rounded-xl text-sm border-none cursor-pointer"
          >
            + Add First Reel
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5">
          {reels.map((reel, index) => {
            const hasVideo = isDirectVideoUrl(reel.video);
            return (
              <div
                key={reel.id || index}
                className="group relative rounded-2xl border border-slate-200/90 bg-white overflow-hidden flex flex-col justify-between shadow-xs hover:shadow-xl transition-all duration-300"
              >
                {/* Top Action Controls overlay */}
                <div className="absolute top-3 left-3 right-3 z-20 flex items-center justify-between gap-1">
                  <div className="flex items-center gap-1 bg-slate-950/65 backdrop-blur-md px-2.5 py-1 rounded-full text-white text-[10.5px] font-bold tracking-wider">
                    <FaInstagram size={11} className="text-pink-400" />
                    <span>REEL</span>
                  </div>
                  <div className="flex items-center gap-1 bg-slate-950/65 backdrop-blur-md p-1 rounded-xl">
                    <button
                      type="button"
                      onClick={() => handleMove(index, -1)}
                      disabled={index === 0}
                      className="p-1 text-white/80 hover:text-white disabled:opacity-30 bg-transparent border-none cursor-pointer"
                      title="Move Left"
                    >
                      <ArrowUp size={12} className="-rotate-90" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMove(index, 1)}
                      disabled={index === reels.length - 1}
                      className="p-1 text-white/80 hover:text-white disabled:opacity-30 bg-transparent border-none cursor-pointer"
                      title="Move Right"
                    >
                      <ArrowDown size={12} className="-rotate-90" />
                    </button>
                  </div>
                </div>

                {/* Video / Poster 9:16 Stage */}
                <div className="relative aspect-[9/16] bg-slate-900 overflow-hidden">
                  {hasVideo ? (
                    <video
                      src={getOptimizedVideoUrl(reel.video, { width: 360 })}
                      poster={reel.poster || undefined}
                      autoPlay
                      loop
                      muted
                      playsInline
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <img
                      src={reel.poster || 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&q=80&w=640'}
                      alt={reel.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-black/30" />

                  <div className="absolute bottom-3 inset-x-3 text-white space-y-1 z-10">
                    <div className="flex items-center justify-between text-[11px] font-bold text-cyan-300">
                      <span>✦ {reel.tag || 'Print Studio'}</span>
                      <span>{reel.duration || '0:30'}</span>
                    </div>
                    <p className="text-xs font-bold line-clamp-2 leading-snug m-0">{reel.title}</p>
                  </div>
                </div>

                {/* Card Footer Actions */}
                <div className="p-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
                  <a
                    href={reel.url || '#'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-[#025afc] font-bold hover:underline truncate no-underline"
                    title={reel.url}
                  >
                    <ExternalLink size={12} />
                    <span>Instagram Link</span>
                  </a>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEditModal(reel)}
                      className="p-1.5 rounded-lg hover:bg-purple-50 text-slate-600 hover:text-purple-700 bg-transparent border-none cursor-pointer"
                      title="Edit Reel"
                    >
                      <Edit2 size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(reel)}
                      className="p-1.5 rounded-lg hover:bg-rose-50 text-rose-500 bg-transparent border-none cursor-pointer"
                      title="Delete Reel"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Reel Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-lg rounded-3xl p-6 shadow-2xl border border-slate-200 bg-white text-slate-900 relative my-8"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between mb-5 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <Sparkles className="text-purple-600" size={20} />
                  <h3 className="text-lg font-bold m-0">
                    {editingReel ? 'Edit Reel Video & Link' : 'Add New Instagram Reel'}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 bg-slate-100 border-none cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-[10.5px] font-bold uppercase tracking-wider mb-1 text-slate-600">
                    Title / Caption *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Gold Foil & Spot UV Visiting Cards"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-sm font-bold outline-none focus:border-purple-500"
                  />
                </div>

                {/* Video Upload or Cloudinary URL */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="block text-[10.5px] font-bold uppercase tracking-wider text-slate-600">
                      Video File (.MP4 / .MOV / Cloudinary URL)
                    </label>
                    <button
                      type="button"
                      onClick={() => setMediaPickerMode('video')}
                      className="text-[11px] font-bold text-[#025afc] bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-200 flex items-center gap-1 cursor-pointer"
                    >
                      <Cloud size={12} /> Cloudinary Library
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="url"
                      placeholder="https://res.cloudinary.com/.../reel.mp4"
                      value={formData.video}
                      onChange={(e) => setFormData({ ...formData, video: e.target.value })}
                      className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-xs font-medium outline-none focus:border-purple-500"
                    />
                    <label className="flex items-center gap-1.5 px-4 py-2.5 bg-[#07152F] hover:bg-purple-700 text-white font-bold rounded-xl text-xs cursor-pointer transition-colors shrink-0">
                      {uploadingVideo ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
                      <span>{uploadingVideo ? 'Uploading...' : 'Upload Video'}</span>
                      <input
                        type="file"
                        accept="video/*"
                        onChange={handleVideoFileUpload}
                        disabled={uploadingVideo}
                        className="hidden"
                      />
                    </label>
                  </div>

                  {uploadingVideo && (
                    <div className="p-3 rounded-xl bg-purple-50 border border-purple-200 space-y-1.5">
                      <div className="flex justify-between items-center text-xs font-bold text-purple-800">
                        <span className="flex items-center gap-1.5">
                          <Loader2 size={13} className="animate-spin" /> Uploading Video to Cloudinary...
                        </span>
                        <span className="font-mono text-sm">{uploadProgress}%</span>
                      </div>
                      <div className="w-full bg-purple-200 h-2 rounded-full overflow-hidden">
                        <div
                          className="bg-gradient-to-r from-[#025afc] to-[#db2777] h-full transition-all duration-300 rounded-full"
                          style={{ width: `${uploadProgress}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Live Video Preview */}
                {formData.video && (
                  <div className="relative aspect-[16/9] bg-black rounded-xl overflow-hidden max-h-40 border border-slate-200">
                    <video src={formData.video} controls className="w-full h-full object-contain" />
                  </div>
                )}

                {/* Optional Poster Cover Image */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="block text-[10.5px] font-bold uppercase tracking-wider text-slate-600">
                      Cover / Poster Image (Optional — Auto-generated from video if blank)
                    </label>
                    <button
                      type="button"
                      onClick={() => setMediaPickerMode('poster')}
                      className="text-[10.5px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded border border-purple-200 cursor-pointer"
                    >
                      Pick Cover
                    </button>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="url"
                      placeholder="https://... (optional poster image)"
                      value={formData.poster}
                      onChange={(e) => setFormData({ ...formData, poster: e.target.value })}
                      className="flex-1 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium outline-none"
                    />
                    <label className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer flex items-center gap-1 shrink-0">
                      <ImageIcon size={13} />
                      <span>{uploadingPoster ? `${posterProgress}%` : 'Upload'}</span>
                      <input type="file" accept="image/*" onChange={handlePosterUpload} disabled={uploadingPoster} className="hidden" />
                    </label>
                  </div>
                </div>

                {/* Instagram Reel Destination URL */}
                <div>
                  <label className="block text-[10.5px] font-bold uppercase tracking-wider mb-1 text-slate-600">
                    Instagram Reel URL *
                  </label>
                  <input
                    type="url"
                    required
                    placeholder="https://www.instagram.com/reel/..."
                    value={formData.url}
                    onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-xs font-medium outline-none focus:border-purple-500"
                  />
                </div>

                {/* Tag & Duration Row */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10.5px] font-bold uppercase tracking-wider mb-1 text-slate-600">
                      Tag Pill
                    </label>
                    <input
                      type="text"
                      value={formData.tag}
                      onChange={(e) => setFormData({ ...formData, tag: e.target.value })}
                      placeholder="e.g. Print Studio"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10.5px] font-bold uppercase tracking-wider mb-1 text-slate-600">
                      Duration Label
                    </label>
                    <input
                      type="text"
                      value={formData.duration}
                      onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                      placeholder="0:30"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold outline-none"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {TAG_SUGGESTIONS.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setFormData({ ...formData, tag: t })}
                      className={`px-2 py-0.5 rounded-md text-[10px] font-bold border cursor-pointer ${
                        formData.tag === t ? 'bg-purple-600 text-white border-purple-600' : 'bg-slate-50 text-slate-600 border-slate-200'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold border-none cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading || uploadingVideo || uploadingPoster}
                    className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-[#025afc] to-[#6a32f0] text-white font-bold rounded-xl text-xs border-none cursor-pointer shadow-md disabled:opacity-50"
                  >
                    {loading && <Loader2 size={14} className="animate-spin" />}
                    <span>{editingReel ? 'Save Changes' : 'Publish Reel'}</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Cloudinary Library Picker */}
      {mediaPickerMode && (
        <CloudinaryMediaPickerModal
          isOpen={true}
          initialType={mediaPickerMode === 'video' ? 'video' : 'image'}
          uploadFolder="instagram_reels"
          title={mediaPickerMode === 'video' ? 'Select Reel Video from Cloudinary' : 'Select Cover Image from Cloudinary'}
          onClose={() => setMediaPickerMode(null)}
          onSelect={(url) => {
            if (mediaPickerMode === 'video') {
              setFormData((prev) => ({ ...prev, video: url }));
            } else {
              setFormData((prev) => ({ ...prev, poster: url }));
            }
            setMediaPickerMode(null);
          }}
        />
      )}
    </div>
  );
};
