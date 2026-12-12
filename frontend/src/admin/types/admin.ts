import type { CollectionSlug, DepartmentSlug, MegaMenuData, Product, ProductColor } from '../../types/store';

export type AdminRole =
  | 'SUPER_ADMIN'
  | 'ADMIN'
  | 'CONTENT_MANAGER'
  | 'INVENTORY_MANAGER';

export type ProductStatus = 'Draft' | 'Published' | 'Archived';

export type OrderFulfillmentStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Processing'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled'
  | 'Returned';

export type PaymentStatus = 'Paid' | 'Pending' | 'Refunded' | 'Failed';

export type MediaFolder =
  | 'Homepage'
  | 'Hero Campaigns'
  | 'Categories'
  | 'Products'
  | 'Collections'
  | 'Editorial'
  | 'Logos';

export interface ProductVariant {
  id: string;
  sku: string;
  size: string;
  color: ProductColor;
  stock: number;
  priceOverride?: number;
}

export interface ProductMediaItem {
  url: string;
  alt: string;
}

export interface AdminProduct extends Product {
  sku: string;
  brand: string;
  collections: CollectionSlug[];
  costPrice: number;
  taxRate: number;
  mediaItems: ProductMediaItem[];
  variants: ProductVariant[];
  material: string;
  fabricDetails: string;
  weightGrams: number;
  tags: string[];
  isBestseller: boolean;
  isNewArrival: boolean;
  status: ProductStatus;
  updatedAt: string;
}

export interface AdminCategory {
  id: string;
  slug: DepartmentSlug | string;
  name: string;
  description: string;
  image: string;
  hoverBanner: string;
  featuredProductId: string;
  visible: boolean;
  order: number;
}

export interface AdminCollection {
  id: string;
  slug: CollectionSlug | string;
  number: string;
  name: string;
  subtitle: string;
  description: string;
  coverImage: string;
  featuredImage: string;
  featuredProductId: string;
  productIds: string[];
  sortOrder: number;
  published: boolean;
  seoTitle: string;
  seoDescription: string;
  cta: string;
}

export type HomepageSectionType =
  | 'announcement_bar'
  | 'hero_campaign'
  | 'category_showcase'
  | 'winter_campaign_banner'
  | 'design_philosophy'
  | 'shop_by_collection'
  | 'best_of_encripted'
  | 'editorial_story'
  | 'trust_service'
  | 'newsletter'
  | 'footer';

export interface AnnouncementBannerMessage {
  id: string;
  text: string;
  url: string;
  enabled: boolean;
}

export interface AnnouncementBarConfig {
  enabled: boolean;
  messages: AnnouncementBannerMessage[];
  includeFreeShippingSlide: boolean;
  autoRotate: boolean;
  rotationIntervalSec: number;
  showArrows: boolean;
  showSlideCounter: boolean;
  showUtilityLinks: boolean;
  useThemeColors: boolean;
  backgroundColor: string;
  textColor: string;
  accentColor: string;
}

export type PhilosophyCardLayout =
  | 'rust-editorial'
  | 'swiss-process'
  | 'ivory-gallery'
  | 'taupe-details'
  | 'typography-only';

export interface DesignPhilosophyCard {
  id: string;
  number: string;
  tag: string;
  codeLabel: string;
  title: string;
  description: string;
  image: string;
  layout: PhilosophyCardLayout;
  backgroundColor: string;
  textColor: string;
  ctaLabel: string;
  ctaUrl: string;
  enabled: boolean;
  rotationDeg: number;
}

export interface HomepageSection {
  id: string;
  type: HomepageSectionType;
  label: string;
  enabled: boolean;
  order: number;
  heading: string;
  subtitle: string;
  description: string;
  image: string;
  mobileImage: string;
  ctaText: string;
  ctaUrl: string;
  secondaryCtaText?: string;
  secondaryCtaUrl?: string;
  backgroundColor: string;
  badgeText?: string;
  announcementConfig?: AnnouncementBarConfig;
  philosophyCards?: DesignPhilosophyCard[];
}

export type CampaignStatus = 'Draft' | 'Scheduled' | 'Active' | 'Ended';

export interface BannerCampaign {
  id: string;
  title: string;
  subtitle: string;
  desktopImage: string;
  mobileImage: string;
  ctaLabel: string;
  ctaUrl: string;
  startDate: string;
  endDate: string;
  status: CampaignStatus;
  priority: number;
}

export interface AdminMegaMenu extends MegaMenuData {
  visible: boolean;
  featuredCtaLabel: string;
}

export interface MediaAsset {
  id: string;
  name: string;
  url: string;
  folder: MediaFolder;
  alt: string;
  dimensions: string;
  sizeKB: number;
  uploadedAt: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  sku: string;
  image: string;
  size: string;
  colorName: string;
  quantity: number;
  unitPrice: number;
}

export interface Order {
  id: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  orderDate: string;
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  tax: number;
  discount: number;
  total: number;
  paymentMethod: string;
  paymentStatus: PaymentStatus;
  fulfillmentStatus: OrderFulfillmentStatus;
  courier?: string;
  trackingNumber?: string;
  notes?: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  registeredAt: string;
  totalOrders: number;
  totalSpent: number;
  status: 'Active' | 'VIP' | 'Inactive';
}

export interface InventoryMovement {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  variantLabel: string;
  change: number;
  previousStock: number;
  newStock: number;
  reason: string;
  actor: string;
  timestamp: string;
}

export interface Coupon {
  id: string;
  code: string;
  type: 'percentage' | 'fixed';
  value: number;
  minPurchase: number;
  usageLimit: number;
  usedCount: number;
  expiryDate: string;
  categoryRestriction: string;
  productRestriction: string;
  active: boolean;
}

export interface ProductReview {
  id: string;
  productId: string;
  productName: string;
  customerName: string;
  rating: number;
  title: string;
  comment: string;
  date: string;
  status: 'Approved' | 'Pending' | 'Hidden';
  reply?: string;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  subscribedAt: string;
  source: string;
  status: 'Subscribed' | 'Unsubscribed';
}

export interface EditorialPageItem {
  id: string;
  slug: string;
  title: string;
  category: 'Lookbook' | 'Story' | 'Client Care';
  excerpt: string;
  body: string;
  image: string;
  status: 'Published' | 'Draft';
  updatedAt: string;
}

export interface StoreSettings {
  storeName: string;
  tagline: string;
  logoText: string;
  faviconUrl: string;
  contactEmail: string;
  contactPhone: string;
  conciergePopupHeading?: string;
  conciergePopupMessage?: string;
  conciergeHours?: string;
  currency: 'INR';
  country: string;
  freeShippingThreshold: number;
  flatShippingFee: number;
  taxRatePercent: number;
  lowStockThreshold: number;
  returnPolicySummary: string;
  deliveryTimelineText: string;
  instagramUrl: string;
  twitterUrl: string;
  pinterestUrl: string;
  footerCopyright: string;
  paymentGateways: {
    razorpay: boolean;
    upi: boolean;
    cards: boolean;
    netbanking: boolean;
    cod: boolean;
    mode: 'Test' | 'Live';
  };
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  status: 'Active' | 'Suspended';
  lastLogin: string;
  avatarInitials: string;
}

export interface ActivityLog {
  id: string;
  actor: string;
  role: AdminRole;
  action: string;
  target: string;
  timestamp: string;
}

export interface CmsState {
  products: AdminProduct[];
  categories: AdminCategory[];
  collections: AdminCollection[];
  homepageDraft: HomepageSection[];
  homepagePublished: HomepageSection[];
  banners: BannerCampaign[];
  megaMenusDraft: Record<DepartmentSlug, AdminMegaMenu>;
  megaMenusPublished: Record<DepartmentSlug, AdminMegaMenu>;
  media: MediaAsset[];
  orders: Order[];
  customers: Customer[];
  inventoryHistory: InventoryMovement[];
  coupons: Coupon[];
  reviews: ProductReview[];
  subscribers: NewsletterSubscriber[];
  editorialPages: EditorialPageItem[];
  settings: StoreSettings;
  adminUsers: AdminUser[];
  activities: ActivityLog[];
}
