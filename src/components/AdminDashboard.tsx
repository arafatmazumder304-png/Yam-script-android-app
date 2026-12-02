import React, { useState, useEffect, useMemo } from 'react';
import { useStore } from '../context/StoreContext';
import defaultHoodieImg from '../assets/images/mens_streetwear_hoodie_1795623236641.jpg';
import defaultHeroImg from '../assets/images/fashion_hero_lookbook_1795623236431.jpg';
import {
  Product,
  ProductCategory,
  OrderStatus,
  SliderItem,
} from '../types';
import { AdminDesignStudio } from './AdminDesignStudio';
import { OnlineImageField, OnlineGalleryManager } from './OnlineImageField';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  CreditCard,
  Tag,
  Sliders,
  Bell,
  LifeBuoy,
  History,
  Plus,
  Trash2,
  Edit3,
  Check,
  X,
  Search,
  ExternalLink,
  TrendingUp,
  Palette,
  Menu,
  ChevronRight,
  Command,
  ShieldCheck,
  AlertTriangle,
  Wifi,
  ArrowUpRight,
  Store,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';

type AdminSection =
  | 'overview'
  | 'products'
  | 'orders'
  | 'tickets'
  | 'settings'
  | 'sliders'
  | 'notices'
  | 'coupons'
  | 'gateways'
  | 'logs';

type ChartTimeframe = '7d' | '30d' | '90d';

const SECTION_LABELS: Record<AdminSection, string> = {
  overview: 'Overview',
  products: 'Product catalog',
  orders: 'Orders & fulfillment',
  tickets: 'Support desk',
  settings: 'Website designer',
  sliders: 'Hero sliders',
  notices: 'Notice board',
  coupons: 'Coupons & promo',
  gateways: 'Payment gateways',
  logs: 'Audit logs',
};

export const AdminDashboard: React.FC = () => {
  const {
    currentUser,
    settings,
    updateSettings,
    resetSettings,
    setCurrentView,
    products,
    addProduct,
    updateProduct,
    deleteProduct,
    togglePublishProduct,
    orders,
    updateOrderStatus,
    gateways,
    updateGateway,
    coupons,
    addCoupon,
    updateCoupon,
    deleteCoupon,
    notices,
    addNotice,
    updateNotice,
    deleteNotice,
    sliders,
    addSlider,
    updateSlider,
    deleteSlider,
    tickets,
    replyTicket,
    updateTicketStatus,
    activityLogs,
  } = useStore();

  const [activeSection, setActiveSection] = useState<AdminSection>('overview');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [searchFilter, setSearchFilter] = useState('');
  const [quickSearchOpen, setQuickSearchOpen] = useState(false);
  const [quickQuery, setQuickQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [chartTimeframe, setChartTimeframe] = useState<ChartTimeframe>('7d');
  const [hoveredPointIdx, setHoveredPointIdx] = useState<number | null>(null);

  // Modals & form state
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);

  const [prodForm, setProdForm] = useState<Partial<Product>>({
    name: '',
    category: "Men's Streetwear",
    shortDescription: '',
    detailedDescription: '',
    regularPrice: 3500,
    discountedPrice: 2500,
    version: 'M · L · XL',
    sizes: ['M', 'L', 'XL'],
    variations: [{ name: 'Classic Black', colorHex: '#18181b', stockStatus: 'In Stock' }],
    compatibility: '100% Organic Cotton · Relaxed Fit',
    requirements: ['Chest: M (42"), L (44"), XL (46")', '7-day size exchange'],
    features: ['Boutique stitching', 'Breathable premium fabric'],
    installationInstructions: 'Gentle cold wash inside-out. Do not bleach.',
    demoUrl: '',
    thumbnailUrl: defaultHoodieImg,
    featured: true,
    published: true,
    downloadLimit: 10,
    accessDurationDays: 365,
    licenseType: '100% Authentic',
  });
  const [sizesInput, setSizesInput] = useState('M, L, XL');
  const [variationsInput, setVariationsInput] = useState('Classic Black, Slate Grey');

  // Notice form state
  const [newNoticeText, setNewNoticeText] = useState('');
  const [newNoticeBg, setNewNoticeBg] = useState('#0f172a');
  const [newNoticeColor, setNewNoticeColor] = useState('#fb923c');

  // Slider form state
  const [newSliderTitle, setNewSliderTitle] = useState('');
  const [newSliderSub, setNewSliderSub] = useState('');
  const [newSliderBadge, setNewSliderBadge] = useState('NEW SEASON 2026');
  const [newSliderBtn, setNewSliderBtn] = useState('View Collection');
  const [newSliderUrl, setNewSliderUrl] = useState('#products');
  const [newSliderImg, setNewSliderImg] = useState(defaultHeroImg);
  const [editingSliderId, setEditingSliderId] = useState<string | null>(null);
  const [editSliderForm, setEditSliderForm] = useState<Partial<SliderItem>>({});

  // Coupon form state
  const [newCouponCode, setNewCouponCode] = useState('');
  const [newCouponType, setNewCouponType] = useState<'percentage' | 'fixed'>('percentage');
  const [newCouponVal, setNewCouponVal] = useState(20);
  const [newCouponMin, setNewCouponMin] = useState(1500);

  // Ticket reply local state
  const [adminTicketReply, setAdminTicketReply] = useState<{ [key: string]: string }>({});

  // Keyboard shortcut Cmd/Ctrl + K for Quick Search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setQuickSearchOpen(prev => !prev);
      }
      if (e.key === 'Escape') {
        setQuickSearchOpen(false);
        setNotifOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Metrics & derived values
  const totalRevenue = orders
    .filter(o => o.status === 'completed')
    .reduce((sum, o) => sum + o.totalAmount, 0);
  const totalOrdersCount = orders.length;
  const completedOrdersCount = orders.filter(o => o.status === 'completed').length;
  const pendingOrders = orders.filter(o => o.status === 'pending' || o.status === 'processing');
  const publishedProductsCount = products.filter(p => p.published).length;
  const featuredProductsCount = products.filter(p => p.featured).length;
  const openTickets = tickets.filter(t => t.status === 'open' || t.status === 'in_progress');
  const activeGatewaysCount = gateways.filter(g => g.enabled).length;

  const adminFirstName = useMemo(() => {
    const raw = currentUser?.name?.replace(/\(Admin\)/i, '').trim() || 'Director';
    return raw.split(/\s+/)[0] || 'Director';
  }, [currentUser?.name]);

  const adminInitials = useMemo(() => {
    const parts = (currentUser?.name || 'AD').trim().split(/\s+/);
    return ((parts[0]?.[0] || 'A') + (parts[1]?.[0] || 'D')).toUpperCase();
  }, [currentUser?.name]);

  const greetingText = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  }, []);

  const formattedDate = useMemo(() => {
    return new Date().toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
    }).toUpperCase();
  }, []);

  // Chart data derived smoothly for the 3 timeframes (anchored to live store revenue/sales)
  const chartPoints = useMemo(() => {
    const base = Math.max(totalRevenue, 3200);
    if (chartTimeframe === '7d') {
      return [
        { label: 'Mon', value: Math.round(base * 0.42) },
        { label: 'Tue', value: Math.round(base * 0.56) },
        { label: 'Wed', value: Math.round(base * 0.51) },
        { label: 'Thu', value: Math.round(base * 0.72) },
        { label: 'Fri', value: Math.round(base * 0.68) },
        { label: 'Sat', value: Math.round(base * 0.89) },
        { label: 'Today', value: base },
      ];
    }
    if (chartTimeframe === '30d') {
      return [
        { label: 'W1', value: Math.round(base * 0.35) },
        { label: 'W2', value: Math.round(base * 0.58) },
        { label: 'W3', value: Math.round(base * 0.64) },
        { label: 'W4', value: Math.round(base * 0.79) },
        { label: 'W5', value: Math.round(base * 0.91) },
        { label: 'W6', value: Math.round(base * 0.86) },
        { label: 'Now', value: base },
      ];
    }
    return [
      { label: 'Jul', value: Math.round(base * 0.32) },
      { label: 'Aug', value: Math.round(base * 0.48) },
      { label: 'Sep', value: Math.round(base * 0.61) },
      { label: 'Oct', value: Math.round(base * 0.54) },
      { label: 'Nov', value: Math.round(base * 0.82) },
      { label: 'Dec', value: Math.round(base * 0.94) },
      { label: 'Now', value: base },
    ];
  }, [chartTimeframe, totalRevenue]);

  // Quick search matches
  const quickMatches = useMemo(() => {
    const q = quickQuery.trim().toLowerCase();
    const sectionMatches = (Object.keys(SECTION_LABELS) as AdminSection[])
      .filter(k => !q || SECTION_LABELS[k].toLowerCase().includes(q))
      .map(k => ({
        id: `sec-${k}`,
        title: SECTION_LABELS[k],
        subtitle: 'Navigate to section',
        badge: 'VIEW',
        action: () => {
          setActiveSection(k);
          setQuickSearchOpen(false);
          setQuickQuery('');
        },
      }));

    const productMatches = q
      ? products
          .filter(p => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q))
          .slice(0, 4)
          .map(p => ({
            id: p.id,
            title: p.name,
            subtitle: `${p.category} · ${settings.currencySymbol}${p.discountedPrice}`,
            badge: 'PRODUCT',
            action: () => {
              setActiveSection('products');
              setSearchFilter(p.name);
              setQuickSearchOpen(false);
              setQuickQuery('');
            },
          }))
      : [];

    return [...productMatches, ...sectionMatches].slice(0, 7);
  }, [quickQuery, products, settings.currencySymbol]);

  const openAddProductModal = () => {
    setEditingProductId(null);
    setProdForm({
      name: '',
      category: "Men's Streetwear",
      shortDescription: '',
      detailedDescription: '',
      regularPrice: 3500,
      discountedPrice: 2500,
      version: 'M · L · XL',
      sizes: ['M', 'L', 'XL'],
      variations: [{ name: 'Classic Black', colorHex: '#18181b', stockStatus: 'In Stock' }],
      compatibility: '100% Organic Cotton · Relaxed Fit',
      requirements: ['Chest: M (42"), L (44"), XL (46")', '7-day size exchange'],
      features: ['Authentic boutique stitching', 'Express delivery ready'],
      installationInstructions: '1. Cold gentle wash\n2. Do not bleach\n3. Air dry in shade',
      demoUrl: '',
      thumbnailUrl: defaultHoodieImg,
      galleryImages: [defaultHoodieImg],
      featured: true,
      published: true,
      downloadLimit: 10,
      accessDurationDays: 365,
      licenseType: '100% Authentic',
    });
    setSizesInput('M, L, XL');
    setVariationsInput('Classic Black, Slate Grey');
    setIsProductModalOpen(true);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodForm.name) return;

    const parsedSizes = sizesInput.split(',').map(s => s.trim()).filter(Boolean);
    const parsedVariations = variationsInput
      .split(',')
      .map(v => v.trim())
      .filter(Boolean)
      .map(name => {
        const existing = prodForm.variations?.find(ev => ev.name.toLowerCase() === name.toLowerCase());
        return existing || { name, stockStatus: 'In Stock' as const };
      });

    const primaryThumb = (prodForm.thumbnailUrl || '').trim() || defaultHoodieImg;
    const rawGallery = (prodForm.galleryImages || []).map((g) => g.trim()).filter(Boolean);
    const mergedGallery = Array.from(new Set([primaryThumb, ...rawGallery])).slice(0, 12);

    const updatedFields: Partial<Product> = {
      ...prodForm,
      thumbnailUrl: primaryThumb,
      galleryImages: mergedGallery,
      sizes: parsedSizes.length > 0 ? parsedSizes : undefined,
      variations: parsedVariations.length > 0 ? parsedVariations : undefined,
      version: prodForm.version || (parsedSizes.length > 0 ? parsedSizes.join(' · ') : 'Standard'),
    };

    if (editingProductId) {
      updateProduct(editingProductId, updatedFields);
    } else {
      addProduct({
        name: prodForm.name || 'New Fashion Item',
        slug: (prodForm.name || '').toLowerCase().replace(/[^a-z0-9]/g, '-'),
        category: (prodForm.category as ProductCategory) || "Men's Streetwear",
        shortDescription: prodForm.shortDescription || 'Trending boutique fashion essential.',
        detailedDescription: prodForm.detailedDescription || 'Crafted with premium materials for modern comfort.',
        regularPrice: Number(prodForm.regularPrice) || 3500,
        discountedPrice: Number(prodForm.discountedPrice) || 2500,
        featured: Boolean(prodForm.featured),
        published: Boolean(prodForm.published),
        bestSeller: false,
        version: updatedFields.version || 'M · L · XL',
        sizes: updatedFields.sizes,
        variations: updatedFields.variations,
        compatibility: prodForm.compatibility || '100% Cotton Blend · Regular Fit',
        requirements: prodForm.requirements || ['Available Sizes: M, L, XL'],
        features: prodForm.features || ['Authentic boutique quality'],
        installationInstructions: prodForm.installationInstructions || 'Gentle cold wash inside-out.',
        demoUrl: prodForm.demoUrl || '',
        thumbnailUrl: primaryThumb,
        galleryImages: mergedGallery,
        rating: 5.0,
        reviewsCount: 1,
        salesCount: 0,
        files: [
          {
            fileName: `${(prodForm.name || 'fashion-item').toLowerCase().replace(/\s+/g, '-')}-care.pdf`,
            fileSize: '1.1 MB',
            fileType: 'pdf',
            version: updatedFields.version || 'M-XL',
          },
        ],
        downloadLimit: Number(prodForm.downloadLimit) || 10,
        accessDurationDays: Number(prodForm.accessDurationDays) || 365,
        licenseType: prodForm.licenseType || '100% Authentic',
        lastUpdated: new Date().toISOString().split('T')[0],
      });
    }

    setIsProductModalOpen(false);
    setEditingProductId(null);
  };

  // Build smooth SVG path for Revenue Trend Chart
  const svgChart = useMemo(() => {
    const width = 640;
    const height = 210;
    const padX = 24;
    const padY = 26;
    const maxVal = Math.max(...chartPoints.map(p => p.value), 100);
    const minVal = Math.min(...chartPoints.map(p => p.value)) * 0.72;
    const range = Math.max(maxVal - minVal, 1);

    const coords = chartPoints.map((pt, i) => {
      const x = padX + (i / (chartPoints.length - 1)) * (width - padX * 2);
      const y = height - padY - ((pt.value - minVal) / range) * (height - padY * 2);
      return { x, y, ...pt };
    });

    // Smooth cubic bezier curve through points
    let linePath = `M ${coords[0].x} ${coords[0].y}`;
    for (let i = 0; i < coords.length - 1; i++) {
      const curr = coords[i];
      const next = coords[i + 1];
      const ctrlX = (curr.x + next.x) / 2;
      linePath += ` C ${ctrlX} ${curr.y}, ${ctrlX} ${next.y}, ${next.x} ${next.y}`;
    }
    const areaPath = `${linePath} L ${coords[coords.length - 1].x} ${height} L ${coords[0].x} ${height} Z`;

    return { width, height, coords, linePath, areaPath };
  }, [chartPoints]);

  const activePoint =
    hoveredPointIdx !== null
      ? svgChart.coords[hoveredPointIdx]
      : svgChart.coords[svgChart.coords.length - 1];

  const navGroups: {
    group: string;
    items: { id: AdminSection; label: string; icon: React.ComponentType<{ className?: string }>; badge?: number }[];
  }[] = [
    {
      group: 'OPERATIONS',
      items: [
        { id: 'overview', label: 'Overview', icon: LayoutDashboard },
        { id: 'products', label: 'Products', icon: Package, badge: products.length },
        { id: 'orders', label: 'Orders', icon: ShoppingCart, badge: pendingOrders.length || orders.length },
        { id: 'tickets', label: 'Support desk', icon: LifeBuoy, badge: openTickets.length || undefined },
      ],
    },
    {
      group: 'CUSTOMIZATION',
      items: [
        { id: 'settings', label: 'Website designer', icon: Palette },
        { id: 'sliders', label: 'Hero sliders', icon: Sliders, badge: sliders.length },
        { id: 'notices', label: 'Notice board', icon: Bell, badge: notices.length },
        { id: 'coupons', label: 'Coupons & promo', icon: Tag, badge: coupons.length },
      ],
    },
    {
      group: 'SYSTEM',
      items: [
        { id: 'gateways', label: 'Payment gateways', icon: CreditCard },
        { id: 'logs', label: 'Audit logs', icon: History },
      ],
    },
  ];

  const handleSelectNav = (id: AdminSection) => {
    setActiveSection(id);
    setMobileSidebarOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-100 flex">
      {/* MOBILE SIDEBAR BACKDROP */}
      {mobileSidebarOpen && (
        <div
          onClick={() => setMobileSidebarOpen(false)}
          className="fixed inset-0 bg-black/75 backdrop-blur-xs z-40 lg:hidden"
        />
      )}

      {/* LEFT SIDEBAR (256px Fixed Control Room Navigation) */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 bg-[#0D1017] border-r border-[#1E2430] flex flex-col justify-between transition-transform duration-300 shrink-0 ${
          mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Top Brand + Nav Groups */}
        <div className="flex-1 overflow-y-auto px-3.5 py-5 space-y-6">
          {/* Control Room Brand Header */}
          <div className="flex items-center justify-between px-2">
            <div
              onClick={() => handleSelectNav('overview')}
              className="flex items-center gap-3 cursor-pointer select-none"
            >
              <div className="w-9 h-9 rounded-xl bg-[#F97316] flex items-center justify-center shadow-lg shadow-orange-500/20 overflow-hidden shrink-0">
                <img
                  src={settings.logoUrl || '/assets/aistudio/Tech_Web_World_Esports_Emblem_755857cc.png'}
                  alt={settings.websiteName}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-extrabold tracking-tight text-white uppercase truncate">
                  {settings.websiteName} <span className="text-orange-400">OPS</span>
                </div>
                <div className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">
                  Store Control Room
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setMobileSidebarOpen(false)}
              className="lg:hidden p-1.5 text-slate-400 hover:text-white rounded-lg"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Grouped Navigation Links */}
          <nav className="space-y-5">
            {navGroups.map(group => (
              <div key={group.group} className="space-y-1">
                <div className="px-3 text-[10px] font-mono font-semibold text-slate-500 uppercase tracking-widest mb-2">
                  {group.group}
                </div>
                {group.items.map(item => {
                  const Icon = item.icon;
                  const isActive = activeSection === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectNav(item.id)}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                        isActive
                          ? 'bg-[#F97316]/12 text-white border border-[#F97316]/25 shadow-xs'
                          : 'text-slate-400 hover:text-slate-100 hover:bg-[#141923] border border-transparent'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 truncate">
                        <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-orange-400' : 'text-slate-500'}`} />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {item.badge !== undefined && (
                        <span
                          className={`text-[10px] font-mono px-1.5 py-0.5 rounded-full tabular-nums ${
                            isActive
                              ? 'bg-[#F97316]/25 text-orange-300'
                              : item.id === 'tickets' && openTickets.length > 0
                              ? 'bg-rose-500/20 text-rose-300'
                              : 'bg-[#171C27] text-slate-400'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </nav>
        </div>

        {/* Bottom Store Status Widget (Matches TEAM STATUS card in screenshot) */}
        <div className="p-3.5 border-t border-[#1E2430] space-y-3">
          <div className="p-3 bg-[#12161F] rounded-xl border border-[#1E2430] space-y-2.5">
            <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider">
              <span className="text-slate-500 font-semibold">STORE STATUS</span>
              <span className="flex items-center gap-1.5 text-emerald-400 font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                {settings.maintenanceMode ? 'Maintenance' : 'Online'}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex -space-x-1.5">
                {['BK', 'NG', 'RK', 'SS'].map((code, idx) => (
                  <span
                    key={code}
                    className={`w-6 h-6 rounded-full text-[9px] font-mono font-bold flex items-center justify-center border border-[#12161F] text-white ${
                      idx === 0
                        ? 'bg-pink-600'
                        : idx === 1
                        ? 'bg-orange-600'
                        : idx === 2
                        ? 'bg-purple-600'
                        : 'bg-emerald-600'
                    }`}
                  >
                    {code}
                  </span>
                ))}
              </div>
              <span className="text-[11px] text-slate-400 tabular-nums">
                {publishedProductsCount} live items
              </span>
            </div>

            <button
              type="button"
              onClick={() => setCurrentView('home')}
              className="w-full py-2 px-3 bg-[#181D29] hover:bg-[#1F2636] border border-[#252C3B] rounded-lg text-[11px] font-semibold text-white flex items-center justify-center gap-1.5 transition-colors"
            >
              <Store className="w-3.5 h-3.5 text-orange-400" />
              <span>View Live Storefront</span>
              <ExternalLink className="w-3 h-3 text-slate-400" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => handleSelectNav('tickets')}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 text-xs text-slate-400 hover:text-white transition-colors"
          >
            <LifeBuoy className="w-3.5 h-3.5" />
            <span>Help & support</span>
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT SHELL */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* TOP UTILITY BAR (Matches Control room > Overview | Quick search | Bell | Profile) */}
        <header className="sticky top-0 z-30 h-16 bg-[#0B0E14]/90 backdrop-blur-md border-b border-[#1E2430] px-4 sm:px-7 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              className="lg:hidden p-2 bg-[#12161F] border border-[#1E2430] rounded-xl text-slate-300 hover:text-white"
              aria-label="Open admin menu"
            >
              <Menu className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 text-xs truncate">
              <span className="text-slate-500 hidden sm:inline">Control room</span>
              <ChevronRight className="w-3.5 h-3.5 text-slate-600 hidden sm:inline" />
              <span className="text-white font-semibold truncate">{SECTION_LABELS[activeSection]}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* Quick Search Button (⌘K) */}
            <button
              type="button"
              onClick={() => setQuickSearchOpen(true)}
              className="flex items-center gap-2.5 px-3 py-1.5 bg-[#12161F] hover:bg-[#171C27] border border-[#1E2430] rounded-xl text-xs text-slate-400 transition-colors"
            >
              <Search className="w-3.5 h-3.5 text-slate-500" />
              <span className="hidden sm:inline">Quick search</span>
              <kbd className="hidden md:inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-mono bg-[#0B0E14] border border-[#232A38] rounded text-slate-400">
                <Command className="w-2.5 h-2.5" />K
              </kbd>
            </button>

            {/* Notifications Dropdown Trigger */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen(prev => !prev)}
                className="relative p-2 bg-[#12161F] hover:bg-[#171C27] border border-[#1E2430] rounded-xl text-slate-300 hover:text-white transition-colors"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                {(openTickets.length > 0 || pendingOrders.length > 0) && (
                  <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[#F97316]" />
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-72 bg-[#12161F] border border-[#1E2430] rounded-2xl shadow-2xl p-3 space-y-2 z-50">
                  <div className="flex items-center justify-between pb-2 border-b border-[#1E2430]">
                    <span className="text-xs font-bold text-white">Store Alerts</span>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      className="text-slate-400 hover:text-white"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="space-y-1.5 max-h-60 overflow-y-auto text-xs">
                    {activityLogs.slice(0, 4).map(log => (
                      <div key={log.id} className="p-2 rounded-xl bg-[#0D1017] border border-[#1E2430]">
                        <div className="font-semibold text-orange-300">{log.action}</div>
                        <div className="text-[11px] text-slate-400 line-clamp-2">{log.details}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Admin Profile Chip */}
            <div className="flex items-center gap-2.5 pl-1.5 pr-2.5 py-1 bg-[#12161F] border border-[#1E2430] rounded-xl">
              <div className="w-7 h-7 rounded-full bg-[#F97316]/20 border border-[#F97316]/50 text-orange-300 flex items-center justify-center text-[11px] font-bold shrink-0">
                {adminInitials}
              </div>
              <div className="hidden sm:block leading-tight">
                <div className="text-xs font-semibold text-white">{adminFirstName}</div>
                <div className="text-[10px] text-slate-400">Store Lead</div>
              </div>
            </div>
          </div>
        </header>

        {/* WORKSPACE CANVAS */}
        <main className="flex-1 px-4 sm:px-7 py-6 max-w-[1440px] w-full mx-auto space-y-6">
          {/* OVERVIEW DASHBOARD (Matches Screenshot Layout 1:1) */}
          {activeSection === 'overview' && (
            <div className="space-y-6">
              {/* Hero Greeting & Action Strip */}
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-[10px] font-mono font-semibold uppercase tracking-widest text-slate-400 mb-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#F97316]" />
                    <span className="text-orange-400">LIVE OPERATIONS</span>
                    <span>/</span>
                    <span>{formattedDate}</span>
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                    {greetingText}, {adminFirstName}
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-400 mt-1">
                    Here&apos;s what&apos;s happening across {settings.websiteName} operations today.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleSelectNav('settings')}
                    className="px-3.5 py-2 bg-[#12161F] hover:bg-[#171C27] border border-[#1E2430] rounded-xl text-xs font-semibold text-slate-200 flex items-center gap-2 transition-colors"
                  >
                    <Palette className="w-3.5 h-3.5 text-orange-400" />
                    <span>Customize Website</span>
                  </button>

                  <button
                    type="button"
                    onClick={openAddProductModal}
                    className="px-4 py-2 bg-[#F97316] hover:bg-[#EA580C] text-slate-950 font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-lg shadow-orange-500/20 transition-all active:scale-95"
                  >
                    <Plus className="w-4 h-4 stroke-[2.5]" />
                    <span>Add Product</span>
                  </button>
                </div>
              </div>

              {/* 4-COLUMN KPI CARDS */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {/* KPI 1: Revenue */}
                <div className="p-5 bg-[#12161F] rounded-2xl border border-[#1E2430] hover:border-[#2A3242] transition-colors space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-400">Total Revenue</span>
                    <span className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-400 flex items-center justify-center">
                      <TrendingUp className="w-4 h-4" />
                    </span>
                  </div>
                  <div className="flex items-baseline gap-2.5">
                    <span className="text-2xl sm:text-3xl font-bold text-white tabular-nums tracking-tight">
                      {settings.currencySymbol}{totalRevenue.toLocaleString()}
                    </span>
                    <span className="text-xs font-mono font-semibold text-emerald-400 flex items-center gap-0.5">
                      <ArrowUpRight className="w-3 h-3" />
                      100%
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500">verified checkout total</p>
                </div>

                {/* KPI 2: Orders */}
                <div className="p-5 bg-[#12161F] rounded-2xl border border-[#1E2430] hover:border-[#2A3242] transition-colors space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-400">Total Orders</span>
                    <span className="w-9 h-9 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-400 flex items-center justify-center">
                      <ShoppingCart className="w-4 h-4" />
                    </span>
                  </div>
                  <div className="flex items-baseline gap-2.5">
                    <span className="text-2xl sm:text-3xl font-bold text-white tabular-nums tracking-tight">
                      {totalOrdersCount}
                    </span>
                    <span className="text-xs font-mono font-semibold text-amber-400">
                      {completedOrdersCount} fulfilled
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    {pendingOrders.length > 0 ? `${pendingOrders.length} awaiting dispatch` : 'all dispatches on track'}
                  </p>
                </div>

                {/* KPI 3: Gateways / Channels Online */}
                <div className="p-5 bg-[#12161F] rounded-2xl border border-[#1E2430] hover:border-[#2A3242] transition-colors space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-400">Catalog Live</span>
                    <span className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 flex items-center justify-center">
                      <Package className="w-4 h-4" />
                    </span>
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl sm:text-3xl font-bold text-white tabular-nums tracking-tight">
                      {publishedProductsCount}
                      <span className="text-slate-500 font-normal"> / {products.length}</span>
                    </span>
                    <span className="text-xs font-mono font-semibold text-emerald-400">
                      {featuredProductsCount} featured
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500">across 8 fashion categories</p>
                </div>

                {/* KPI 4: Support Tickets */}
                <div className="p-5 bg-[#12161F] rounded-2xl border border-[#1E2430] hover:border-[#2A3242] transition-colors space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-400">Support Tickets</span>
                    <span className="w-9 h-9 rounded-xl bg-sky-500/10 border border-sky-500/25 text-sky-400 flex items-center justify-center">
                      <LifeBuoy className="w-4 h-4" />
                    </span>
                  </div>
                  <div className="flex items-baseline gap-2.5">
                    <span className="text-2xl sm:text-3xl font-bold text-white tabular-nums tracking-tight">
                      {tickets.length}
                    </span>
                    <span className="text-xs font-mono font-semibold text-emerald-400">
                      {openTickets.length} open
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500">customer & sizing helpdesk</p>
                </div>
              </div>

              {/* 12-COLUMN MIDDLE ROW: Revenue Activity Curve + Gateway Health */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                {/* Left 7 cols: Curved SVG Area Chart */}
                <div className="lg:col-span-7 p-5 sm:p-6 bg-[#12161F] rounded-2xl border border-[#1E2430] flex flex-col justify-between space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h2 className="text-sm font-bold text-white">Store Revenue Activity</h2>
                      <p className="text-xs text-slate-400">Verified sales momentum across checkout channels</p>
                    </div>

                    <select
                      value={chartTimeframe}
                      onChange={(e) => setChartTimeframe(e.target.value as ChartTimeframe)}
                      className="bg-[#0D1017] border border-[#232A38] text-xs text-slate-200 rounded-xl px-3 py-1.5 focus:outline-none focus:border-orange-500 self-start sm:self-auto"
                    >
                      <option value="7d">Last 7 days</option>
                      <option value="30d">Last 30 days</option>
                      <option value="90d">Last 90 days</option>
                    </select>
                  </div>

                  {/* Interactive SVG Smooth Curve */}
                  <div className="relative pt-4">
                    {/* Floating Callout Pill */}
                    <div className="flex justify-end mb-2">
                      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#0D1017] border border-[#262E3D] text-xs shadow-lg">
                        <span className="w-2 h-2 rounded-full bg-[#F97316]" />
                        <span className="font-mono font-bold text-white tabular-nums">
                          {settings.currencySymbol}{activePoint.value.toLocaleString()}
                        </span>
                        <span className="text-slate-400">{activePoint.label}</span>
                      </div>
                    </div>

                    <svg
                      viewBox={`0 0 ${svgChart.width} ${svgChart.height}`}
                      className="w-full h-48 overflow-visible"
                    >
                      <defs>
                        <linearGradient id="amberAreaFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#F97316" stopOpacity="0.32" />
                          <stop offset="100%" stopColor="#F97316" stopOpacity="0.0" />
                        </linearGradient>
                      </defs>

                      {/* Horizontal Dashed Gridlines */}
                      {[0.25, 0.5, 0.75, 1].map((frac, idx) => (
                        <line
                          key={idx}
                          x1={20}
                          x2={svgChart.width - 20}
                          y1={svgChart.height * frac - 12}
                          y2={svgChart.height * frac - 12}
                          stroke="#1E2430"
                          strokeDasharray="4 4"
                          strokeWidth="1"
                        />
                      ))}

                      {/* Area Fill */}
                      <path d={svgChart.areaPath} fill="url(#amberAreaFill)" />

                      {/* Crisp Amber Stroke */}
                      <path
                        d={svgChart.linePath}
                        fill="none"
                        stroke="#F97316"
                        strokeWidth="2.75"
                        strokeLinecap="round"
                      />

                      {/* Interactive Hover Nodes */}
                      {svgChart.coords.map((pt, idx) => {
                        const isSelected = activePoint.label === pt.label;
                        return (
                          <g
                            key={pt.label}
                            onMouseEnter={() => setHoveredPointIdx(idx)}
                            onMouseLeave={() => setHoveredPointIdx(null)}
                            className="cursor-pointer"
                          >
                            <circle cx={pt.x} cy={pt.y} r={14} fill="transparent" />
                            <circle
                              cx={pt.x}
                              cy={pt.y}
                              r={isSelected ? 5 : 3}
                              fill={isSelected ? '#F97316' : '#12161F'}
                              stroke="#F97316"
                              strokeWidth="2"
                            />
                          </g>
                        );
                      })}
                    </svg>

                    {/* X-Axis Labels */}
                    <div className="flex items-center justify-between px-4 pt-1 text-[10px] font-mono text-slate-500">
                      {svgChart.coords.map(pt => (
                        <span key={pt.label}>{pt.label}</span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Right 5 cols: Gateway & Channel Health */}
                <div className="lg:col-span-5 p-5 sm:p-6 bg-[#12161F] rounded-2xl border border-[#1E2430] flex flex-col justify-between space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-sm font-bold text-white">Gateway health</h2>
                      <p className="text-xs text-slate-400">Payment infrastructure & uptime</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleSelectNav('gateways')}
                      className="text-xs font-semibold text-orange-400 hover:text-orange-300"
                    >
                      View all
                    </button>
                  </div>

                  <div className="space-y-3">
                    {gateways.slice(0, 4).map((gw, idx) => {
                      const loadPct = gw.enabled ? [74, 62, 48, 81][idx % 4] : 0;
                      const isHigh = loadPct > 78;
                      return (
                        <div key={gw.id} className="space-y-1.5">
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span className="w-8 h-8 rounded-lg bg-[#171C27] border border-[#242C3B] flex items-center justify-center text-slate-400 shrink-0">
                                <CreditCard className="w-4 h-4" />
                              </span>
                              <div className="min-w-0">
                                <div className="text-xs font-semibold text-white truncate">{gw.name}</div>
                                <div className="text-[11px] font-mono text-slate-500">
                                  {gw.isSandbox ? 'Sandbox' : 'Production'} · {loadPct}% load
                                </div>
                              </div>
                            </div>

                            <span
                              className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded-md border shrink-0 ${
                                !gw.enabled
                                  ? 'bg-slate-800/70 text-slate-400 border-slate-700'
                                  : isHigh
                                  ? 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                                  : 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                              }`}
                            >
                              {!gw.enabled ? 'Disabled' : isHigh ? 'High load' : 'Operational'}
                            </span>
                          </div>

                          <div className="h-1 w-full bg-[#191F2C] rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all ${
                                !gw.enabled
                                  ? 'bg-slate-700'
                                  : isHigh
                                  ? 'bg-amber-400'
                                  : 'bg-emerald-400'
                              }`}
                              style={{ width: `${loadPct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Confirmation Banner (Matches "All core services responding normally") */}
                  <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-center gap-2.5 text-xs text-emerald-300">
                    <Wifi className="w-4 h-4 shrink-0" />
                    <span>
                      {activeGatewaysCount === gateways.length
                        ? 'All checkout gateways responding normally'
                        : `${activeGatewaysCount} of ${gateways.length} payment gateways online`}
                    </span>
                  </div>
                </div>
              </div>

              {/* 12-COLUMN BOTTOM ROW: Orders & Tickets Attention + Active Banners & Promos */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                {/* Left 6 cols: Orders & Tickets needing attention */}
                <div className="lg:col-span-6 p-5 sm:p-6 bg-[#12161F] rounded-2xl border border-[#1E2430] space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-sm font-bold text-white">Orders & tickets queue</h2>
                      <p className="text-xs text-slate-400">
                        Recent transactions & customer requests
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleSelectNav('orders')}
                      className="text-xs font-semibold text-orange-400 hover:text-orange-300 flex items-center gap-1"
                    >
                      <span>Open orders</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="space-y-2.5">
                    {orders.slice(0, 3).map(o => (
                      <div
                        key={o.id}
                        className="p-3.5 bg-[#0D1017] rounded-xl border border-[#1E2430] flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/25 text-amber-400 flex items-center justify-center shrink-0">
                            <ShoppingCart className="w-4 h-4" />
                          </span>
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-white truncate">
                              {o.customerName}{' '}
                              <span className="font-mono text-slate-500 font-normal">· {o.orderNumber}</span>
                            </div>
                            <div className="text-[11px] text-slate-400 truncate">
                              {o.paymentMethod} · {settings.currencySymbol}{o.totalAmount.toLocaleString()}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <span
                            className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded border ${
                              o.status === 'completed'
                                ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                                : 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                            }`}
                          >
                            {o.status}
                          </span>
                          {o.status !== 'completed' && (
                            <button
                              type="button"
                              onClick={() => updateOrderStatus(o.id, 'completed')}
                              title="Mark Completed"
                              className="p-1.5 rounded-lg bg-[#161B26] hover:bg-emerald-500/20 text-slate-400 hover:text-emerald-300 border border-[#252C3B]"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Right 6 cols: Live Banners & Coupons */}
                <div className="lg:col-span-6 p-5 sm:p-6 bg-[#12161F] rounded-2xl border border-[#1E2430] space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-sm font-bold text-white">Live sliders & campaigns</h2>
                      <p className="text-xs text-slate-400">Active storefront banners and promo codes</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleSelectNav('sliders')}
                      className="text-xs font-semibold text-orange-400 hover:text-orange-300"
                    >
                      Manage sliders
                    </button>
                  </div>

                  <div className="space-y-2.5">
                    {sliders.slice(0, 2).map(s => (
                      <div
                        key={s.id}
                        className="p-3.5 bg-[#0D1017] rounded-xl border border-[#1E2430] flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={s.imageUrl}
                            alt={s.title}
                            referrerPolicy="no-referrer"
                            className="w-10 h-10 rounded-lg object-cover border border-[#242C3B] shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-white truncate">{s.title}</div>
                            <div className="text-[11px] text-slate-400 truncate">
                              CTA: {s.buttonText} · Order #{s.order}
                            </div>
                          </div>
                        </div>
                        <span
                          className={`text-[10px] font-mono px-2 py-0.5 rounded border shrink-0 ${
                            s.isActive
                              ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                              : 'bg-slate-800 text-slate-400 border-slate-700'
                          }`}
                        >
                          {s.isActive ? 'Live' : 'Paused'}
                        </span>
                      </div>
                    ))}

                    {coupons.slice(0, 1).map(c => (
                      <div
                        key={c.id}
                        className="p-3.5 bg-[#0D1017] rounded-xl border border-[#1E2430] flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="w-10 h-10 rounded-lg bg-[#F97316]/12 border border-[#F97316]/30 text-orange-400 flex items-center justify-center shrink-0">
                            <Tag className="w-4 h-4" />
                          </span>
                          <div className="min-w-0">
                            <div className="text-xs font-mono font-bold text-white">{c.code}</div>
                            <div className="text-[11px] text-slate-400">
                              {c.discountType === 'percentage'
                                ? `${c.discountValue}% discount`
                                : `${settings.currencySymbol}${c.discountValue} off`}{' '}
                              · Used {c.usedCount} times
                            </div>
                          </div>
                        </div>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-500/30">
                          Promo
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SECTION: WEBSITE DESIGN & CUSTOMIZER STUDIO */}
          {activeSection === 'settings' && (
            <AdminDesignStudio
              settings={settings}
              onSaveSettings={(next) => updateSettings(next)}
              onResetSettings={resetSettings}
              onPreviewStore={() => setCurrentView('home')}
            />
          )}

          {/* SECTION: PRODUCTS */}
          {activeSection === 'products' && (
            <div className="p-6 bg-[#12161F] rounded-2xl border border-[#1E2430] space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-base font-bold text-white">Product Catalog Management</h2>
                  <p className="text-xs text-slate-400">Add, edit pricing, sizes, colors, and publish items.</p>
                </div>
                <div className="flex items-center gap-2.5">
                  <div className="relative w-full sm:w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input
                      type="text"
                      value={searchFilter}
                      onChange={(e) => setSearchFilter(e.target.value)}
                      placeholder="Search name or category..."
                      className="w-full pl-9 pr-3 py-2 bg-[#0D1017] border border-[#1E2430] rounded-xl text-xs text-white focus:outline-none focus:border-orange-500"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={openAddProductModal}
                    className="px-3.5 py-2 bg-[#F97316] hover:bg-[#EA580C] text-slate-950 font-bold text-xs rounded-xl flex items-center gap-1.5 shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add</span>
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                {products
                  .filter(
                    p =>
                      p.name.toLowerCase().includes(searchFilter.toLowerCase()) ||
                      p.category.toLowerCase().includes(searchFilter.toLowerCase())
                  )
                  .map(p => (
                    <div
                      key={p.id}
                      className="p-4 bg-[#0D1017] rounded-xl border border-[#1E2430] flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={p.thumbnailUrl}
                          alt={p.name}
                          className="w-16 h-12 rounded-lg object-cover bg-slate-950 shrink-0 border border-[#1E2430]"
                          referrerPolicy="no-referrer"
                        />
                        <div className="min-w-0">
                          <h4 className="text-sm font-bold text-white truncate">{p.name}</h4>
                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 mt-0.5">
                            <span className="text-orange-400">{p.category}</span>
                            <span>·</span>
                            <span className="font-mono">{p.version}</span>
                            <span>·</span>
                            <span className="font-mono font-bold text-white tabular-nums">
                              {settings.currencySymbol}{p.discountedPrice}
                              {p.regularPrice > p.discountedPrice && (
                                <span className="line-through text-slate-500 font-normal ml-1">
                                  {settings.currencySymbol}{p.regularPrice}
                                </span>
                              )}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => togglePublishProduct(p.id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                            p.published
                              ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                              : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          {p.published ? 'Published' : 'Draft'}
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setEditingProductId(p.id);
                            setProdForm({ ...p });
                            setSizesInput((p.sizes || []).join(', '));
                            setVariationsInput((p.variations || []).map(v => v.name).join(', '));
                            setIsProductModalOpen(true);
                          }}
                          className="p-2 text-slate-400 hover:text-white bg-[#161B26] rounded-lg border border-[#232A38] transition-colors"
                          title="Edit Product"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            if (confirm(`Are you sure you want to delete ${p.name}?`)) {
                              deleteProduct(p.id);
                            }
                          }}
                          className="p-2 text-slate-400 hover:text-rose-400 bg-[#161B26] rounded-lg border border-[#232A38] transition-colors"
                          title="Delete Product"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* SECTION: ORDERS & FULFILLMENT */}
          {activeSection === 'orders' && (
            <div className="p-6 bg-[#12161F] rounded-2xl border border-[#1E2430] space-y-6">
              <div>
                <h2 className="text-base font-bold text-white">All Orders & Automatic Fulfilment Records</h2>
                <p className="text-xs text-slate-400">Real-time audit log of purchases, transaction IDs, and courier status.</p>
              </div>

              <div className="space-y-4">
                {orders.map(order => (
                  <div key={order.id} className="p-5 bg-[#0D1017] rounded-2xl border border-[#1E2430] space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#1E2430] pb-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-sm font-bold text-orange-400">{order.orderNumber}</span>
                          <span className="text-xs font-mono text-slate-400">TRX: {order.transactionId}</span>
                        </div>
                        <p className="text-xs text-slate-300 mt-0.5">
                          Customer: <strong className="text-white">{order.customerName}</strong> ({order.customerEmail} · {order.customerPhone})
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        <select
                          value={order.status}
                          onChange={(e) => updateOrderStatus(order.id, e.target.value as OrderStatus)}
                          className="bg-[#12161F] border border-[#262E3D] text-xs text-white rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-orange-500"
                        >
                          <option value="completed">Completed</option>
                          <option value="processing">Processing</option>
                          <option value="pending">Pending</option>
                          <option value="cancelled">Cancelled</option>
                          <option value="refunded">Refunded</option>
                        </select>
                        <span className="font-mono font-bold text-white text-base tabular-nums">
                          {settings.currencySymbol}{order.totalAmount.toLocaleString()}
                        </span>
                      </div>
                    </div>

                    <div className="text-xs text-slate-300">
                      <span className="text-slate-500 font-mono text-[10px] uppercase">Purchased Items:</span>
                      <ul className="mt-1 space-y-0.5">
                        {order.items.map((it, idx) => (
                          <li key={idx} className="flex justify-between text-slate-300 pl-2">
                            <span>• {it.productName} ({it.version})</span>
                            <span className="font-mono text-slate-400 tabular-nums">
                              {settings.currencySymbol}{it.price}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="pt-2 border-t border-[#1E2430] flex items-center justify-between text-[11px] text-slate-400">
                      <span>Gateway: <strong className="text-white">{order.paymentMethod}</strong></span>
                      <span>Verified: {new Date(order.createdAt).toLocaleString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SECTION: PAYMENT GATEWAYS */}
          {activeSection === 'gateways' && (
            <div className="p-6 bg-[#12161F] rounded-2xl border border-[#1E2430] space-y-6">
              <div>
                <h2 className="text-base font-bold text-white">Bangladesh Payment Gateways Settings</h2>
                <p className="text-xs text-slate-400">Configure bKash, Nagad, Rocket, and SSLCommerz merchant numbers and modes.</p>
              </div>

              <div className="space-y-4">
                {gateways.map(gw => (
                  <div key={gw.id} className="p-5 bg-[#0D1017] rounded-2xl border border-[#1E2430] space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="text-base font-bold text-white font-mono">{gw.name}</span>
                        <span
                          className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold border ${
                            gw.enabled
                              ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                              : 'bg-slate-800 text-slate-500 border-slate-700'
                          }`}
                        >
                          {gw.enabled ? 'ENABLED' : 'DISABLED'}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => updateGateway(gw.id, { isSandbox: !gw.isSandbox })}
                          className={`px-3 py-1 rounded-lg text-xs font-mono font-semibold border ${
                            gw.isSandbox
                              ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                              : 'bg-sky-500/15 text-sky-300 border-sky-500/30'
                          }`}
                        >
                          {gw.isSandbox ? 'Sandbox Mode' : 'Live Production'}
                        </button>
                        <button
                          type="button"
                          onClick={() => updateGateway(gw.id, { enabled: !gw.enabled })}
                          className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                            gw.enabled ? 'bg-rose-500/20 text-rose-300' : 'bg-emerald-500/20 text-emerald-300'
                          }`}
                        >
                          {gw.enabled ? 'Disable' : 'Enable'}
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div>
                        <label className="text-[11px] font-medium text-slate-400 block mb-1">Merchant / Account Number</label>
                        <input
                          type="text"
                          value={gw.accountNumber || ''}
                          onChange={(e) => updateGateway(gw.id, { accountNumber: e.target.value })}
                          className="w-full px-3 py-2 bg-[#12161F] border border-[#1E2430] rounded-xl text-white font-mono focus:outline-none focus:border-orange-500"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-medium text-slate-400 block mb-1">Merchant ID / App ID</label>
                        <input
                          type="text"
                          value={gw.merchantId || ''}
                          onChange={(e) => updateGateway(gw.id, { merchantId: e.target.value })}
                          className="w-full px-3 py-2 bg-[#12161F] border border-[#1E2430] rounded-xl text-white font-mono focus:outline-none focus:border-orange-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-[11px] font-medium text-slate-400 block mb-1">Customer Instructions</label>
                      <input
                        type="text"
                        value={gw.instructions || ''}
                        onChange={(e) => updateGateway(gw.id, { instructions: e.target.value })}
                        className="w-full px-3 py-2 bg-[#12161F] border border-[#1E2430] rounded-xl text-xs text-white focus:outline-none focus:border-orange-500"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SECTION: NOTICES */}
          {activeSection === 'notices' && (
            <div className="p-6 bg-[#12161F] rounded-2xl border border-[#1E2430] space-y-6">
              <div>
                <h2 className="text-base font-bold text-white">Dynamic Notice Board Management</h2>
                <p className="text-xs text-slate-400">Add unlimited top alert banners, customize colors, or toggle off.</p>
              </div>

              <div className="p-5 bg-[#0D1017] rounded-2xl border border-[#1E2430] space-y-3">
                <h4 className="text-xs font-bold text-white uppercase">Add New Public Notice</h4>
                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="text"
                    value={newNoticeText}
                    onChange={(e) => setNewNoticeText(e.target.value)}
                    placeholder="Enter urgent promotional or shipping notice..."
                    className="flex-1 px-3 py-2 bg-[#12161F] border border-[#1E2430] rounded-xl text-xs text-white focus:outline-none focus:border-orange-500"
                  />
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={newNoticeBg}
                      onChange={(e) => setNewNoticeBg(e.target.value)}
                      title="Background Color"
                      className="w-9 h-9 rounded-lg bg-transparent cursor-pointer"
                    />
                    <input
                      type="color"
                      value={newNoticeColor}
                      onChange={(e) => setNewNoticeColor(e.target.value)}
                      title="Text Color"
                      className="w-9 h-9 rounded-lg bg-transparent cursor-pointer"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!newNoticeText) return;
                        addNotice({
                          text: newNoticeText,
                          backgroundColor: newNoticeBg,
                          textColor: newNoticeColor,
                          isActive: true,
                          order: notices.length + 1,
                        });
                        setNewNoticeText('');
                      }}
                      className="px-4 py-2 bg-[#F97316] hover:bg-[#EA580C] text-slate-950 font-bold text-xs rounded-xl"
                    >
                      Publish Notice
                    </button>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                {notices.map(n => (
                  <div key={n.id} className="p-4 bg-[#0D1017] rounded-xl border border-[#1E2430] flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className="w-4 h-4 rounded-full shrink-0 border border-white/20" style={{ backgroundColor: n.backgroundColor }} />
                      <p className="text-xs truncate" style={{ color: n.textColor }}>{n.text}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => updateNotice(n.id, { isActive: !n.isActive })}
                        className={`px-2.5 py-1 rounded text-[10px] font-semibold ${
                          n.isActive ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800 text-slate-500'
                        }`}
                      >
                        {n.isActive ? 'Active' : 'Disabled'}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteNotice(n.id)}
                        className="p-1 text-slate-400 hover:text-rose-400"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SECTION: SLIDERS */}
          {activeSection === 'sliders' && (
            <div className="p-6 bg-[#12161F] rounded-2xl border border-[#1E2430] space-y-6">
              <div>
                <h2 className="text-base font-bold text-white">Hero Banner Slideshow</h2>
                <p className="text-xs text-slate-400">
                  Upload online-hosted banner images or paste direct https:// URLs for your storefront hero slider.
                </p>
              </div>

              <div className="p-5 bg-[#0D1017] rounded-2xl border border-[#1E2430] space-y-4">
                <h4 className="text-xs font-bold text-white uppercase">Add New Slide</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={newSliderTitle}
                    onChange={(e) => setNewSliderTitle(e.target.value)}
                    placeholder="Headline (e.g. Winter Flash Sale 40% Off)"
                    className="px-3 py-2 bg-[#12161F] border border-[#1E2430] rounded-xl text-xs text-white focus:outline-none focus:border-orange-500"
                  />
                  <input
                    type="text"
                    value={newSliderSub}
                    onChange={(e) => setNewSliderSub(e.target.value)}
                    placeholder="Short subtitle"
                    className="px-3 py-2 bg-[#12161F] border border-[#1E2430] rounded-xl text-xs text-white focus:outline-none focus:border-orange-500"
                  />
                  <input
                    type="text"
                    value={newSliderBadge}
                    onChange={(e) => setNewSliderBadge(e.target.value)}
                    placeholder="Badge label (e.g. NEW SEASON 2026)"
                    className="px-3 py-2 bg-[#12161F] border border-[#1E2430] rounded-xl text-xs text-white focus:outline-none focus:border-orange-500"
                  />
                  <input
                    type="text"
                    value={newSliderBtn}
                    onChange={(e) => setNewSliderBtn(e.target.value)}
                    placeholder="Button text (e.g. View Collection)"
                    className="px-3 py-2 bg-[#12161F] border border-[#1E2430] rounded-xl text-xs text-white focus:outline-none focus:border-orange-500"
                  />
                </div>

                <input
                  type="text"
                  value={newSliderUrl}
                  onChange={(e) => setNewSliderUrl(e.target.value)}
                  placeholder="Destination (#products or #product-detail-prod-1)"
                  className="w-full px-3 py-2 bg-[#12161F] border border-[#1E2430] rounded-xl text-xs text-white font-mono focus:outline-none focus:border-orange-500"
                />

                <OnlineImageField
                  label="New Slide Banner Image (Online Hosted)"
                  value={newSliderImg}
                  onChange={(nextUrl) => setNewSliderImg(nextUrl)}
                  folder="sliders"
                  previewShape="landscape"
                  fallbackPreview={defaultHeroImg}
                  helperText="Upload a widescreen banner image online or paste any https:// hosted image link."
                  onReset={() => setNewSliderImg(defaultHeroImg)}
                />

                <button
                  type="button"
                  onClick={() => {
                    if (!newSliderTitle.trim()) return;
                    addSlider({
                      title: newSliderTitle.trim(),
                      subtitle: newSliderSub.trim(),
                      badge: newSliderBadge.trim() || 'NEW SEASON',
                      destinationUrl: newSliderUrl.trim() || '#products',
                      imageUrl: newSliderImg.trim() || defaultHeroImg,
                      buttonText: newSliderBtn.trim() || 'View Collection',
                      isActive: true,
                      order: sliders.length + 1,
                    });
                    setNewSliderTitle('');
                    setNewSliderSub('');
                    setNewSliderImg(defaultHeroImg);
                  }}
                  className="px-4 py-2 bg-[#F97316] hover:bg-[#EA580C] text-slate-950 font-bold text-xs rounded-xl"
                >
                  Add Slide to Deck
                </button>
              </div>

              <div className="space-y-3">
                {sliders.map(s => {
                  const isEditing = editingSliderId === s.id;
                  return (
                    <div key={s.id} className="p-4 bg-[#0D1017] rounded-xl border border-[#1E2430] space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={s.imageUrl}
                            alt={s.title}
                            referrerPolicy="no-referrer"
                            className="w-20 h-12 rounded-lg object-cover bg-slate-950 border border-[#242C3B] shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <h4 className="text-xs font-bold text-white truncate">{s.title}</h4>
                            <p className="text-[11px] text-slate-400 truncate">{s.subtitle}</p>
                            <p className="text-[10px] font-mono text-slate-500 truncate mt-0.5">
                              {s.imageUrl}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              if (isEditing) {
                                setEditingSliderId(null);
                              } else {
                                setEditingSliderId(s.id);
                                setEditSliderForm({ ...s });
                              }
                            }}
                            className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border flex items-center gap-1 transition-colors ${
                              isEditing
                                ? 'bg-[#F97316]/20 text-orange-300 border-[#F97316]/40'
                                : 'bg-[#161B26] text-slate-300 hover:text-white border-[#232A38]'
                            }`}
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>{isEditing ? 'Close' : 'Edit Image / Text'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => updateSlider(s.id, { isActive: !s.isActive })}
                            className={`px-2.5 py-1.5 rounded-lg text-[10px] font-semibold ${
                              s.isActive ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800 text-slate-500'
                            }`}
                          >
                            {s.isActive ? 'Active' : 'Disabled'}
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteSlider(s.id)}
                            className="p-1.5 text-slate-400 hover:text-rose-400"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {isEditing && (
                        <div className="pt-3 border-t border-[#1E2430] space-y-3">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="text-[11px] text-slate-400 block mb-1">Slide Headline</label>
                              <input
                                type="text"
                                value={editSliderForm.title || ''}
                                onChange={(e) => setEditSliderForm(prev => ({ ...prev, title: e.target.value }))}
                                className="w-full px-3 py-2 bg-[#12161F] border border-[#1E2430] rounded-xl text-xs text-white focus:outline-none focus:border-orange-500"
                              />
                            </div>
                            <div>
                              <label className="text-[11px] text-slate-400 block mb-1">Badge Label</label>
                              <input
                                type="text"
                                value={editSliderForm.badge || ''}
                                onChange={(e) => setEditSliderForm(prev => ({ ...prev, badge: e.target.value }))}
                                className="w-full px-3 py-2 bg-[#12161F] border border-[#1E2430] rounded-xl text-xs text-white focus:outline-none focus:border-orange-500"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="text-[11px] text-slate-400 block mb-1">Slide Subtitle</label>
                            <input
                              type="text"
                              value={editSliderForm.subtitle || ''}
                              onChange={(e) => setEditSliderForm(prev => ({ ...prev, subtitle: e.target.value }))}
                              className="w-full px-3 py-2 bg-[#12161F] border border-[#1E2430] rounded-xl text-xs text-white focus:outline-none focus:border-orange-500"
                            />
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="text-[11px] text-slate-400 block mb-1">Button Text</label>
                              <input
                                type="text"
                                value={editSliderForm.buttonText || ''}
                                onChange={(e) => setEditSliderForm(prev => ({ ...prev, buttonText: e.target.value }))}
                                className="w-full px-3 py-2 bg-[#12161F] border border-[#1E2430] rounded-xl text-xs text-white focus:outline-none focus:border-orange-500"
                              />
                            </div>
                            <div>
                              <label className="text-[11px] text-slate-400 block mb-1">Destination Link</label>
                              <input
                                type="text"
                                value={editSliderForm.destinationUrl || ''}
                                onChange={(e) => setEditSliderForm(prev => ({ ...prev, destinationUrl: e.target.value }))}
                                className="w-full px-3 py-2 bg-[#12161F] border border-[#1E2430] rounded-xl text-xs text-white font-mono focus:outline-none focus:border-orange-500"
                              />
                            </div>
                          </div>

                          <OnlineImageField
                            label="Slide Banner Image (Online Hosted)"
                            value={editSliderForm.imageUrl || ''}
                            onChange={(nextUrl) => setEditSliderForm(prev => ({ ...prev, imageUrl: nextUrl }))}
                            folder="sliders"
                            previewShape="landscape"
                            fallbackPreview={defaultHeroImg}
                            helperText="Upload a new banner image online or paste a hosted https:// URL."
                            onReset={() => setEditSliderForm(prev => ({ ...prev, imageUrl: defaultHeroImg }))}
                          />

                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setEditingSliderId(null)}
                              className="px-3.5 py-2 bg-[#161B26] text-slate-300 text-xs font-semibold rounded-xl"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                updateSlider(s.id, {
                                  title: editSliderForm.title || s.title,
                                  subtitle: editSliderForm.subtitle ?? s.subtitle,
                                  badge: editSliderForm.badge || s.badge,
                                  buttonText: editSliderForm.buttonText || s.buttonText,
                                  destinationUrl: editSliderForm.destinationUrl || s.destinationUrl,
                                  imageUrl: editSliderForm.imageUrl || s.imageUrl,
                                });
                                setEditingSliderId(null);
                              }}
                              className="px-4 py-2 bg-[#F97316] hover:bg-[#EA580C] text-slate-950 font-bold text-xs rounded-xl"
                            >
                              Save Slide Changes
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* SECTION: COUPONS */}
          {activeSection === 'coupons' && (
            <div className="p-6 bg-[#12161F] rounded-2xl border border-[#1E2430] space-y-6">
              <div>
                <h2 className="text-base font-bold text-white">Promotional Discount Coupons</h2>
                <p className="text-xs text-slate-400">Configure percentage and fixed-price promotional vouchers.</p>
              </div>

              <div className="p-5 bg-[#0D1017] rounded-2xl border border-[#1E2430] space-y-3">
                <h4 className="text-xs font-bold text-white uppercase">Generate Discount Code</h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <input
                    type="text"
                    value={newCouponCode}
                    onChange={(e) => setNewCouponCode(e.target.value)}
                    placeholder="Code (e.g. FLASH25)"
                    className="px-3 py-2 bg-[#12161F] border border-[#1E2430] rounded-xl text-xs text-white uppercase font-mono focus:outline-none focus:border-orange-500"
                  />
                  <select
                    value={newCouponType}
                    onChange={(e) => setNewCouponType(e.target.value as 'percentage' | 'fixed')}
                    className="px-3 py-2 bg-[#12161F] border border-[#1E2430] rounded-xl text-xs text-white"
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed ({settings.currencySymbol})</option>
                  </select>
                  <input
                    type="number"
                    value={newCouponVal}
                    onChange={(e) => setNewCouponVal(Number(e.target.value))}
                    placeholder="Value"
                    className="px-3 py-2 bg-[#12161F] border border-[#1E2430] rounded-xl text-xs text-white font-mono"
                  />
                  <input
                    type="number"
                    value={newCouponMin}
                    onChange={(e) => setNewCouponMin(Number(e.target.value))}
                    placeholder="Min Spend"
                    className="px-3 py-2 bg-[#12161F] border border-[#1E2430] rounded-xl text-xs text-white font-mono"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (!newCouponCode) return;
                    addCoupon({
                      code: newCouponCode.toUpperCase(),
                      discountType: newCouponType,
                      discountValue: newCouponVal,
                      minSpend: newCouponMin,
                      maxUses: 100,
                      usedCount: 0,
                      expiresAt: '2026-12-31',
                      isActive: true,
                    });
                    setNewCouponCode('');
                  }}
                  className="px-4 py-2 bg-[#F97316] hover:bg-[#EA580C] text-slate-950 font-bold text-xs rounded-xl"
                >
                  Create Promotional Code
                </button>
              </div>

              <div className="space-y-2">
                {coupons.map(c => (
                  <div key={c.id} className="p-4 bg-[#0D1017] rounded-xl border border-[#1E2430] flex items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-orange-300 text-sm">{c.code}</span>
                        <span className="text-xs text-slate-300">
                          {c.discountType === 'percentage'
                            ? `${c.discountValue}% OFF`
                            : `${settings.currencySymbol}${c.discountValue} OFF`}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400">
                        Min Spend: {settings.currencySymbol}{c.minSpend} · Used {c.usedCount} times
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => updateCoupon(c.id, { isActive: !c.isActive })}
                        className={`px-2.5 py-1 rounded text-[10px] font-semibold ${
                          c.isActive ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800 text-slate-500'
                        }`}
                      >
                        {c.isActive ? 'Active' : 'Disabled'}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteCoupon(c.id)}
                        className="p-1 text-slate-400 hover:text-rose-400"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SECTION: SUPPORT TICKETS */}
          {activeSection === 'tickets' && (
            <div className="p-6 bg-[#12161F] rounded-2xl border border-[#1E2430] space-y-6">
              <div>
                <h2 className="text-base font-bold text-white">Customer Support Desk</h2>
                <p className="text-xs text-slate-400">Reply to customer inquiries and update ticket status.</p>
              </div>

              <div className="space-y-4">
                {tickets.map(t => (
                  <div key={t.id} className="p-5 bg-[#0D1017] rounded-2xl border border-[#1E2430] space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#1E2430] pb-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-white text-sm">{t.subject}</span>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#181D29] text-slate-300">
                            {t.ticketNumber}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400">
                          Customer: <strong className="text-white">{t.userName}</strong> ({t.userEmail}) · Dept: {t.department}
                        </p>
                      </div>

                      <select
                        value={t.status}
                        onChange={(e) => updateTicketStatus(t.id, e.target.value as typeof t.status)}
                        className="bg-[#12161F] border border-[#262E3D] text-xs text-white rounded-lg px-2.5 py-1"
                      >
                        <option value="open">Open</option>
                        <option value="in_progress">In Progress</option>
                        <option value="answered">Answered</option>
                        <option value="closed">Closed</option>
                      </select>
                    </div>

                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {t.messages.map(m => (
                        <div
                          key={m.id}
                          className={`p-2.5 rounded-xl text-xs ${
                            m.sender === 'support'
                              ? 'bg-[#F97316]/10 border border-[#F97316]/25'
                              : 'bg-[#12161F] border border-[#1E2430]'
                          }`}
                        >
                          <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                            <strong className={m.sender === 'support' ? 'text-orange-400' : 'text-slate-300'}>
                              {m.senderName}
                            </strong>
                            <span>{new Date(m.timestamp).toLocaleTimeString()}</span>
                          </div>
                          <p className="text-slate-300">{m.text}</p>
                        </div>
                      ))}
                    </div>

                    <div className="flex gap-2 pt-2 border-t border-[#1E2430]">
                      <input
                        type="text"
                        value={adminTicketReply[t.id] || ''}
                        onChange={(e) => setAdminTicketReply(prev => ({ ...prev, [t.id]: e.target.value }))}
                        placeholder="Type official staff reply..."
                        className="flex-1 px-3 py-2 bg-[#12161F] border border-[#1E2430] rounded-xl text-xs text-white focus:outline-none focus:border-orange-500"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const reply = adminTicketReply[t.id];
                          if (!reply) return;
                          replyTicket(t.id, reply);
                          setAdminTicketReply(prev => ({ ...prev, [t.id]: '' }));
                        }}
                        className="px-4 py-2 bg-[#F97316] hover:bg-[#EA580C] text-slate-950 font-bold text-xs rounded-xl"
                      >
                        Send Staff Reply
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SECTION: AUDIT LOGS */}
          {activeSection === 'logs' && (
            <div className="p-6 bg-[#12161F] rounded-2xl border border-[#1E2430] space-y-4">
              <div>
                <h2 className="text-base font-bold text-white">System & Administrative Audit Logs</h2>
                <p className="text-xs text-slate-400">Activity history across catalog, orders, and site theme changes.</p>
              </div>

              <div className="overflow-x-auto rounded-xl border border-[#1E2430]">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#0D1017] text-slate-400 font-mono text-[10px] uppercase border-b border-[#1E2430]">
                    <tr>
                      <th className="p-3">Action</th>
                      <th className="p-3">Details</th>
                      <th className="p-3">Actor</th>
                      <th className="p-3">IP Address</th>
                      <th className="p-3">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1E2430] bg-[#12161F] font-mono text-xs">
                    {activityLogs.map(log => (
                      <tr key={log.id} className="hover:bg-[#171C27]">
                        <td className="p-3 font-bold text-orange-400 font-sans">{log.action}</td>
                        <td className="p-3 text-slate-300 font-sans">{log.details}</td>
                        <td className="p-3 text-amber-300">{log.adminName}</td>
                        <td className="p-3 text-slate-400">{log.ipAddress}</td>
                        <td className="p-3 text-slate-500">{log.timestamp}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* QUICK SEARCH COMMAND PALETTE (⌘K) */}
      {quickSearchOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 p-4">
          <div
            onClick={() => setQuickSearchOpen(false)}
            className="fixed inset-0 bg-black/75 backdrop-blur-xs"
          />
          <div className="relative w-full max-w-lg bg-[#12161F] border border-[#262E3D] rounded-2xl shadow-2xl overflow-hidden z-10">
            <div className="flex items-center gap-2.5 px-4 py-3 border-b border-[#1E2430]">
              <Search className="w-4 h-4 text-orange-400 shrink-0" />
              <input
                type="text"
                autoFocus
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
                placeholder="Jump to overview, site designer, product, orders..."
                className="flex-1 bg-transparent text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setQuickSearchOpen(false)}
                className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#181D29] text-slate-400"
              >
                ESC
              </button>
            </div>
            <div className="p-2 max-h-80 overflow-y-auto space-y-1">
              {quickMatches.map(item => (
                <button
                  key={item.id}
                  type="button"
                  onClick={item.action}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-[#181D29] text-left transition-colors"
                >
                  <div>
                    <div className="text-xs font-semibold text-white">{item.title}</div>
                    <div className="text-[11px] text-slate-400">{item.subtitle}</div>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#F97316]/15 text-orange-300">
                    {item.badge}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* PRODUCT CREATE / EDIT MODAL */}
      {isProductModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div onClick={() => setIsProductModalOpen(false)} className="fixed inset-0 bg-black/85 backdrop-blur-md" />
          <div className="relative w-full max-w-3xl bg-[#0D1017] border border-[#262E3D] rounded-3xl shadow-2xl overflow-hidden my-auto z-10 flex flex-col max-h-[90vh]">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#1E2430] bg-[#12161F]">
              <h3 className="font-bold text-white text-base">
                {editingProductId ? 'Edit Fashion Product' : 'Add New Fashion Product'}
              </h3>
              <button
                type="button"
                onClick={() => setIsProductModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-[#1A202E]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="p-6 overflow-y-auto space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-slate-400 font-medium block mb-1">Product Title</label>
                  <input
                    type="text"
                    required
                    value={prodForm.name}
                    onChange={(e) => setProdForm(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="e.g. Oversized Heavyweight Street Hoodie"
                    className="w-full px-3 py-2 bg-[#12161F] border border-[#1E2430] rounded-xl text-white focus:outline-none focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="text-slate-400 font-medium block mb-1">Fashion Category</label>
                  <select
                    value={prodForm.category}
                    onChange={(e) => setProdForm(prev => ({ ...prev, category: e.target.value as ProductCategory }))}
                    className="w-full px-3 py-2 bg-[#12161F] border border-[#1E2430] rounded-xl text-white focus:outline-none"
                  >
                    <option value="Men's Streetwear">Men&apos;s Streetwear</option>
                    <option value="Women's Ethnic & Western">Women&apos;s Ethnic &amp; Western</option>
                    <option value="Sneakers & Footwear">Sneakers &amp; Footwear</option>
                    <option value="Watches & Eyewear">Watches &amp; Eyewear</option>
                    <option value="Bags & Accessories">Bags &amp; Accessories</option>
                    <option value="Winter Jackets & Hoodies">Winter Jackets &amp; Hoodies</option>
                    <option value="Formal & Blazers">Formal &amp; Blazers</option>
                    <option value="Unisex Activewear">Unisex Activewear</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="text-slate-400 font-medium block mb-1">Regular Price ({settings.currencySymbol})</label>
                  <input
                    type="number"
                    value={prodForm.regularPrice}
                    onChange={(e) => setProdForm(prev => ({ ...prev, regularPrice: Number(e.target.value) }))}
                    className="w-full px-3 py-2 bg-[#12161F] border border-[#1E2430] rounded-xl text-white font-mono"
                  />
                </div>
                <div>
                  <label className="text-slate-400 font-medium block mb-1">Offer Price ({settings.currencySymbol})</label>
                  <input
                    type="number"
                    value={prodForm.discountedPrice}
                    onChange={(e) => setProdForm(prev => ({ ...prev, discountedPrice: Number(e.target.value) }))}
                    className="w-full px-3 py-2 bg-[#12161F] border border-[#1E2430] rounded-xl text-white font-mono"
                  />
                </div>
                <div>
                  <label className="text-slate-400 font-medium block mb-1">Size Badge</label>
                  <input
                    type="text"
                    value={prodForm.version}
                    onChange={(e) => setProdForm(prev => ({ ...prev, version: e.target.value }))}
                    className="w-full px-3 py-2 bg-[#12161F] border border-[#1E2430] rounded-xl text-white font-mono"
                  />
                </div>
                <div>
                  <label className="text-slate-400 font-medium block mb-1">Voucher Limit</label>
                  <input
                    type="number"
                    value={prodForm.downloadLimit}
                    onChange={(e) => setProdForm(prev => ({ ...prev, downloadLimit: Number(e.target.value) }))}
                    className="w-full px-3 py-2 bg-[#12161F] border border-[#1E2430] rounded-xl text-white font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 font-medium block mb-1">Selectable Sizes (comma separated)</label>
                  <input
                    type="text"
                    value={sizesInput}
                    onChange={(e) => setSizesInput(e.target.value)}
                    placeholder="e.g. S, M, L, XL"
                    className="w-full px-3 py-2 bg-[#12161F] border border-[#1E2430] rounded-xl text-white font-mono"
                  />
                </div>
                <div>
                  <label className="text-slate-400 font-medium block mb-1">Colors / Variations (comma separated)</label>
                  <input
                    type="text"
                    value={variationsInput}
                    onChange={(e) => setVariationsInput(e.target.value)}
                    placeholder="e.g. Charcoal Noir, Storm Olive"
                    className="w-full px-3 py-2 bg-[#12161F] border border-[#1E2430] rounded-xl text-white"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-400 font-medium block mb-1">Short Description</label>
                <input
                  type="text"
                  value={prodForm.shortDescription}
                  onChange={(e) => setProdForm(prev => ({ ...prev, shortDescription: e.target.value }))}
                  className="w-full px-3 py-2 bg-[#12161F] border border-[#1E2430] rounded-xl text-white"
                />
              </div>

              <div>
                <label className="text-slate-400 font-medium block mb-1">Fabric, Styling &amp; Fit Description</label>
                <textarea
                  rows={4}
                  value={prodForm.detailedDescription}
                  onChange={(e) => setProdForm(prev => ({ ...prev, detailedDescription: e.target.value }))}
                  className="w-full px-3 py-2 bg-[#12161F] border border-[#1E2430] rounded-xl text-white"
                />
              </div>

              <OnlineImageField
                label="Main Product Thumbnail (Online Hosted)"
                value={prodForm.thumbnailUrl || ''}
                onChange={(nextUrl) =>
                  setProdForm((prev) => {
                    const existingGallery = prev.galleryImages || [];
                    const updatedGallery = nextUrl
                      ? Array.from(new Set([nextUrl, ...existingGallery])).slice(0, 12)
                      : existingGallery;
                    return {
                      ...prev,
                      thumbnailUrl: nextUrl,
                      galleryImages: updatedGallery,
                    };
                  })
                }
                folder="products"
                previewShape="landscape"
                fallbackPreview={defaultHoodieImg}
                helperText="Upload a product photo online or paste any https:// hosted image link."
                onReset={() => setProdForm((prev) => ({ ...prev, thumbnailUrl: defaultHoodieImg }))}
              />

              <OnlineGalleryManager
                images={prodForm.galleryImages || []}
                primaryThumbnail={prodForm.thumbnailUrl || defaultHoodieImg}
                onChangeImages={(nextImages) =>
                  setProdForm((prev) => ({ ...prev, galleryImages: nextImages }))
                }
                onSetPrimary={(url) =>
                  setProdForm((prev) => ({ ...prev, thumbnailUrl: url }))
                }
              />

              <div>
                <label className="text-slate-400 font-medium block mb-1">Lookbook / Video Preview URL (Optional)</label>
                <input
                  type="text"
                  value={prodForm.demoUrl || ''}
                  onChange={(e) => setProdForm(prev => ({ ...prev, demoUrl: e.target.value }))}
                  placeholder="https://..."
                  className="w-full px-3 py-2 bg-[#12161F] border border-[#1E2430] rounded-xl text-white"
                />
              </div>

              <div className="flex items-center gap-6 pt-2">
                <label className="flex items-center gap-2 text-white cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={prodForm.featured}
                    onChange={(e) => setProdForm(prev => ({ ...prev, featured: e.target.checked }))}
                    className="rounded accent-orange-500"
                  />
                  <span>Mark as Featured</span>
                </label>
                <label className="flex items-center gap-2 text-white cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={prodForm.published}
                    onChange={(e) => setProdForm(prev => ({ ...prev, published: e.target.checked }))}
                    className="rounded accent-orange-500"
                  />
                  <span>Publish Immediately</span>
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-[#1E2430]">
                <button
                  type="button"
                  onClick={() => setIsProductModalOpen(false)}
                  className="px-4 py-2 bg-[#181D29] text-slate-300 font-semibold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-[#F97316] hover:bg-[#EA580C] text-slate-950 font-bold rounded-xl"
                >
                  {editingProductId ? 'Update Product' : 'Add to Catalog'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
