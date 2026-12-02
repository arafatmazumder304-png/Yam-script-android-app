export type UserRole = 'customer' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  avatarUrl?: string;
  walletBalance?: number;
  createdAt: string;
}

export interface WalletTransaction {
  id: string;
  userId: string;
  type: 'deposit' | 'purchase' | 'refund' | 'bonus';
  amount: number;
  paymentMethod?: string;
  transactionId?: string;
  status: 'completed' | 'pending' | 'failed';
  date: string;
  description: string;
}

export type ProductCategory = 
  | "Men's Streetwear"
  | "Women's Ethnic & Western"
  | 'Sneakers & Footwear'
  | 'Watches & Eyewear'
  | 'Bags & Accessories'
  | 'Winter Jackets & Hoodies'
  | 'Formal & Blazers'
  | 'Unisex Activewear';

export interface ProductFile {
  fileName: string;
  fileSize: string;
  fileType: string;
  version: string;
  externalDownloadUrl?: string;
  sampleCodeSnippet?: string;
}

export interface Review {
  id: string;
  userId: string;
  userName: string;
  rating: number; // 1-5
  comment: string;
  createdAt: string;
  verifiedPurchase: boolean;
}

export interface ProductVariation {
  name: string;
  colorHex?: string;
  priceDelta?: number;
  stockStatus?: 'In Stock' | 'Low Stock';
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  category: ProductCategory;
  shortDescription: string;
  detailedDescription: string;
  regularPrice: number;
  discountedPrice: number;
  featured: boolean;
  published: boolean;
  bestSeller?: boolean;
  version: string; // Size / Edition badge (e.g. 'M · L · XL' or 'EU 40-44')
  sizes?: string[]; // Selectable sizes on product page
  variations?: ProductVariation[]; // Selectable colors / styles / editions
  compatibility: string; // Fabric, Fit & Sizing summary
  requirements: string[]; // Size & Fit details
  features: string[]; // Material & Style highlights
  installationInstructions: string; // Wash, Care & Exchange Policy
  demoUrl?: string; // Lookbook / Size Chart URL
  thumbnailUrl: string;
  galleryImages: string[];
  rating: number;
  reviewsCount: number;
  salesCount: number;
  files: ProductFile[];
  downloadLimit: number;
  accessDurationDays: number;
  licenseType: '100% Authentic' | 'Limited Edition';
  lastUpdated: string;
}

export type PaymentMethod = 'bKash' | 'Nagad' | 'Rocket' | 'SSLCommerz' | 'Wallet';

export type OrderStatus = 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled' | 'refunded';

export interface OrderItem {
  productId: string;
  productName: string;
  price: number;
  category: string;
  version: string;
  selectedSize?: string;
  selectedVariation?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  items: OrderItem[];
  subtotal: number;
  discountAmount: number;
  couponCode?: string;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  transactionId: string;
  status: OrderStatus;
  createdAt: string;
  paymentVerifiedAt?: string;
  notes?: string;
}

export interface PurchasedProduct {
  id: string;
  orderId: string;
  userId: string;
  productId: string;
  productName: string;
  productVersion: string;
  downloadToken: string;
  tokenExpiresAt: string;
  downloadLimit: number;
  downloadCount: number;
  purchaseDate: string;
  lastDownloadedAt?: string;
  licenseKey: string; // Order Tracking & Exchange Voucher Code
}

export interface DownloadLog {
  id: string;
  userId: string;
  purchasedProductId: string;
  productName: string;
  downloadedAt: string;
  ipAddress: string;
  userAgent: string;
  status: 'successful' | 'blocked_quota_exceeded' | 'blocked_expired';
}

export interface Coupon {
  id: string;
  code: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  minSpend: number;
  maxUses: number;
  usedCount: number;
  expiresAt: string;
  isActive: boolean;
}

export interface Notice {
  id: string;
  text: string;
  linkText?: string;
  linkUrl?: string;
  backgroundColor: string;
  textColor: string;
  isActive: boolean;
  expiresAt?: string;
  order: number;
}

export interface SliderItem {
  id: string;
  title: string;
  subtitle: string;
  badge?: string;
  imageUrl: string;
  destinationUrl: string;
  buttonText: string;
  isActive: boolean;
  order: number;
}

export interface SupportTicket {
  id: string;
  ticketNumber: string;
  userId: string;
  userName: string;
  userEmail: string;
  subject: string;
  department: 'Order Status' | 'Size & Exchange' | 'Returns & Refund' | 'Billing';
  priority: 'low' | 'medium' | 'high';
  status: 'open' | 'in_progress' | 'answered' | 'closed';
  createdAt: string;
  updatedAt: string;
  messages: {
    id: string;
    sender: 'customer' | 'support';
    senderName: string;
    text: string;
    timestamp: string;
  }[];
}

export interface PaymentGatewayConfig {
  id: PaymentMethod;
  name: string;
  enabled: boolean;
  isSandbox: boolean;
  accountNumber?: string;
  merchantId?: string;
  appKey?: string;
  appSecret?: string;
  instructions?: string;
}

export interface WebsiteSettings {
  websiteName: string;
  websiteDescription: string;
  logoText: string;
  logoSubtext: string;
  logoUrl?: string;
  showLogoImage?: boolean;
  faviconUrl: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  backgroundColor?: string;
  surfaceColor?: string;
  textColor?: string;
  fontFamily?: 'Plus Jakarta Sans' | 'Outfit' | 'Manrope' | 'DM Sans' | 'Playfair Display';
  cardRadius?: 'sharp' | 'rounded' | 'soft';
  gridColumns?: 2 | 3 | 4;
  activeThemePreset?: string;
  currencySymbol: string; // '৳' or '$'
  currencyCode: string; // 'BDT' or 'USD'
  exchangeRate: number; // 1 USD in BDT
  maintenanceMode: boolean;
  whatsappNumber: string;
  contactEmail: string;
  facebookUrl: string;
  telegramUrl?: string;
  youtubeUrl?: string;
  copyrightText: string;
  noticeBoardEnabled: boolean;
  heroEnabled?: boolean;
  quickChannelsEnabled?: boolean;
  featuredSectionEnabled?: boolean;
  featuredSectionSubtitle?: string;
  footerEnabled?: boolean;
  sliderAutoplaySpeed: number; // ms
  sliderTransition: 'slide' | 'fade';
  featuredSectionTitle: string;
  footerDescription: string;
  footerNoticeHeadline?: string;
  footerNoticeBody?: string;
  footerSupportHours?: string;
  heroQuickTagline?: string;
  heroMockupTitle?: string;
  heroMockupSubtext?: string;
}

export interface AdminActivityLog {
  id: string;
  action: string;
  details: string;
  timestamp: string;
  ipAddress: string;
  adminName: string;
}
