import React, { useState, useEffect } from 'react';
import { Product } from '../types';
import { useStore } from '../context/StoreContext';
import { 
  X, 
  Star, 
  CheckCircle2, 
  ExternalLink, 
  ShoppingCart, 
  ShoppingBag,
  ShieldCheck, 
  Terminal, 
  Layers, 
  Calendar, 
  FileCode,
  HardDrive,
  MessageSquare,
  Sparkles,
  Check,
  Ruler
} from 'lucide-react';

export const ProductDetailsModal: React.FC = () => {
  const { 
    activeProductDetail, 
    setActiveProductDetail, 
    setCheckoutItem,
    setCheckoutOptions,
    addToCart,
    settings, 
    products 
  } = useStore();

  const [activeTab, setActiveTab] = useState<'overview' | 'features' | 'installation' | 'reviews'>('overview');
  const [selectedImage, setSelectedImage] = useState<string>('');
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedVariation, setSelectedVariation] = useState<string>('');
  const [addedToBagFeedback, setAddedToBagFeedback] = useState(false);
  const [newReviewComment, setNewReviewComment] = useState('');
  const [newReviewRating, setNewReviewRating] = useState(5);
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  useEffect(() => {
    if (activeProductDetail) {
      const defaultSizes =
        activeProductDetail.sizes && activeProductDetail.sizes.length > 0
          ? activeProductDetail.sizes
          : activeProductDetail.version.includes('·')
          ? activeProductDetail.version.split('·').map(s => s.trim()).filter(Boolean)
          : [activeProductDetail.version];
      setSelectedSize(defaultSizes[0] || '');
      setSelectedVariation(activeProductDetail.variations?.[0]?.name || '');
      setSelectedImage('');
      setAddedToBagFeedback(false);
    }
  }, [activeProductDetail?.id]);

  if (!activeProductDetail) return null;

  const product = activeProductDetail;
  const availableSizes =
    product.sizes && product.sizes.length > 0
      ? product.sizes
      : product.version.includes('·')
      ? product.version.split('·').map(s => s.trim()).filter(Boolean)
      : [product.version];
  const availableVariations = product.variations || [];
  const activeVariationObj = availableVariations.find(v => v.name === selectedVariation);
  const priceDelta = activeVariationObj?.priceDelta || 0;
  const effectivePrice = product.discountedPrice + priceDelta;
  const effectiveRegularPrice = product.regularPrice + priceDelta;

  const currentImage = selectedImage || product.thumbnailUrl;

  const discountPercentage = Math.round(
    ((effectiveRegularPrice - effectivePrice) / effectiveRegularPrice) * 100
  );

  // Related products in the same category or best sellers
  const related = products
    .filter(p => p.id !== product.id && (p.category === product.category || p.bestSeller))
    .slice(0, 3);

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReviewComment.trim()) return;
    setReviewSubmitted(true);
    setTimeout(() => {
      setNewReviewComment('');
      setReviewSubmitted(false);
    }, 3000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 overflow-y-auto">
      {/* Backdrop */}
      <div 
        onClick={() => setActiveProductDetail(null)}
        className="fixed inset-0 bg-black/85 backdrop-blur-md transition-opacity"
      />

      {/* Main Container */}
      <div className="relative w-full max-w-5xl bg-slate-950 border border-slate-800 rounded-2xl md:rounded-3xl shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col z-10">
        
        {/* Modal Top Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800/80 bg-slate-900/60 shrink-0">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span className="text-cyan-400 font-semibold">{product.category}</span>
            <span>/</span>
            <span className="font-mono text-slate-300">{product.version}</span>
            <span>/</span>
            <span className="text-slate-400">Drop {product.lastUpdated}</span>
          </div>
          <button
            type="button"
            onClick={() => setActiveProductDetail(null)}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 space-y-8">
          
          {/* Top Section: Media & Buy Module Split */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Gallery Left Column (7 cols) */}
            <div className="lg:col-span-7 space-y-4">
              <div className="aspect-[16/10] w-full rounded-2xl overflow-hidden bg-slate-900 border border-slate-800 relative group">
                <img
                  src={currentImage}
                  alt={product.name}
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
                {discountPercentage > 0 && (
                  <div className="absolute top-3 left-3 bg-rose-600 text-white font-mono font-bold text-xs px-2.5 py-1 rounded-md shadow-md">
                    SAVE {discountPercentage}%
                  </div>
                )}
              </div>

              {/* Gallery Thumbnails */}
              {product.galleryImages && product.galleryImages.length > 1 && (
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  {product.galleryImages.map((img, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedImage(img)}
                      className={`w-20 h-14 rounded-xl overflow-hidden border-2 transition-all shrink-0 ${
                        currentImage === img ? 'border-blue-500 scale-102' : 'border-slate-800 opacity-60 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={img}
                        alt="Thumbnail"
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          const target = e.currentTarget;
                          if (!target.dataset.fallbackApplied) {
                            target.dataset.fallbackApplied = '1';
                            target.src = '/assets/aistudio/Tech_Web_World_Esports_Emblem_755857cc.png';
                          }
                        }}
                      />
                    </button>
                  ))}
                </div>
              )}

              {/* Fashion Specifications Bar */}
              <div className="p-4 bg-slate-900/60 rounded-xl border border-slate-800/80 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div>
                  <span className="text-slate-500 block text-[10px] uppercase font-mono">Fabric & Fit</span>
                  <span className="text-slate-200 font-semibold truncate block mt-0.5">{product.compatibility}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px] uppercase font-mono">Orders Sold</span>
                  <span className="text-slate-200 font-semibold font-mono block mt-0.5">{product.salesCount} shipped</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px] uppercase font-mono">Quality</span>
                  <span className="text-emerald-400 font-semibold block mt-0.5">{product.licenseType}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px] uppercase font-mono">Delivery</span>
                  <span className="text-cyan-400 font-semibold block mt-0.5">24-48h Express</span>
                </div>
              </div>
            </div>

            {/* Contiguous Purchase Module Right Column (5 cols) */}
            <div className="lg:col-span-5 bg-slate-900/90 rounded-2xl border border-slate-800 p-6 space-y-5 sticky top-0">
              <div>
                <div className="flex items-center gap-1.5 text-amber-400 mb-2">
                  <div className="flex">
                    {[1, 2, 3, 4, 5].map(st => (
                      <Star key={st} className="w-4 h-4 fill-amber-400 stroke-none" />
                    ))}
                  </div>
                  <span className="text-xs font-mono font-bold ml-1">{product.rating}</span>
                  <span className="text-xs text-slate-400">({product.reviewsCount} customer reviews)</span>
                </div>

                <h1 className="text-xl sm:text-2xl font-extrabold text-white leading-snug">
                  {product.name}
                </h1>
              </div>

              {/* Price Box */}
              <div className="p-4 bg-slate-950 rounded-xl border border-slate-800">
                <div className="flex items-baseline justify-between mb-1">
                  <span className="text-xs text-slate-400 font-medium">Special Offer Price:</span>
                  <div className="text-right">
                    <span className="text-2xl sm:text-3xl font-black font-mono text-white tabular-nums">
                      {settings.currencySymbol}{effectivePrice.toLocaleString()}
                    </span>
                    {effectiveRegularPrice > effectivePrice && (
                      <span className="text-sm font-mono text-slate-500 line-through ml-2">
                        {settings.currencySymbol}{effectiveRegularPrice.toLocaleString()}
                      </span>
                    )}
                  </div>
                </div>
                <div className="text-[11px] text-emerald-400 flex items-center gap-1 mt-1">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>Express Doorstep Delivery + 7-Day Easy Size Exchange</span>
                </div>
              </div>

              {/* Product Variation & Size Selection System */}
              <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-4">
                {availableVariations.length > 0 && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400 font-semibold uppercase tracking-wider text-[11px]">
                        Color / Variation:
                      </span>
                      <span className="text-cyan-400 font-semibold truncate max-w-[180px]">
                        {selectedVariation}
                        {activeVariationObj?.stockStatus && (
                          <span className={`ml-1.5 text-[10px] font-mono ${
                            activeVariationObj.stockStatus === 'Low Stock' ? 'text-amber-400' : 'text-emerald-400'
                          }`}>
                            ({activeVariationObj.stockStatus})
                          </span>
                        )}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {availableVariations.map(variation => {
                        const isSelected = selectedVariation === variation.name;
                        return (
                          <button
                            key={variation.name}
                            type="button"
                            onClick={() => setSelectedVariation(variation.name)}
                            className={`px-2.5 py-1.5 rounded-xl border text-xs font-medium flex items-center gap-2 transition-all ${
                              isSelected
                                ? 'bg-blue-600/20 border-blue-500 text-white shadow-sm shadow-blue-600/20'
                                : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700 hover:text-white'
                            }`}
                          >
                            {variation.colorHex && (
                              <span
                                className="w-3.5 h-3.5 rounded-full border border-white/30 shrink-0"
                                style={{ backgroundColor: variation.colorHex }}
                              />
                            )}
                            <span>{variation.name}</span>
                            {variation.priceDelta ? (
                              <span className="text-[10px] font-mono text-amber-400">
                                +{settings.currencySymbol}{variation.priceDelta}
                              </span>
                            ) : null}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {availableSizes.length > 0 && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400 font-semibold uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                        <Ruler className="w-3.5 h-3.5 text-cyan-400" />
                        Select Size:
                      </span>
                      <button
                        type="button"
                        onClick={() => setActiveTab('overview')}
                        className="text-[11px] text-blue-400 hover:text-blue-300 underline"
                      >
                        Size Guide
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {availableSizes.map(size => {
                        const isSelected = selectedSize === size;
                        return (
                          <button
                            key={size}
                            type="button"
                            onClick={() => setSelectedSize(size)}
                            className={`min-w-[44px] px-3 py-1.5 rounded-xl border text-xs font-mono font-bold transition-all ${
                              isSelected
                                ? 'bg-blue-600 border-blue-500 text-white shadow-md shadow-blue-600/25'
                                : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700 hover:text-white'
                            }`}
                          >
                            {size}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px]">
                  <span className="text-slate-500">Selected Option:</span>
                  <span className="font-mono font-semibold text-slate-200 truncate max-w-[220px]">
                    {[selectedSize, selectedVariation].filter(Boolean).join(' · ') || product.version}
                  </span>
                </div>
              </div>

              {/* Purchase & Add to Bag CTA Buttons */}
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setCheckoutOptions({ selectedSize, selectedVariation });
                    setActiveProductDetail(null);
                    setCheckoutItem(product);
                  }}
                  className="w-full py-3.5 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-sm rounded-xl shadow-lg shadow-blue-600/30 flex items-center justify-center gap-2 transition-all transform active:scale-95"
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span>Order Now · Express Checkout</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    addToCart(product, { selectedSize, selectedVariation });
                    setAddedToBagFeedback(true);
                    setTimeout(() => setAddedToBagFeedback(false), 2000);
                  }}
                  className="w-full py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white font-semibold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors border border-slate-700"
                >
                  {addedToBagFeedback ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-400" />
                      <span className="text-emerald-400">Added ({selectedSize || 'Standard'}) to Shopping Bag</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Add to Shopping Bag</span>
                    </>
                  )}
                </button>

                {product.demoUrl && (
                  <a
                    href={product.demoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white font-medium text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors border border-slate-700"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                    <span>View Lookbook & Fit Video</span>
                  </a>
                )}
              </div>

              {/* Trust Badges */}
              <div className="pt-4 border-t border-slate-800 text-xs text-slate-400 space-y-2">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-cyan-400 shrink-0" />
                  <span>100% Authentic Fabric & Boutique Quality Inspection</span>
                </div>
                <div className="flex items-center gap-2">
                  <HardDrive className="w-4 h-4 text-cyan-400 shrink-0" />
                  <span>Available Sizes: {availableSizes.join(' · ')} · Gift-Ready Packaging</span>
                </div>
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-cyan-400 shrink-0" />
                  <span>Supported Payments: bKash, Nagad, Rocket, SSLCommerz</span>
                </div>
              </div>
            </div>

          </div>

          {/* Navigation Tabs (Overview, Features, Installation, Reviews) */}
          <div className="border-b border-slate-800">
            <div className="flex items-center gap-6 overflow-x-auto">
              {(
                [
                  { id: 'overview', label: 'Overview & Size Guide' },
                  { id: 'features', label: 'Material & Highlights' },
                  { id: 'installation', label: 'Wash Care & Delivery' },
                  { id: 'reviews', label: `Reviews (${product.reviewsCount})` },
                ] as const
              ).map(tab => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`pb-3 text-sm font-semibold whitespace-nowrap transition-colors relative ${
                    activeTab === tab.id ? 'text-blue-400' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {tab.label}
                  {activeTab === tab.id && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-500 rounded-full" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Tab Content Panels */}
          <div className="text-slate-300 text-sm leading-relaxed">
            
            {/* Overview */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-base font-bold text-white mb-2">Detailed Product Overview</h3>
                  <p className="whitespace-pre-line text-slate-300 leading-relaxed">
                    {product.detailedDescription}
                  </p>
                </div>

                <div>
                  <h4 className="text-sm font-bold text-white mb-2">Sizing & Fit Measurements</h4>
                  <ul className="space-y-1.5">
                    {product.requirements.map((req, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-slate-300">
                        <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                        <span>{req}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {/* Features */}
            {activeTab === 'features' && (
              <div className="space-y-4">
                <h3 className="text-base font-bold text-white mb-3">Fabric Craftsmanship & Style Highlights</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {product.features.map((feat, i) => (
                    <div key={i} className="p-3 bg-slate-900 rounded-xl border border-slate-800 flex items-start gap-2.5">
                      <div className="w-6 h-6 rounded-lg bg-blue-600/20 text-blue-400 flex items-center justify-center shrink-0 text-xs font-bold font-mono">
                        {i + 1}
                      </div>
                      <span className="text-xs text-slate-200 font-medium leading-snug">{feat}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Care & Delivery Instructions */}
            {activeTab === 'installation' && (
              <div className="space-y-4">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-cyan-400" />
                  Garment Care, Sizing & Express Delivery Guide
                </h3>
                <div className="p-4 bg-slate-900 rounded-xl border border-slate-800 font-mono text-xs text-slate-300 whitespace-pre-wrap leading-relaxed">
                  {product.installationInstructions}
                </div>
                <div className="p-3 bg-blue-950/40 rounded-xl border border-blue-800/40 text-xs text-blue-300">
                  💡 Need custom size advice? Contact our WhatsApp style concierge at{' '}
                  <span className="font-bold underline">{settings.whatsappNumber}</span> before ordering.
                </div>
              </div>
            )}

            {/* Customer Reviews & Submit Form */}
            {activeTab === 'reviews' && (
              <div className="space-y-6">
                
                {/* Submit Review */}
                <form onSubmit={handleReviewSubmit} className="p-4 bg-slate-900 rounded-xl border border-slate-800 space-y-3">
                  <h4 className="text-sm font-bold text-white">Write a Verified Buyer Review</h4>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-400">Your Rating:</span>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map(st => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setNewReviewRating(st)}
                          className="p-1 hover:scale-110 transition-transform"
                        >
                          <Star className={`w-4 h-4 ${st <= newReviewRating ? 'fill-amber-400 text-amber-400' : 'text-slate-600'}`} />
                        </button>
                      ))}
                    </div>
                  </div>
                  <textarea
                    value={newReviewComment}
                    onChange={(e) => setNewReviewComment(e.target.value)}
                    placeholder="Share your experience with fabric quality, fit, and delivery speed..."
                    rows={3}
                    className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                    required
                  />
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] text-slate-500">Reviews are publicly posted after verification.</span>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded-xl shadow-xs"
                    >
                      Submit Review
                    </button>
                  </div>
                  {reviewSubmitted && (
                    <p className="text-xs text-emerald-400 font-medium">Thank you! Your verified review has been logged.</p>
                  )}
                </form>

                {/* Pre-populated Verified Reviews */}
                <div className="space-y-3">
                  <div className="p-4 bg-slate-900/60 rounded-xl border border-slate-800/80">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center font-bold text-white text-xs">
                          T
                        </div>
                        <div>
                          <p className="text-xs font-bold text-white">Tanvir Hossain</p>
                          <p className="text-[10px] text-emerald-400">Verified Buyer · Dhaka</p>
                        </div>
                      </div>
                      <div className="flex items-center text-amber-400">
                        {[1, 2, 3, 4, 5].map(s => <Star key={s} className="w-3.5 h-3.5 fill-amber-400 stroke-none" />)}
                      </div>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      "Amazing fabric quality and exact fitting as described. Delivered within 24 hours in Dhaka with clean boutique packaging!"
                    </p>
                  </div>

                  <div className="p-4 bg-slate-900/60 rounded-xl border border-slate-800/80">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center font-bold text-white text-xs">
                          M
                        </div>
                        <div>
                          <p className="text-xs font-bold text-white">Nusrat Jahan</p>
                          <p className="text-[10px] text-emerald-400">Verified Buyer · Chattogram</p>
                        </div>
                      </div>
                      <div className="flex items-center text-amber-400">
                        {[1, 2, 3, 4, 5].map(s => <Star key={s} className="w-3.5 h-3.5 fill-amber-400 stroke-none" />)}
                      </div>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      "Looks even better in person! bKash checkout was super smooth and I got my tracking voucher immediately."
                    </p>
                  </div>
                </div>

              </div>
            )}

          </div>

          {/* Related Products Section */}
          {related.length > 0 && (
            <div className="pt-6 border-t border-slate-800">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
                Recommended Trending Styles
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {related.map(rel => (
                  <div
                    key={rel.id}
                    onClick={() => {
                      setActiveProductDetail(rel);
                      setSelectedImage('');
                    }}
                    className="p-3 bg-slate-900 rounded-xl border border-slate-800 hover:border-slate-700 cursor-pointer transition-colors flex items-center gap-3"
                  >
                    <img
                      src={rel.thumbnailUrl}
                      alt={rel.name}
                      className="w-14 h-12 rounded-lg object-cover bg-slate-800 shrink-0"
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        const img = e.currentTarget;
                        if (!img.dataset.fallbackApplied) {
                          img.dataset.fallbackApplied = '1';
                          img.src = '/assets/aistudio/Tech_Web_World_Esports_Emblem_755857cc.png';
                        }
                      }}
                    />
                    <div className="min-w-0">
                      <h4 className="text-xs font-bold text-white truncate">{rel.name}</h4>
                      <p className="text-xs font-mono font-bold text-cyan-400 mt-0.5">
                        {settings.currencySymbol}{rel.discountedPrice.toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
};
