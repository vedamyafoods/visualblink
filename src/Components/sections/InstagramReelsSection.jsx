import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ExternalLink, Play } from 'lucide-react';
import { FaInstagram } from 'react-icons/fa6';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, FreeMode } from 'swiper/modules';
import {
  subscribeToInstagramReels,
  subscribeToInstagramReelsSettings,
  DEFAULT_INSTAGRAM_REELS,
  DEFAULT_INSTAGRAM_REELS_SETTINGS
} from '../../services/firebase';
import {
  getOptimizedVideoUrl,
  getVideoPosterUrl,
  getOptimizedImageUrl,
  isDirectVideoUrl
} from '../../services/cloudinary';
import { useViewportVideo } from '../../hooks/useViewportVideoController';

import 'swiper/css';
import 'swiper/css/free-mode';

const REEL_FALLBACK_POSTER =
  'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&q=80&w=640';

const ReelItem = ({ post, index, instagramHandle }) => {
  const isPlayableVideo = isDirectVideoUrl(post.video);
  const posterUrl =
    post.poster ||
    getVideoPosterUrl(post.video, {
      width: 480,
      fallback: post.thumbnail || post.image || REEL_FALLBACK_POSTER
    }) ||
    REEL_FALLBACK_POSTER;
  const videoSrc = isPlayableVideo
    ? getOptimizedVideoUrl(post.video, { width: 480, quality: 'auto:good' })
    : '';

  const cardRef = useRef(null);
  const videoRef = useRef(null);
  const [imgSrc, setImgSrc] = useState(getOptimizedImageUrl(posterUrl, { width: 480 }));

  useEffect(() => {
    setImgSrc(getOptimizedImageUrl(posterUrl, { width: 480 }));
  }, [posterUrl]);

  const { isInView, isActive } = useViewportVideo({
    containerRef: cardRef,
    videoRef,
    enabled: isPlayableVideo,
    src: videoSrc
  });

  return (
    <motion.a
      ref={cardRef}
      href={post.url || 'https://www.instagram.com/'}
      target="_blank"
      rel="noopener noreferrer"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      whileHover={{ y: -5 }}
      viewport={{ once: true }}
      transition={{ delay: Math.min(index * 0.08, 0.3), duration: 0.35 }}
      className="group relative block aspect-[9/16] overflow-hidden cursor-pointer rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-2xl transition-all duration-500 bg-[#07152F] no-underline"
    >
      <img
        src={imgSrc}
        alt={post.title || 'Visual Blink Reel'}
        width={480}
        height={853}
        loading="lazy"
        decoding="async"
        onError={() => setImgSrc(REEL_FALLBACK_POSTER)}
        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
      />

      {isPlayableVideo && isInView && (
        <video
          ref={videoRef}
          src={isActive ? videoSrc : undefined}
          poster={posterUrl}
          preload={isActive ? 'auto' : 'none'}
          autoPlay
          loop
          muted
          playsInline
          className={`absolute inset-0 w-full h-full object-cover transition-all duration-500 group-hover:scale-105 ${
            isActive ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        />
      )}

      {/* Dark Gradient Overlay for Crisp Readability */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#07152F]/95 via-black/15 to-[#07152F]/45 group-hover:from-[#07152F] transition-all duration-500" />

      {/* Top Bar Info */}
      <div className="absolute top-3.5 inset-x-3.5 flex items-center justify-between z-10 gap-2">
        <div className="flex items-center gap-1.5 bg-slate-950/55 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/20 min-w-0">
          <FaInstagram size={12} className="text-pink-400 shrink-0" />
          <span className="text-[11px] font-bold text-white tracking-wider truncate">
            {instagramHandle || '@visualblink'}
          </span>
        </div>
        <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-white bg-gradient-to-r from-[#025afc] to-[#6a32f0] px-2.5 py-1 rounded-full shadow-xs shrink-0 uppercase tracking-wider">
          <Play size={9} className="fill-current" /> REEL
        </span>
      </div>

      {/* Bottom Information */}
      <div className="absolute bottom-4 inset-x-4 z-10 space-y-1.5 text-left">
        <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#05defd] block">
          ✦ {post.tag || 'Print Studio'}
        </span>
        <p className="text-[13.5px] sm:text-sm font-bold text-white line-clamp-2 leading-snug m-0">
          {post.title}
        </p>
        <div className="flex items-center justify-between gap-2 pt-0.5 text-[11.5px] text-white/80 group-hover:text-white transition-colors font-semibold">
          <span className="inline-flex items-center gap-1.5">
            <span>Watch Reel on Instagram</span>
            <ExternalLink size={11} />
          </span>
          {post.duration && (
            <span className="text-[10.5px] font-mono text-white/75 bg-white/10 px-2 py-0.5 rounded-md">
              {post.duration}
            </span>
          )}
        </div>
      </div>
    </motion.a>
  );
};

export function InstagramReelsSection() {
  const [reelPosts, setReelPosts] = useState(DEFAULT_INSTAGRAM_REELS);
  const [settings, setSettings] = useState(DEFAULT_INSTAGRAM_REELS_SETTINGS);

  useEffect(() => {
    const unsubReels = subscribeToInstagramReels((data) => {
      if (data && data.length > 0) {
        setReelPosts(data);
      }
    });
    const unsubSettings = subscribeToInstagramReelsSettings((cfg) => {
      if (cfg) setSettings(cfg);
    });
    return () => {
      if (typeof unsubReels === 'function') unsubReels();
      if (typeof unsubSettings === 'function') unsubSettings();
    };
  }, []);

  return (
    <section className="py-12 sm:py-14 lg:py-16 bg-white overflow-hidden relative font-sans border-b border-[#E2E8F0]">
      <div className="max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-6">
        {/* Centered Header Matching Shop by Category */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col items-center text-center mb-8 sm:mb-9"
        >
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-[#025afc] text-[14px] font-bold tracking-widest uppercase">
              {settings.eyebrow || 'VISUAL BLINK ON INSTAGRAM'}
            </span>
            <span className="h-[2px] w-8 bg-gradient-to-r from-[#05defd] to-[#6a32f0] rounded-full" />
          </div>

          <h2 className="text-3xl sm:text-4xl font-bold text-[#0F172A] tracking-tight m-0">
            {settings.headingPrefix || 'Moments That'}{' '}
            <span className="text-gradient">{settings.headingHighlight || 'Inspire Us'}</span>
          </h2>

          <p className="text-slate-500 text-sm sm:text-[15px] mt-2 max-w-xl m-0">
            {settings.subtitle || 'Watch our official reels & discover custom printing, packaging & brand creatives in motion.'}
          </p>
        </motion.div>

        {/* Reels Slider (Velouraz Responsive Carousel Pattern) */}
        <div className="mb-9 sm:mb-10">
          <Swiper
            modules={[Autoplay, FreeMode]}
            spaceBetween={18}
            slidesPerView={1.3}
            freeMode={true}
            autoplay={{ delay: 3500, disableOnInteraction: false, pauseOnMouseEnter: true }}
            breakpoints={{
              480: { slidesPerView: 1.8 },
              640: { slidesPerView: 2.3 },
              1024: { slidesPerView: 4 },
              1280: { slidesPerView: 5 }
            }}
            className="!overflow-visible"
          >
            {reelPosts.map((post, index) => (
              <SwiperSlide key={post.id || index}>
                <ReelItem
                  post={post}
                  index={index}
                  instagramHandle={settings.instagramHandle}
                />
              </SwiperSlide>
            ))}
          </Swiper>
        </div>

        {/* Footer CTA Button Matching Velouraz Reference */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="flex justify-center"
        >
          <a
            href={settings.instagramProfileUrl || 'https://www.instagram.com/visualblink'}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3.5 group no-underline px-5 py-2.5 rounded-full bg-[#FAFBFD] hover:bg-white border border-slate-200 hover:border-pink-300 shadow-xs hover:shadow-md transition-all"
          >
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#f9ce34] via-[#ee2a7b] to-[#6228d7] flex items-center justify-center text-white shadow-md transition-transform group-hover:scale-110 shrink-0">
              <FaInstagram size={18} />
            </div>
            <div className="flex items-center gap-3 pr-1">
              <span className="text-xs sm:text-[13px] font-extrabold text-[#07152F] tracking-[0.16em] uppercase">
                {settings.ctaLabel || 'FOLLOW OUR REELS'}
              </span>
              <span className="text-xs sm:text-[13px] text-slate-500 font-semibold border-l border-slate-300 pl-3">
                {settings.instagramHandle || '@visualblink'}
              </span>
              <ArrowRight size={15} className="text-[#025afc] transition-transform group-hover:translate-x-1" />
            </div>
          </a>
        </motion.div>
      </div>
    </section>
  );
}
