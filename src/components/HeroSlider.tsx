import React, { useState, useEffect, useCallback } from 'react';
import { useStore } from '../context/StoreContext';
import { 
  ChevronLeft, 
  ChevronRight, 
  Send, 
  Users, 
  Facebook, 
  MessageCircle, 
  Bot, 
  Sparkles,
  ArrowRight,
  ExternalLink,
  ShieldCheck
} from 'lucide-react';

export const HeroSlider: React.FC = () => {
  const { sliders, settings, setCurrentView, setActiveProductDetail, products } = useStore();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const activeSlides = sliders
    .filter(s => s.isActive)
    .sort((a, b) => a.order - b.order);

  const nextSlide = useCallback(() => {
    if (activeSlides.length === 0) return;
    setCurrentIndex(prev => (prev + 1) % activeSlides.length);
  }, [activeSlides.length]);

  const prevSlide = () => {
    if (activeSlides.length === 0) return;
    setCurrentIndex(prev => (prev - 1 + activeSlides.length) % activeSlides.length);
  };

  useEffect(() => {
    if (isPaused || activeSlides.length <= 1) return;
    const interval = setInterval(nextSlide, settings.sliderAutoplaySpeed || 5000);
    return () => clearInterval(interval);
  }, [nextSlide, isPaused, activeSlides.length, settings.sliderAutoplaySpeed]);

  if (activeSlides.length === 0) {
    return null;
  }

  const currentSlide = activeSlides[currentIndex] || activeSlides[0];

  const handleSlideAction = (destinationUrl: string) => {
    if (destinationUrl.startsWith('#product-detail-')) {
      const prodId = destinationUrl.replace('#product-detail-', '');
      const matched = products.find(p => p.id === prodId);
      if (matched) {
        setActiveProductDetail(matched);
        return;
      }
    }
    if (destinationUrl === '#products') {
      const el = document.getElementById('products');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
      else setCurrentView('products');
      return;
    }
    if (destinationUrl.startsWith('http')) {
      window.open(destinationUrl, '_blank');
      return;
    }
    setCurrentView('products');
  };

  const primary = settings.primaryColor || '#4f46e5';
  const accent = settings.accentColor || '#06b6d4';
  const surface = settings.surfaceColor || '#0f172a';
  const radiusClass = settings.cardRadius === 'sharp' ? 'rounded-xl' : settings.cardRadius === 'soft' ? 'rounded-3xl' : 'rounded-2xl sm:rounded-3xl';

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-3 pb-6 space-y-6">
      
      {/* BANNER SLIDER */}
      <div 
        className="relative w-full"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        <div
          className={`relative w-full min-h-[300px] sm:min-h-[380px] md:min-h-[420px] ${radiusClass} overflow-hidden border shadow-2xl flex flex-col justify-between group`}
          style={{
            background: `linear-gradient(125deg, ${surface} 0%, ${primary}38 55%, ${surface} 100%)`,
            borderColor: `${primary}45`,
          }}
        >
          
          {/* Subtle Ambient Decorative Corner Pluses */}
          <span className="absolute top-3 left-4 font-mono text-sm select-none z-10 opacity-60" style={{ color: accent }}>+</span>
          <span className="absolute top-3 right-4 font-mono text-sm select-none z-10 opacity-60" style={{ color: accent }}>+</span>
          <span className="absolute bottom-3 left-4 font-mono text-sm select-none z-10 opacity-60" style={{ color: accent }}>+</span>
          <span className="absolute bottom-3 right-4 font-mono text-sm select-none z-10 opacity-60" style={{ color: accent }}>+</span>

          {/* Background Image / Ambient Lighting */}
          <div className="absolute inset-0 opacity-40 mix-blend-overlay pointer-events-none">
            <img
              src={currentSlide.imageUrl}
              alt={currentSlide.title}
              className="w-full h-full object-cover object-center scale-105 group-hover:scale-100 transition-transform duration-1000"
              referrerPolicy="no-referrer"
              onError={(e) => {
                const img = e.currentTarget;
                if (!img.dataset.fallbackApplied) {
                  img.dataset.fallbackApplied = '1';
                  img.src = '/assets/aistudio/Tech_Web_World_Esports_Emblem_755857cc.png';
                }
              }}
            />
          </div>

          {/* Glow and Depth Overlays */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent pointer-events-none" />
          <div
            className="absolute -right-20 -top-20 w-80 h-80 rounded-full blur-3xl pointer-events-none opacity-25"
            style={{ backgroundColor: primary }}
          />

          {/* Banner Internal Content Split */}
          <div className="relative z-10 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center p-6 sm:p-10 md:p-12">
            
            {/* Left Content Column */}
            <div className="lg:col-span-7 space-y-4">
              
              {/* Arrow Accent & Category Kicker */}
              <div className="flex items-center gap-2 font-mono text-xs select-none" style={{ color: accent }}>
                <span>►►►►►</span>
                <span
                  className="text-white font-extrabold tracking-widest uppercase text-[11px] px-2.5 py-0.5 rounded-full border"
                  style={{
                    backgroundColor: `${primary}45`,
                    borderColor: `${primary}60`,
                  }}
                >
                  {currentSlide.badge || 'NEW SEASON 2026'}
                </span>
              </div>

              {/* Headline */}
              <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black text-white tracking-tight leading-tight uppercase">
                {currentSlide.title}
              </h2>

              {/* Subtitle */}
              <p className="text-xs sm:text-sm md:text-base text-slate-300 font-normal leading-relaxed max-w-xl">
                {currentSlide.subtitle}
              </p>

              {/* Direct CTA */}
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleSlideAction(currentSlide.destinationUrl)}
                  style={{
                    background: `linear-gradient(135deg, ${primary}, ${accent})`,
                  }}
                  className="px-6 py-3 hover:brightness-110 text-white font-bold text-xs sm:text-sm rounded-2xl shadow-lg flex items-center gap-2 transition-all transform active:scale-95 border border-white/20"
                >
                  <span>{currentSlide.buttonText || 'Explore Catalog'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <div className="flex items-center gap-1.5 text-xs font-mono text-slate-200">
                  <Bot className="w-4 h-4" style={{ color: accent }} />
                  <span>{settings.heroQuickTagline || 'সারা দেশে ২৪-৪৮ ঘণ্টায় হোম ডেলিভারি'}</span>
                </div>
              </div>
            </div>

            {/* Right Graphic Feature */}
            <div className="lg:col-span-5 hidden sm:flex items-center justify-center relative">
              <div
                className="relative w-full max-w-sm rounded-2xl overflow-hidden border p-4 shadow-2xl backdrop-blur-md transform group-hover:-translate-y-1 transition-transform duration-500"
                style={{
                  backgroundColor: `${surface}e6`,
                  borderColor: `${primary}55`,
                }}
              >
                
                {/* Visual Header */}
                <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-3">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
                    <span className="font-mono text-xs font-bold text-white uppercase tracking-wider">
                      {settings.heroMockupTitle || 'EXPRESS FASHION DELIVERY'}
                    </span>
                  </div>
                  <span
                    className="text-[10px] font-mono px-2 py-0.5 rounded text-white"
                    style={{ backgroundColor: `${primary}66` }}
                  >
                    24/7 DISPATCH
                  </span>
                </div>

                {/* Main Graphic Showcase */}
                <div className="aspect-[16/9] w-full rounded-xl overflow-hidden bg-slate-950 mb-3 relative">
                  <img
                    src={currentSlide.imageUrl}
                    alt={currentSlide.title}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      const img = e.currentTarget;
                      if (!img.dataset.fallbackApplied) {
                        img.dataset.fallbackApplied = '1';
                        img.src = '/assets/aistudio/Tech_Web_World_Esports_Emblem_755857cc.png';
                      }
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-80" />
                  <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between text-[11px] font-mono text-slate-200">
                    <span className="font-bold" style={{ color: accent }}>bKash · Nagad · Rocket</span>
                    <span className="text-emerald-400">7-Day Size Exchange</span>
                  </div>
                </div>

                {/* Subtext */}
                <div className="text-center font-bold text-xs sm:text-sm text-slate-200">
                  {settings.heroMockupSubtext || 'ট্রেন্ডিং স্ট্রিটওয়্যার, কুর্তি, স্নিকার্স ও ঘড়ি — ১০০% অরিজিনাল কোয়ালিটি গ্যারান্টি'}
                </div>
              </div>
            </div>

          </div>

          {/* Left/Right Navigation Arrows */}
          {activeSlides.length > 1 && (
            <>
              <button
                type="button"
                onClick={prevSlide}
                aria-label="Previous Slide"
                className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-slate-950/70 hover:bg-slate-900 text-white flex items-center justify-center backdrop-blur-md border border-slate-700/60 opacity-0 group-hover:opacity-100 transition-opacity z-20"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={nextSlide}
                aria-label="Next Slide"
                className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-slate-950/70 hover:bg-slate-900 text-white flex items-center justify-center backdrop-blur-md border border-slate-700/60 opacity-0 group-hover:opacity-100 transition-opacity z-20"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}

        </div>

        {/* CAPSULE SLIDE INDICATORS */}
        {activeSlides.length > 1 && (
          <div className="flex items-center justify-center gap-2 pt-3">
            {activeSlides.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                aria-label={`Go to slide ${idx + 1}`}
                style={currentIndex === idx ? { backgroundColor: primary } : undefined}
                className={`h-2 rounded-full transition-all duration-300 ${
                  currentIndex === idx 
                    ? 'w-7 shadow-md' 
                    : 'w-3 bg-slate-700 hover:bg-slate-500'
                }`}
              />
            ))}
          </div>
        )}

      </div>

      {/* QUICK SUPPORT ACTION CARDS */}
      {settings.quickChannelsEnabled !== false && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          
          {/* 1. SUPPORT: Telegram */}
          <a
            href={settings.telegramUrl || 'https://t.me/yamfashionstore'}
            target="_blank"
            rel="noreferrer"
            style={{ background: `linear-gradient(135deg, ${primary}, ${accent})` }}
            className={`p-3 sm:p-4 ${settings.cardRadius === 'sharp' ? 'rounded-xl' : 'rounded-2xl'} hover:brightness-110 text-white shadow-md flex items-center gap-3 transition-all transform active:scale-95 group border border-white/15`}
          >
            <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition-transform" style={{ color: primary }}>
              <Send className="w-5 h-5 ml-0.5" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] font-mono text-white/80 uppercase font-bold tracking-wider block">SUPPORT</span>
              <span className="text-xs sm:text-sm font-black truncate block leading-tight">Telegram</span>
            </div>
          </a>

          {/* 2. GROUP: Join Community */}
          <a
            href={settings.telegramUrl || 'https://t.me/yamfashionstore'}
            target="_blank"
            rel="noreferrer"
            style={{ background: `linear-gradient(135deg, ${primary}, #7c3aed)` }}
            className={`p-3 sm:p-4 ${settings.cardRadius === 'sharp' ? 'rounded-xl' : 'rounded-2xl'} hover:brightness-110 text-white shadow-md flex items-center gap-3 transition-all transform active:scale-95 group border border-white/15`}
          >
            <div className="w-10 h-10 rounded-full bg-white text-purple-600 flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition-transform">
              <Users className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] font-mono text-white/80 uppercase font-bold tracking-wider block">GROUP</span>
              <span className="text-xs sm:text-sm font-black truncate block leading-tight">Join Group</span>
            </div>
          </a>

          {/* 3. PAGE: Facebook */}
          <a
            href={settings.facebookUrl}
            target="_blank"
            rel="noreferrer"
            style={{ background: `linear-gradient(135deg, ${primary}, #2563eb)` }}
            className={`p-3 sm:p-4 ${settings.cardRadius === 'sharp' ? 'rounded-xl' : 'rounded-2xl'} hover:brightness-110 text-white shadow-md flex items-center gap-3 transition-all transform active:scale-95 group border border-white/15`}
          >
            <div className="w-10 h-10 rounded-full bg-white text-blue-600 flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition-transform">
              <Facebook className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] font-mono text-white/80 uppercase font-bold tracking-wider block">PAGE</span>
              <span className="text-xs sm:text-sm font-black truncate block leading-tight">Facebook</span>
            </div>
          </a>

          {/* 4. CHAT: WhatsApp */}
          <a
            href={`https://wa.me/${settings.whatsappNumber.replace(/[^0-9]/g, '')}`}
            target="_blank"
            rel="noreferrer"
            style={{ background: `linear-gradient(135deg, ${primary}, #059669)` }}
            className={`p-3 sm:p-4 ${settings.cardRadius === 'sharp' ? 'rounded-xl' : 'rounded-2xl'} hover:brightness-110 text-white shadow-md flex items-center gap-3 transition-all transform active:scale-95 group border border-white/15`}
          >
            <div className="w-10 h-10 rounded-full bg-white text-emerald-600 flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition-transform">
              <MessageCircle className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] font-mono text-white/80 uppercase font-bold tracking-wider block">CHAT</span>
              <span className="text-xs sm:text-sm font-black truncate block leading-tight">WhatsApp</span>
            </div>
          </a>

        </div>
      )}

    </div>
  );
};
