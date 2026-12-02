import { 
  Product, 
  Notice, 
  SliderItem, 
  WebsiteSettings, 
  PaymentGatewayConfig, 
  Coupon,
  Order,
  PurchasedProduct,
  SupportTicket,
  AdminActivityLog,
  User
} from '../types';

import IMG_HERO from '../assets/images/fashion_hero_lookbook_1795623236431.jpg';
import IMG_HOODIE from '../assets/images/mens_streetwear_hoodie_1795623236641.jpg';
import IMG_WOMENS from '../assets/images/womens_designer_fashion_1795623237199.jpg';
import IMG_SNEAKERS from '../assets/images/urban_chunky_sneakers_1795623238200.jpg';
import IMG_WATCH from '../assets/images/luxury_watch_accessories_1795623237867.jpg';

export const INITIAL_SETTINGS: WebsiteSettings = {
  websiteName: 'YAM Fashion',
  websiteDescription: 'Curated modern fashion e-commerce store featuring trending streetwear, luxury ethnic & western apparel, limited-edition sneakers, watches, and accessories with fast doorstep delivery.',
  logoText: 'YAM',
  logoSubtext: 'FASHION STORE',
  logoUrl: '/assets/aistudio/Tech_Web_World_Esports_Emblem_755857cc.png',
  showLogoImage: true,
  faviconUrl: '/favicon.ico',
  primaryColor: '#4f46e5', // vibrant indigo
  secondaryColor: '#0f172a', // deep navy
  accentColor: '#06b6d4', // cyan
  backgroundColor: '#080d1a',
  surfaceColor: '#0f172a',
  textColor: '#f1f5f9',
  fontFamily: 'Plus Jakarta Sans',
  cardRadius: 'rounded',
  gridColumns: 4,
  activeThemePreset: 'obsidian-indigo',
  currencySymbol: '৳',
  currencyCode: 'BDT',
  exchangeRate: 120,
  maintenanceMode: false,
  whatsappNumber: '01915985602',
  contactEmail: 'arafatmazumder304@gmail.com',
  facebookUrl: 'https://www.facebook.com/arafatmazumder0.2',
  telegramUrl: 'https://t.me/yamfashionstore',
  youtubeUrl: 'https://youtube.com/@yamfashionstore',
  copyrightText: '© 2026 YAM Fashion Store. All rights reserved. Crafted for modern style & everyday confidence.',
  noticeBoardEnabled: true,
  heroEnabled: true,
  quickChannelsEnabled: true,
  featuredSectionEnabled: true,
  featuredSectionSubtitle: 'Explore limited drops, curated seasonal looks & express nationwide delivery.',
  footerEnabled: true,
  sliderAutoplaySpeed: 5000,
  sliderTransition: 'slide',
  featuredSectionTitle: 'Trending Fashion & Curated Apparel',
  footerDescription: 'YAM Fashion is your trusted destination for trending streetwear, designer ethnic wear, chunky sneakers, watches, and luxury accessories across Bangladesh with express 24-48h doorstep delivery.',
  footerNoticeHeadline: 'কোন সমস্যায় পড়লে হোয়াটসঅ্যাপ এ যোগাযোগ করবেন। তাহলে দ্রুত সমাধান পেয়ে যাবেন।',
  footerNoticeBody: 'সাইজ, কালার বা ডেলিভারি সংক্রান্ত যেকোনো প্রয়োজনে হোয়াটসঅ্যাপ এ যোগাযোগ করবেন। তাহলে দ্রুত সমাধান পেয়ে যাবেন।',
  footerSupportHours: 'সকাল ৮টা থেকে রাত ১২টা',
  heroQuickTagline: 'সারা দেশে ২৪-৪৮ ঘণ্টায় হোম ডেলিভারি',
  heroMockupTitle: 'EXPRESS FASHION DELIVERY',
  heroMockupSubtext: 'ট্রেন্ডিং স্ট্রিটওয়্যার, কুর্তি, স্নিকার্স ও ঘড়ি — ১০০% অরিজিনাল কোয়ালিটি গ্যারান্টি',
};

export const INITIAL_NOTICES: Notice[] = [
  {
    id: 'notice-1',
    text: 'নতুন কালেকশন অফার: সারা বাংলাদেশে ২৪-৪৮ ঘণ্টায় এক্সপ্রেস হোম ডেলিভারি ও ৭ দিনের সহজ সাইজ এক্সচেঞ্জ সুবিধা! bKash, Nagad, Rocket ও কার্ডে অর্ডার কনফার্ম হলেই সাথে সাথে ট্র্যাকিং ও এক্সচেঞ্জ ভাউচার কোড পেয়ে যাবেন। হেল্পলাইন: 01915985602',
    linkText: 'Shop Trending',
    linkUrl: '#products',
    backgroundColor: '#0f172a',
    textColor: '#e2e8f0',
    isActive: true,
    order: 1,
  },
  {
    id: 'notice-2',
    text: '🔥 TREND DROP 2026: Get flat 15% OFF on Streetwear Hoodies, Urban Sneakers & Watches! Apply promo code: TREND15 at checkout.',
    linkText: 'Shop Now',
    linkUrl: '#products',
    backgroundColor: '#0f172a',
    textColor: '#818cf8',
    isActive: true,
    order: 2,
  }
];

export const INITIAL_SLIDERS: SliderItem[] = [
  {
    id: 'slider-1',
    title: 'Autumn-Winter 2026 Streetwear & Tailored Lookbook',
    subtitle: 'Architectural silhouettes, heavyweight acid-wash fleece, belted wool coats, and structured urban essentials crafted for modern wardrobes.',
    badge: 'NEW SEASON 2026',
    imageUrl: IMG_HERO,
    destinationUrl: '#products',
    buttonText: 'Shop New Arrivals',
    isActive: true,
    order: 1,
  },
  {
    id: 'slider-2',
    title: 'Royal Festive Ethnic & Designer Handbags',
    subtitle: 'Handcrafted emerald silk-blend kurtis paired with quilted gold-chain leather crossbody bags for effortless elegance.',
    badge: 'TRENDING NOW',
    imageUrl: IMG_WOMENS,
    destinationUrl: '#product-detail-prod-2',
    buttonText: 'Explore Women Edit',
    isActive: true,
    order: 2,
  },
  {
    id: 'slider-3',
    title: 'Limited-Drop Chunky Sneakers & Matte Watches',
    subtitle: 'Sculpted dual-density soles, breathable mesh uppers, and 100M stainless steel chronographs engineered for daily comfort.',
    badge: 'BEST SELLER',
    imageUrl: IMG_SNEAKERS,
    destinationUrl: '#product-detail-prod-3',
    buttonText: 'View Footwear Drop',
    isActive: true,
    order: 3,
  }
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-1',
    name: 'Noir Acid-Wash Oversized Hoodie & Leather Varsity Jacket',
    slug: 'noir-acid-wash-hoodie-varsity-jacket',
    category: 'Winter Jackets & Hoodies',
    shortDescription: 'Heavyweight 480 GSM brushed fleece hoodie layered with supple matte pebble-leather varsity outerwear.',
    detailedDescription: 'Engineered for elevated street style, this signature layered outerwear piece combines a vintage charcoal acid-wash 480 GSM organic cotton hoodie with a tailored full-grain faux leather varsity shell. Features custom matte gunmetal snap buttons, striped rib-knit cuffs, and dual welt pockets.',
    regularPrice: 3800,
    discountedPrice: 2850,
    featured: true,
    bestSeller: true,
    published: true,
    version: 'M · L · XL · XXL',
    sizes: ['M', 'L', 'XL', 'XXL'],
    variations: [
      { name: 'Charcoal Noir', colorHex: '#27272a', stockStatus: 'In Stock' },
      { name: 'Slate Graphite', colorHex: '#475569', priceDelta: 150, stockStatus: 'In Stock' },
      { name: 'Midnight Jet Black', colorHex: '#09090b', stockStatus: 'Low Stock' },
    ],
    compatibility: '100% Organic 480 GSM Cotton & Pebble Leather · Relaxed Drop-Shoulder Fit',
    requirements: [
      'Chest Sizes: M (42"), L (44"), XL (46"), XXL (48")',
      'Fit Profile: Modern boxy oversized streetwear cut',
      'Model is 5\'10" wearing size L for a relaxed drape',
      '7-day free size exchange across all cities in Bangladesh'
    ],
    features: [
      '480 GSM ultra-heavy brushed French terry fleece lining',
      'Water-resistant matte pebble-grain outer jacket',
      'Custom gunmetal snap fasteners & reinforced seams',
      'Fade-resistant vintage mineral acid-wash finish',
      'Deep fleece-lined kangaroo & interior welt pockets',
      'Includes authentic YAM Fashion woven care label & box'
    ],
    installationInstructions: 'Wash & Care Guide:\n1. Spot clean leather panels with a damp microfiber cloth.\n2. Detach or cold-wash inner fleece layer inside-out at 30°C.\n3. Do not bleach, wring, or tumble dry on high heat.\n4. Express Dispatch: Delivered within 24h in Dhaka & 48h nationwide.',
    demoUrl: '',
    thumbnailUrl: IMG_HOODIE,
    galleryImages: [IMG_HOODIE, IMG_HERO],
    rating: 4.9,
    reviewsCount: 64,
    salesCount: 218,
    files: [
      {
        fileName: 'yam-fashion-size-guide-hoodie.pdf',
        fileSize: '1.2 MB',
        fileType: 'pdf',
        version: 'M-XL'
      }
    ],
    downloadLimit: 10,
    accessDurationDays: 365,
    licenseType: '100% Authentic',
    lastUpdated: '2026-11-18',
  },
  {
    id: 'prod-2',
    name: 'Emerald Zari Silk-Blend Designer Festive Kurti Set',
    slug: 'emerald-zari-designer-festive-kurti-set',
    category: "Women's Ethnic & Western",
    shortDescription: 'Regal deep emerald silk-chanderi 3-piece ensemble with antique gold zari embroidery and matching dupatta.',
    detailedDescription: 'Designed for festive celebrations and evening receptions, our signature Emerald Zari Kurti Set features intricate botanical gold threadwork across the neckline, cuffs, and hemline. Paired with tailored straight-cut silk trousers and a scalloped gold-bordered organza dupatta.',
    regularPrice: 4500,
    discountedPrice: 3450,
    featured: true,
    bestSeller: true,
    published: true,
    version: 'S · M · L · XL',
    sizes: ['S', 'M', 'L', 'XL'],
    variations: [
      { name: 'Royal Emerald & Gold', colorHex: '#047857', stockStatus: 'In Stock' },
      { name: 'Deep Teal & Zari', colorHex: '#0f766e', stockStatus: 'In Stock' },
      { name: 'Maroon Velvet Edition', colorHex: '#881337', priceDelta: 250, stockStatus: 'Low Stock' },
    ],
    compatibility: 'Pure Viscose Silk Blend & Organza Dupatta · Tailored Regular Fit',
    requirements: [
      'Bust Sizes: S (36"), M (38"), L (40"), XL (42")',
      'Kurti Length: 44 inches with breathable cotton voile lining',
      'Trouser Length: 38 inches with semi-elasticated comfort waist',
      'Includes 2.5m embroidered scalloped organza dupatta'
    ],
    features: [
      'Hand-guided antique gold zari & resham embroidery',
      'Soft breathable cotton inner lining for all-day comfort',
      'Fade-proof rich emerald jewel-tone dyeing',
      'Precision scalloped border finish on dupatta',
      'Gift-ready luxury boutique garment box packaging'
    ],
    installationInstructions: 'Wash & Care Guide:\n1. Dry clean recommended for first 2 washes to preserve zari sheen.\n2. Gentle cold hand wash separately using mild liquid detergent.\n3. Steam iron on reverse side at low silk setting.\n4. 7-day hassle-free size exchange available.',
    demoUrl: '',
    thumbnailUrl: IMG_WOMENS,
    galleryImages: [IMG_WOMENS, IMG_HERO],
    rating: 4.9,
    reviewsCount: 52,
    salesCount: 175,
    files: [
      {
        fileName: 'emerald-kurti-invoice-care.pdf',
        fileSize: '980 KB',
        fileType: 'pdf',
        version: 'S-XL'
      }
    ],
    downloadLimit: 10,
    accessDurationDays: 365,
    licenseType: 'Limited Edition',
    lastUpdated: '2026-11-20',
  },
  {
    id: 'prod-3',
    name: 'CloudStride Urban Chunky Sneakers – Slate & Cobalt',
    slug: 'cloudstride-urban-chunky-sneakers',
    category: 'Sneakers & Footwear',
    shortDescription: 'Trending sculpted-sole street sneakers with breathable 3D knit mesh, suede overlays, and cobalt accents.',
    detailedDescription: 'Step into effortless street elevation with the CloudStride Urban Runner. Engineered with a dual-density EVA shock-absorbing chunky midsole, nubuck-finish matte slate panels, and ventilated ballistic mesh that keeps your feet cool from morning commute to late-night outings.',
    regularPrice: 4200,
    discountedPrice: 3200,
    featured: true,
    bestSeller: true,
    published: true,
    version: 'EU 40 - 44',
    sizes: ['EU 40', 'EU 41', 'EU 42', 'EU 43', 'EU 44'],
    variations: [
      { name: 'Slate / Cobalt Blue', colorHex: '#475569', stockStatus: 'In Stock' },
      { name: 'Triple Obsidian', colorHex: '#18181b', stockStatus: 'In Stock' },
      { name: 'Ash White / Navy', colorHex: '#cbd5e1', priceDelta: 150, stockStatus: 'Low Stock' },
    ],
    compatibility: 'Breathable 3D Mesh + Micro-Suede + Sculpted EVA Sole · True to EU Size',
    requirements: [
      'Available Sizes: EU 40 (25.5cm), 41 (26cm), 42 (26.5cm), 43 (27.5cm), 44 (28cm)',
      'Insole: High-rebound memory foam orthotic footbed',
      'Outsole: Anti-slip traction rubber tread with 4.5cm heel lift',
      'Comes with extra pair of reflective flat laces'
    ],
    features: [
      'Ultra-lightweight 380g ergonomic street sole',
      'Breathable anti-odor honeycomb mesh panels',
      'Reinforced heel stabilizer with cobalt pull-tab',
      'Scratch-resistant matte slate synthetic suede overlays',
      'Includes original collector sneaker box & dust bag'
    ],
    installationInstructions: 'Footwear Care & Exchange:\n1. Brush dry dirt gently with a soft sneaker bristle brush.\n2. Wipe midsole with mild soap water; do not machine wash.\n3. Air dry in shade away from direct sunlight.\n4. Free size swap within 7 days if unworn indoors.',
    demoUrl: '',
    thumbnailUrl: IMG_SNEAKERS,
    galleryImages: [IMG_SNEAKERS, IMG_HERO],
    rating: 5.0,
    reviewsCount: 89,
    salesCount: 310,
    files: [
      {
        fileName: 'cloudstride-authenticity-card.pdf',
        fileSize: '850 KB',
        fileType: 'pdf',
        version: 'EU 40-44'
      }
    ],
    downloadLimit: 10,
    accessDurationDays: 365,
    licenseType: 'Limited Edition',
    lastUpdated: '2026-11-22',
  },
  {
    id: 'prod-4',
    name: 'Obsidian Matte Stainless Chronograph Watch (100M)',
    slug: 'obsidian-matte-stainless-chronograph-watch',
    category: 'Watches & Eyewear',
    shortDescription: 'Stealth matte-black 316L stainless steel chronograph watch with warm rose-gold indices and sapphire crystal.',
    detailedDescription: 'Precision minimalism meets rugged reliability. Our Obsidian Chronograph features a brushed PVD black 316L surgical-grade stainless steel case, Japanese quartz multi-dial stopwatch movement, luminous rose-gold hands, date window, and 100-meter water resistance.',
    regularPrice: 6200,
    discountedPrice: 4600,
    featured: true,
    bestSeller: true,
    published: true,
    version: '42mm Case',
    sizes: ['40mm Strap', '42mm Standard', '44mm Bold'],
    variations: [
      { name: 'Matte Black / Rose Gold', colorHex: '#18181b', stockStatus: 'In Stock' },
      { name: 'Brushed Gunmetal', colorHex: '#334155', stockStatus: 'In Stock' },
      { name: 'Silver Steel Edition', colorHex: '#94a3b8', priceDelta: 200, stockStatus: 'Low Stock' },
    ],
    compatibility: '316L PVD Stainless Steel · Sapphire Coated Glass · 100M Water Resistant',
    requirements: [
      'Case Diameter: 42mm · Case Thickness: 11mm',
      'Strap Width: 22mm brushed solid link bracelet with butterfly clasp',
      'Movement: Precision Japanese Chronograph Quartz with Date',
      'Includes 2-Year Official Mechanism Warranty Card'
    ],
    features: [
      'Scratch-resistant sapphire-coated mineral crystal',
      '1/10th second chronograph subdials & luminous markers',
      'Sweat-proof 316L matte PVD black steel strap',
      '10 ATM (100M) splash, rain & swim water resistance',
      'Delivered in velvet-lined luxury presentation box'
    ],
    installationInstructions: 'Watch Care & Warranty:\n1. Rinse with fresh water after saltwater exposure.\n2. Avoid pressing chronograph pushers underwater.\n3. Use included link-pin tool or visit any watchmaker for strap sizing.\n4. Covered by 24-month official movement warranty.',
    demoUrl: '',
    thumbnailUrl: IMG_WATCH,
    galleryImages: [IMG_WATCH],
    rating: 4.9,
    reviewsCount: 47,
    salesCount: 154,
    files: [
      {
        fileName: 'obsidian-watch-2yr-warranty.pdf',
        fileSize: '740 KB',
        fileType: 'pdf',
        version: '42mm'
      }
    ],
    downloadLimit: 10,
    accessDurationDays: 730,
    licenseType: '100% Authentic',
    lastUpdated: '2026-11-19',
  },
  {
    id: 'prod-5',
    name: 'Atelier Belted Wool-Blend Overcoat & Cargo Suiting Set',
    slug: 'atelier-belted-wool-overcoat-set',
    category: 'Formal & Blazers',
    shortDescription: 'Tailored charcoal melange trench overcoat with storm belt, layered turtleneck knit, and slim cargo trousers.',
    detailedDescription: 'Command every room with our flagship Atelier Monochrome Winter Set. Features a structured notched-lapel wool-blend overcoat with an adjustable waist belt and deep pockets, styled effortlessly over structured slim-fit tapered utility trousers.',
    regularPrice: 7200,
    discountedPrice: 5400,
    featured: true,
    bestSeller: false,
    published: true,
    version: 'M · L · XL',
    sizes: ['M', 'L', 'XL'],
    variations: [
      { name: 'Charcoal Melange', colorHex: '#334155', stockStatus: 'In Stock' },
      { name: 'Jet Noir', colorHex: '#0f172a', stockStatus: 'In Stock' },
      { name: 'Camel Espresso', colorHex: '#78350f', priceDelta: 300, stockStatus: 'Low Stock' },
    ],
    compatibility: '70% Merino Wool Blend, 30% Cashmere-Touch Poly · Tailored Fit',
    requirements: [
      'Chest Sizes: M (40"), L (42"), XL (44")',
      'Coat Length: 41 inches (mid-thigh tailored silhouette)',
      'Satin-lined interior sleeves for smooth layering over blazers',
      'Includes detachable tonal waist belt & spare horn buttons'
    ],
    features: [
      'Warm wind-blocking double-faced charcoal wool blend',
      'Crisp structured shoulders & notched lapel tailoring',
      'Smooth breathable Bemberg-style satin inner lining',
      'Hidden interior smartphone & wallet security pocket',
      'Ideal for winter formals, business travel & evening styling'
    ],
    installationInstructions: 'Garment Care Guide:\n1. Dry clean only to maintain wool structure and lapel roll.\n2. Hang on a wide-shoulder wooden coat hanger after wear.\n3. Steam lightly from 15cm distance to release travel creases.\n4. Express nationwide courier delivery with garment bag.',
    demoUrl: '',
    thumbnailUrl: IMG_HERO,
    galleryImages: [IMG_HERO, IMG_HOODIE],
    rating: 4.8,
    reviewsCount: 31,
    salesCount: 84,
    files: [
      {
        fileName: 'atelier-overcoat-fit-guide.pdf',
        fileSize: '1.1 MB',
        fileType: 'pdf',
        version: 'M-XL'
      }
    ],
    downloadLimit: 10,
    accessDurationDays: 365,
    licenseType: 'Limited Edition',
    lastUpdated: '2026-11-15',
  },
  {
    id: 'prod-6',
    name: 'Noir Chevron Quilted Leather Crossbody Flap Bag',
    slug: 'noir-chevron-quilted-leather-handbag',
    category: 'Bags & Accessories',
    shortDescription: 'Iconic chevron-stitched lambskin leather handbag with antique gold turn-lock and convertible chain strap.',
    detailedDescription: 'Elevate day-to-night outfits with our Noir Chevron Quilted Flap Bag. Crafted from supple quilted pebble leather with precision geometric stitching, champagne-gold woven chain hardware, dual interior compartments, and magnetic rear slip pocket.',
    regularPrice: 3500,
    discountedPrice: 2650,
    featured: true,
    bestSeller: true,
    published: true,
    version: '25cm Classic',
    sizes: ['Mini (20cm)', 'Classic (25cm)'],
    variations: [
      { name: 'Black / Antique Gold', colorHex: '#09090b', stockStatus: 'In Stock' },
      { name: 'Espresso / Champagne', colorHex: '#451a03', stockStatus: 'In Stock' },
      { name: 'Emerald Velvet Flap', colorHex: '#065f46', priceDelta: 200, stockStatus: 'Low Stock' },
    ],
    compatibility: 'Supple Quilted Faux-Lambskin & Champagne Gold Hardware · Convertible Strap',
    requirements: [
      'Dimensions: 25cm (W) × 16cm (H) × 8cm (D)',
      'Fits all smartphones, compact wallet, keys, sunglasses & lipstick',
      'Chain Drop: 28cm shoulder carry or 52cm crossbody wear',
      'Includes branded satin dust bag & authenticity tag'
    ],
    features: [
      'Precision V-chevron quilted matelasse stitching',
      'Anti-tarnish antique gold chain & twist-lock clasp',
      'Burgundy suede-touch interior lining with zip pocket',
      'Structured base keeps shape intact even when full',
      'Quick rear slip pocket for transit cards or phone'
    ],
    installationInstructions: 'Handbag Care Guide:\n1. Store inside the complimentary satin dust bag away from humidity.\n2. Stuff lightly with acid-free tissue to preserve quilted form.\n3. Wipe hardware with a dry jewelry cloth.\n4. Instant courier dispatch within 24 hours.',
    demoUrl: '',
    thumbnailUrl: IMG_WOMENS,
    galleryImages: [IMG_WOMENS],
    rating: 4.9,
    reviewsCount: 41,
    salesCount: 139,
    files: [
      {
        fileName: 'noir-handbag-authenticity.pdf',
        fileSize: '650 KB',
        fileType: 'pdf',
        version: '25cm'
      }
    ],
    downloadLimit: 10,
    accessDurationDays: 365,
    licenseType: '100% Authentic',
    lastUpdated: '2026-11-21',
  },
  {
    id: 'prod-7',
    name: 'AeroShade Polarized Retro-Square Sunglasses (UV400)',
    slug: 'aeroshade-polarized-retro-sunglasses',
    category: 'Watches & Eyewear',
    shortDescription: 'Matte tortoise-obsidian acetate frame with double-bridge metal bar and HD UV400 polarized glare-cut lenses.',
    detailedDescription: 'Built for sharp sun protection and timeless facial framing. AeroShade combines lightweight hand-finished matte acetate frames with spring-loaded steel hinges and 9-layer TAC polarized lenses that block 100% of UVA/UVB rays and harsh road glare.',
    regularPrice: 2100,
    discountedPrice: 1450,
    featured: false,
    bestSeller: false,
    published: true,
    version: 'UV400 HD',
    sizes: ['Standard (52mm)', 'Wide Fit (55mm)'],
    variations: [
      { name: 'Matte Obsidian / Smoke', colorHex: '#1e293b', stockStatus: 'In Stock' },
      { name: 'Dark Tortoise / Amber', colorHex: '#78350f', stockStatus: 'In Stock' },
      { name: 'Silver Titanium / Blue', colorHex: '#64748b', priceDelta: 150, stockStatus: 'In Stock' },
    ],
    compatibility: 'Unisex Standard Fit (52-19-145mm) · Polarized TAC Lenses',
    requirements: [
      'Lens Width: 52mm · Bridge: 19mm · Temple Arm: 145mm',
      '100% UV400 UVA/UVB protection + Anti-Glare Polarization',
      'Reinforced 5-barrel stainless steel hinges',
      'Includes hard leatherette crushproof case & cleaning cloth'
    ],
    features: [
      'Crystal-clear glare elimination for driving & outdoor travel',
      'Featherweight 26g hypoallergenic matte acetate frame',
      'Scratch-resistant oleophobic smudge-repellent lens coating',
      'Sleek brushed metal brow-bar accent',
      'Universal flattering retro-square silhouette'
    ],
    installationInstructions: 'Eyewear Care Guide:\n1. Clean lenses using only the included microfiber cloth.\n2. Store inside the rigid protective case when not worn.\n3. Avoid leaving on hot car dashboards.\n4. Cash/Online delivery across Bangladesh in 24-48h.',
    demoUrl: '',
    thumbnailUrl: IMG_WATCH,
    galleryImages: [IMG_WATCH],
    rating: 4.8,
    reviewsCount: 27,
    salesCount: 98,
    files: [
      {
        fileName: 'aeroshade-uv400-certificate.pdf',
        fileSize: '520 KB',
        fileType: 'pdf',
        version: 'UV400'
      }
    ],
    downloadLimit: 10,
    accessDurationDays: 365,
    licenseType: '100% Authentic',
    lastUpdated: '2026-11-12',
  },
  {
    id: 'prod-8',
    name: 'Apex Urban Thermal Puffer Jacket & Tactical Cargo',
    slug: 'apex-urban-thermal-puffer-jacket',
    category: "Men's Streetwear",
    shortDescription: 'High-loft windproof matte-black puffer jacket with utility zip chest pockets and tapered stretch cargo pants.',
    detailedDescription: 'Built for cold evenings, bike rides, and bold street presence. The Apex Puffer uses eco-down thermal baffling wrapped in water-repellent ripstop matte nylon, paired with 6-pocket articulated stretch cargo trousers for unrestricted movement.',
    regularPrice: 5500,
    discountedPrice: 4100,
    featured: false,
    bestSeller: true,
    published: true,
    version: 'S · M · L · XL',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    variations: [
      { name: 'Matte Stealth Black', colorHex: '#09090b', stockStatus: 'In Stock' },
      { name: 'Storm Olive', colorHex: '#3f6212', stockStatus: 'In Stock' },
      { name: 'Slate Graphite Camo', colorHex: '#334155', priceDelta: 200, stockStatus: 'Low Stock' },
    ],
    compatibility: 'Water-Repellent Matte Nylon + Ripstop Cotton Cargo · Relaxed Fit',
    requirements: [
      'Sizes Available: S (38"), M (40"), L (42"), XL (44")',
      'High storm collar + dual waterproof zip chest pockets',
      'Trousers Waist: 30" to 36" with adjustable ankle cuffs',
      'Windproof & light rain resistant outer shell'
    ],
    features: [
      'Thermal high-loft Sorona eco-down insulation',
      'Water-repellent matte stealth ripstop shell',
      'Heavy-duty matte YKK two-way front zipper',
      '6-pocket utility cargo trousers with knee articulation',
      'Unisex modern oversized urban street fit'
    ],
    installationInstructions: 'Wash & Care Guide:\n1. Zip up all pockets before gentle cold machine wash.\n2. Air dry flat or tumble dry low with clean tennis balls to restore loft.\n3. Do not iron nylon shell directly.\n4. Fast 24-48h doorstep delivery.',
    demoUrl: '',
    thumbnailUrl: IMG_HERO,
    galleryImages: [IMG_HERO, IMG_HOODIE],
    rating: 4.9,
    reviewsCount: 36,
    salesCount: 127,
    files: [
      {
        fileName: 'apex-puffer-sizing-care.pdf',
        fileSize: '890 KB',
        fileType: 'pdf',
        version: 'S-XL'
      }
    ],
    downloadLimit: 10,
    accessDurationDays: 365,
    licenseType: '100% Authentic',
    lastUpdated: '2026-11-23',
  }
];

export const INITIAL_GATEWAYS: PaymentGatewayConfig[] = [
  {
    id: 'bKash',
    name: 'bKash Direct Gateway',
    enabled: true,
    isSandbox: true,
    accountNumber: '01915985602',
    merchantId: 'BKASH_FASHION_YAM_9921',
    appKey: 'bk_live_key_9318287491',
    appSecret: '••••••••••••••••••••••••',
    instructions: 'Automated Instant Checkout: Enter your bKash mobile number, verify the 6-digit OTP and PIN. Your order is immediately confirmed and queued for express courier dispatch.',
  },
  {
    id: 'Nagad',
    name: 'Nagad Payment Gateway',
    enabled: true,
    isSandbox: true,
    accountNumber: '01915985602',
    merchantId: 'NAGAD_FASHION_7718',
    appKey: 'ng_pub_live_72618291',
    appSecret: '••••••••••••••••••••••••',
    instructions: 'Automated Nagad Checkout: Authorize securely via official Nagad gateway for instant fashion order confirmation.',
  },
  {
    id: 'Rocket',
    name: 'DBBL Rocket Pay',
    enabled: true,
    isSandbox: true,
    accountNumber: '019159856020',
    merchantId: 'ROCKET_FASHION_442',
    appKey: 'rkt_app_639102',
    appSecret: '••••••••••••••••••••••••',
    instructions: 'Dutch-Bangla Bank Rocket mobile banking payment with instant order verification.',
  },
  {
    id: 'SSLCommerz',
    name: 'SSLCommerz Cards & Banking',
    enabled: true,
    isSandbox: true,
    merchantId: 'yamfashionlive',
    appKey: 'yamfashion6482910',
    appSecret: '••••••••••••••••••••••••',
    instructions: 'Universal gateway supporting Visa, MasterCard, UnionPay, American Express, and all Bangladesh Internet Banking channels.',
  }
];

export const INITIAL_COUPONS: Coupon[] = [
  {
    id: 'c-1',
    code: 'TREND15',
    discountType: 'percentage',
    discountValue: 15,
    minSpend: 1500,
    maxUses: 200,
    usedCount: 34,
    expiresAt: '2026-12-31',
    isActive: true,
  },
  {
    id: 'c-2',
    code: 'STYLE500',
    discountType: 'fixed',
    discountValue: 500,
    minSpend: 3000,
    maxUses: 100,
    usedCount: 19,
    expiresAt: '2026-12-31',
    isActive: true,
  }
];

export const INITIAL_USER: User = {
  id: '23062',
  name: 'Arafat Mazumder',
  email: 'arafatmazumder304@gmail.com',
  phone: '01915985602',
  role: 'customer',
  avatarUrl: '/default_user_pfp.jpeg',
  walletBalance: 0,
  createdAt: '2026-01-10',
};

export const INITIAL_ADMIN_USER: User = {
  id: 'usr-admin-1',
  name: 'Arafat Mazumder (Admin)',
  email: 'arafatmazumder304@gmail.com',
  phone: '01915985602',
  role: 'admin',
  avatarUrl: '/default_user_pfp.jpeg',
  createdAt: '2025-11-01',
};

export const INITIAL_WALLET_TRANSACTIONS = [
  {
    id: 'wtx-1',
    userId: '23062',
    type: 'deposit' as const,
    amount: 2500,
    paymentMethod: 'bKash',
    transactionId: 'BKW881920LA',
    status: 'completed' as const,
    date: '2026-11-02 12:10:00',
    description: 'Store wallet top-up via bKash Express',
  }
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: 'ord-8801',
    orderNumber: 'YAM-2026-8801',
    userId: '23062',
    customerName: 'Arafat Mazumder',
    customerEmail: 'arafatmazumder304@gmail.com',
    customerPhone: '01915985602',
    items: [
      {
        productId: 'prod-3',
        productName: 'CloudStride Urban Chunky Sneakers – Slate & Cobalt',
        price: 3200,
        category: 'Sneakers & Footwear',
        version: 'EU 42 · Slate / Cobalt Blue',
        selectedSize: 'EU 42',
        selectedVariation: 'Slate / Cobalt Blue'
      }
    ],
    subtotal: 3200,
    discountAmount: 0,
    totalAmount: 3200,
    paymentMethod: 'bKash',
    transactionId: 'TRX9B829104KA',
    status: 'completed',
    createdAt: '2026-11-18T14:32:00Z',
    paymentVerifiedAt: '2026-11-18T14:32:45Z',
    notes: 'Order confirmed & dispatched via Express Courier (Dhaka Metro).'
  }
];

export const INITIAL_PURCHASED: PurchasedProduct[] = [
  {
    id: 'pur-1',
    orderId: 'ord-8801',
    userId: '23062',
    productId: 'prod-3',
    productName: 'CloudStride Urban Chunky Sneakers – Slate & Cobalt',
    productVersion: 'EU 42 · Slate / Cobalt Blue',
    downloadToken: 'trk_yam_9918274a819b',
    tokenExpiresAt: '2027-11-18T14:32:00Z',
    downloadLimit: 10,
    downloadCount: 1,
    purchaseDate: '2026-11-18T14:32:45Z',
    lastDownloadedAt: '2026-11-18T14:35:10Z',
    licenseKey: 'YAM-TRK-77A2-99B1-48C3',
  }
];

export const INITIAL_TICKETS: SupportTicket[] = [
  {
    id: 'tkt-101',
    ticketNumber: 'TKT-9041',
    userId: '23062',
    userName: 'Arafat Mazumder',
    userEmail: 'arafatmazumder304@gmail.com',
    subject: 'Requesting EU 42 to EU 43 size check for CloudStride Sneakers',
    department: 'Size & Exchange',
    priority: 'medium',
    status: 'answered',
    createdAt: '2026-11-19T10:15:00Z',
    updatedAt: '2026-11-19T11:45:00Z',
    messages: [
      {
        id: 'msg-1',
        sender: 'customer',
        senderName: 'Arafat Mazumder',
        text: 'Hello YAM Fashion team, does the CloudStride Urban Chunky Sneaker run true to size? Usually I wear EU 42.',
        timestamp: '2026-11-19T10:15:00Z',
      },
      {
        id: 'msg-2',
        sender: 'support',
        senderName: 'YAM Style Concierge',
        text: 'Hello Arafat! Yes, CloudStride runs true to EU sizing with an ergonomic memory foam insole. EU 42 fits a 26.5cm foot comfortably, and you also have 7-day free size exchange!',
        timestamp: '2026-11-19T11:45:00Z',
      }
    ]
  }
];

export const INITIAL_ACTIVITY_LOGS: AdminActivityLog[] = [
  {
    id: 'log-1',
    action: 'Order Verified & Dispatched',
    details: 'Confirmed bKash transaction TRX9B829104KA for Order #YAM-2026-8801 (CloudStride Sneakers)',
    timestamp: '2026-11-18 14:32:45',
    ipAddress: '103.145.118.22',
    adminName: 'Express Fulfillment Desk',
  },
  {
    id: 'log-2',
    action: 'Season Drop Published',
    details: 'Added 8 trending Autumn-Winter 2026 fashion & accessories products to catalog',
    timestamp: '2026-11-20 09:20:11',
    ipAddress: '103.145.118.22',
    adminName: 'Arafat Mazumder',
  }
];
