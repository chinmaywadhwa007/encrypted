import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { DepartmentSlug, Product } from '../types/store';
import type {
  AdminCategory,
  AdminCollection,
  AdminMegaMenu,
  AdminProduct,
  AdminRole,
  AdminUser,
  AnnouncementBarConfig,
  BannerCampaign,
  CmsState,
  Coupon,
  EditorialPageItem,
  HomepageSection,
  MediaAsset,
  OrderFulfillmentStatus,
  ProductReview,
  ProductStatus,
  StoreSettings,
} from '../admin/types/admin';
import { cmsService } from '../admin/services/cmsService';
import { applyAnnouncementConfigToSection } from '../admin/utils/announcementUtils';

interface AdminToast {
  id: string;
  message: string;
  tone: 'success' | 'info' | 'error';
}

interface CmsContextValue {
  state: CmsState;
  isMockMode: boolean;
  publishedProducts: AdminProduct[];
  hasUnpublishedHomepage: boolean;
  hasUnpublishedMegaMenus: boolean;
  adminToast: AdminToast | null;
  notifyAdmin: (message: string, tone?: 'success' | 'info' | 'error') => void;
  recordActivity: (actor: string, role: AdminRole, action: string, target: string) => void;
  resetDemoData: () => void;

  // Products
  saveProduct: (product: AdminProduct, actor?: string) => void;
  deleteProduct: (productId: string, actor?: string) => void;
  duplicateProduct: (productId: string, actor?: string) => AdminProduct | null;
  bulkUpdateProductStatus: (ids: string[], status: ProductStatus, actor?: string) => void;
  bulkDeleteProducts: (ids: string[], actor?: string) => void;

  // Categories & Collections
  saveCategory: (category: AdminCategory, actor?: string) => void;
  deleteCategory: (categoryId: string) => void;
  reorderCategory: (categoryId: string, dir: -1 | 1) => void;
  saveCollection: (collection: AdminCollection, actor?: string) => void;
  deleteCollection: (collectionId: string) => void;

  // Inventory
  adjustVariantStock: (
    productId: string,
    variantId: string,
    newStock: number,
    reason: string,
    actor?: string,
  ) => void;

  // Homepage Builder (Draft vs Publish)
  updateHomepageDraft: (sections: HomepageSection[]) => void;
  publishHomepage: (actor?: string) => void;
  discardHomepageDraft: () => void;
  publishAnnouncementBar: (config: AnnouncementBarConfig, actor?: string) => void;

  // Banners & Campaigns
  saveBanner: (banner: BannerCampaign, actor?: string) => void;
  deleteBanner: (bannerId: string) => void;

  // Navigation & Mega Menu (Draft vs Publish)
  updateMegaMenuDraft: (slug: DepartmentSlug, menu: AdminMegaMenu) => void;
  publishMegaMenus: (actor?: string) => void;
  discardMegaMenuDraft: () => void;

  // Media Library
  addMediaAsset: (asset: MediaAsset, actor?: string) => void;
  updateMediaAsset: (asset: MediaAsset) => void;
  deleteMediaAsset: (assetId: string) => void;

  // Orders
  updateOrderFulfillment: (
    orderId: string,
    fulfillmentStatus: OrderFulfillmentStatus,
    courier?: string,
    trackingNumber?: string,
    actor?: string,
  ) => void;
  createStorefrontOrder: (params: {
    customerName: string;
    customerEmail: string;
    customerPhone?: string;
    city?: string;
    shippingAddress: string;
    items: { product: Product; size: string; colorName: string; quantity: number }[];
    subtotal: number;
    shipping: number;
    discount: number;
    total: number;
    paymentMethod?: string;
    paymentStatus?: 'Paid' | 'Pending';
    notes?: string;
    couponCode?: string | null;
  }) => string;

  // Coupons
  saveCoupon: (coupon: Coupon, actor?: string) => void;
  deleteCoupon: (couponId: string) => void;
  validateCoupon: (code: string, subtotal: number) => { valid: boolean; discount: number; coupon?: Coupon; message?: string };

  // Reviews, Subscribers, Editorial Pages
  updateReviewStatus: (reviewId: string, status: ProductReview['status'], reply?: string) => void;
  deleteReview: (reviewId: string) => void;
  addSubscriber: (email: string, source?: string) => void;
  toggleSubscriberStatus: (id: string) => void;
  saveEditorialPage: (page: EditorialPageItem, actor?: string) => void;

  // Settings & Admin Users
  updateSettings: (settings: StoreSettings, actor?: string) => void;
  saveAdminUser: (user: AdminUser, actor?: string) => void;
  toggleAdminUserStatus: (userId: string) => void;
}

const CmsContext = createContext<CmsContextValue | undefined>(undefined);

export const CmsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<CmsState>(() => cmsService.loadState());
  const [adminToast, setAdminToast] = useState<AdminToast | null>(null);
  const lastRawCmsRef = useRef<string | null>(
    (() => {
      try {
        return localStorage.getItem('encripted_admin_cms_v1');
      } catch {
        return null;
      }
    })(),
  );
  const isFirstCmsMount = useRef(true);

  // Debounce background localStorage writes & skip redundant initial mount serialization
  useEffect(() => {
    if (isFirstCmsMount.current) {
      isFirstCmsMount.current = false;
      return;
    }
    const timer = window.setTimeout(() => {
      cmsService.saveState(state);
      try {
        lastRawCmsRef.current = localStorage.getItem('encripted_admin_cms_v1');
      } catch {
        // Ignore storage errors
      }
    }, 120);
    return () => window.clearTimeout(timer);
  }, [state]);

  // O(1) raw string check on storage/focus so window focus never parses or stringifies CMS blobs unnecessarily
  useEffect(() => {
    const syncFromStorage = () => {
      try {
        const raw = localStorage.getItem('encripted_admin_cms_v1');
        if (!raw || raw === lastRawCmsRef.current) return;
        lastRawCmsRef.current = raw;
        const latest = cmsService.loadState();
        setState(latest);
      } catch {
        // Ignore storage read errors
      }
    };
    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'encripted_admin_cms_v1') {
        syncFromStorage();
      }
    };
    window.addEventListener('storage', handleStorage);
    window.addEventListener('focus', syncFromStorage);
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('focus', syncFromStorage);
    };
  }, []);

  const notifyAdmin = useCallback(
    (message: string, tone: 'success' | 'info' | 'error' = 'success') => {
      setAdminToast({ id: `${Date.now()}`, message, tone });
    },
    [],
  );

  useEffect(() => {
    if (!adminToast) return;
    const t = window.setTimeout(() => setAdminToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [adminToast]);

  const recordActivity = useCallback(
    (actor: string, role: AdminRole, action: string, target: string) => {
      const now = new Date();
      const timeStr = `Today, ${String(now.getHours()).padStart(2, '0')}:${String(
        now.getMinutes(),
      ).padStart(2, '0')}`;
      setState((prev) => ({
        ...prev,
        activities: [
          {
            id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
            actor,
            role,
            action,
            target,
            timestamp: timeStr,
          },
          ...prev.activities.slice(0, 29),
        ],
      }));
    },
    [],
  );

  const resetDemoData = () => {
    const fresh = cmsService.resetState();
    setState(fresh);
    notifyAdmin('Demo CMS data restored to initial defaults', 'info');
  };

  // --- Products ---
  const saveProduct = (product: AdminProduct, actor = 'Admin') => {
    setState((prev) => {
      const exists = prev.products.some((p) => p.id === product.id);
      const synced: AdminProduct = {
        ...product,
        gallery:
          product.mediaItems.length > 0
            ? product.mediaItems.map((m) => m.url)
            : product.gallery,
        image: product.mediaItems[0]?.url || product.image,
        collection: product.collections[0] ?? product.collection,
        updatedAt: new Date().toISOString().slice(0, 10),
      };
      const products = exists
        ? prev.products.map((p) => (p.id === synced.id ? synced : p))
        : [synced, ...prev.products];
      const next = { ...prev, products };
      cmsService.saveState(next);
      return next;
    });
    recordActivity(actor, 'ADMIN', 'Saved product', product.name);
    notifyAdmin(`Saved "${product.name}"`);
  };

  const deleteProduct = (productId: string, actor = 'Admin') => {
    const found = state.products.find((p) => p.id === productId);
    setState((prev) => ({
      ...prev,
      products: prev.products.filter((p) => p.id !== productId),
    }));
    if (found) {
      recordActivity(actor, 'ADMIN', 'Deleted product', found.name);
      notifyAdmin(`Deleted "${found.name}"`, 'info');
    }
  };

  const duplicateProduct = (productId: string, actor = 'Admin'): AdminProduct | null => {
    const orig = state.products.find((p) => p.id === productId);
    if (!orig) return null;
    const copyId = `enc-${Date.now().toString().slice(-4)}`;
    const copy: AdminProduct = {
      ...structuredClone(orig),
      id: copyId,
      name: `${orig.name} (Copy)`,
      slug: `${orig.slug}-copy-${copyId.slice(-3)}`,
      sku: `${orig.sku}-CPY`,
      status: 'Draft',
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({
      ...prev,
      products: [copy, ...prev.products],
    }));
    recordActivity(actor, 'ADMIN', 'Duplicated product', copy.name);
    notifyAdmin(`Duplicated "${orig.name}" as Draft`);
    return copy;
  };

  const bulkUpdateProductStatus = (
    ids: string[],
    status: ProductStatus,
    actor = 'Admin',
  ) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        ids.includes(p.id) ? { ...p, status, updatedAt: new Date().toISOString().slice(0, 10) } : p,
      ),
    }));
    recordActivity(actor, 'ADMIN', `Bulk set ${ids.length} products to ${status}`, 'Products');
    notifyAdmin(`Updated ${ids.length} product(s) to ${status}`);
  };

  const bulkDeleteProducts = (ids: string[], actor = 'Admin') => {
    setState((prev) => ({
      ...prev,
      products: prev.products.filter((p) => !ids.includes(p.id)),
    }));
    recordActivity(actor, 'ADMIN', `Bulk deleted ${ids.length} products`, 'Products');
    notifyAdmin(`Deleted ${ids.length} product(s)`, 'info');
  };

  // --- Categories & Collections ---
  const saveCategory = (category: AdminCategory, actor = 'Admin') => {
    setState((prev) => {
      const exists = prev.categories.some((c) => c.id === category.id);
      const categories = exists
        ? prev.categories.map((c) => (c.id === category.id ? category : c))
        : [...prev.categories, category];
      const next = { ...prev, categories: categories.sort((a, b) => a.order - b.order) };
      cmsService.saveState(next);
      return next;
    });
    recordActivity(actor, 'ADMIN', 'Updated category', category.name);
    notifyAdmin(`Saved category "${category.name}"`);
  };

  const deleteCategory = (categoryId: string) => {
    setState((prev) => ({
      ...prev,
      categories: prev.categories.filter((c) => c.id !== categoryId),
    }));
    notifyAdmin('Category deleted', 'info');
  };

  const reorderCategory = (categoryId: string, dir: -1 | 1) => {
    setState((prev) => {
      const sorted = [...prev.categories].sort((a, b) => a.order - b.order);
      const idx = sorted.findIndex((c) => c.id === categoryId);
      const targetIdx = idx + dir;
      if (idx < 0 || targetIdx < 0 || targetIdx >= sorted.length) return prev;
      [sorted[idx], sorted[targetIdx]] = [sorted[targetIdx], sorted[idx]];
      return {
        ...prev,
        categories: sorted.map((c, i) => ({ ...c, order: i + 1 })),
      };
    });
  };

  const saveCollection = (collection: AdminCollection, actor = 'Admin') => {
    setState((prev) => {
      const exists = prev.collections.some((c) => c.id === collection.id);
      const collections = exists
        ? prev.collections.map((c) => (c.id === collection.id ? collection : c))
        : [...prev.collections, collection];
      return { ...prev, collections: collections.sort((a, b) => a.sortOrder - b.sortOrder) };
    });
    recordActivity(actor, 'ADMIN', 'Saved collection', collection.name);
    notifyAdmin(`Saved collection "${collection.name}"`);
  };

  const deleteCollection = (collectionId: string) => {
    setState((prev) => ({
      ...prev,
      collections: prev.collections.filter((c) => c.id !== collectionId),
    }));
    notifyAdmin('Collection deleted', 'info');
  };

  // --- Inventory ---
  const adjustVariantStock = (
    productId: string,
    variantId: string,
    newStock: number,
    reason: string,
    actor = 'Inventory Manager',
  ) => {
    const safeStock = Math.max(0, Math.floor(newStock));
    setState((prev) => {
      const prod = prev.products.find((p) => p.id === productId);
      const variant = prod?.variants.find((v) => v.id === variantId);
      if (!prod || !variant) return prev;
      const diff = safeStock - variant.stock;
      const movement = {
        id: `inv-${Date.now()}`,
        productId: prod.id,
        productName: prod.name,
        sku: variant.sku,
        variantLabel: `${variant.color.name} / ${variant.size}`,
        change: diff,
        previousStock: variant.stock,
        newStock: safeStock,
        reason: reason || 'Manual studio adjustment',
        actor,
        timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
      };
      return {
        ...prev,
        products: prev.products.map((p) =>
          p.id !== productId
            ? p
            : {
              ...p,
              variants: p.variants.map((v) =>
                v.id === variantId ? { ...v, stock: safeStock } : v,
              ),
            },
        ),
        inventoryHistory: [movement, ...prev.inventoryHistory],
      };
    });
    notifyAdmin('Inventory stock level updated');
  };

  // --- Homepage Builder ---
  const updateHomepageDraft = (sections: HomepageSection[]) => {
    setState((prev) => ({
      ...prev,
      homepageDraft: sections.map((s, idx) => ({ ...s, order: idx + 1 })),
    }));
  };

  const publishHomepage = (actor = 'Admin') => {
    setState((prev) => {
      const next = {
        ...prev,
        homepagePublished: structuredClone(prev.homepageDraft),
      };
      cmsService.saveState(next);
      return next;
    });
    recordActivity(actor, 'CONTENT_MANAGER', 'Published homepage layout', 'Storefront Homepage');
    notifyAdmin('Homepage changes published to live storefront');
  };

  const discardHomepageDraft = () => {
    setState((prev) => ({
      ...prev,
      homepageDraft: structuredClone(prev.homepagePublished),
    }));
    notifyAdmin('Draft reverted to currently published homepage', 'info');
  };

  const publishAnnouncementBar = (config: AnnouncementBarConfig, actor = 'Admin') => {
    setState((prev) => {
      const patchList = (list: HomepageSection[]) => {
        const exists = list.some((s) => s.type === 'announcement_bar');
        if (!exists) {
          return [
            applyAnnouncementConfigToSection(
              {
                id: 'sec-announcement',
                type: 'announcement_bar',
                label: 'Announcement Bar',
                enabled: config.enabled,
                order: 1,
                heading: '',
                subtitle: '',
                description: '',
                image: '',
                mobileImage: '',
                ctaText: 'SHOP SALE',
                ctaUrl: '/shop',
                backgroundColor: '#111111',
              },
              config,
            ),
            ...list.map((s, idx) => ({ ...s, order: idx + 2 })),
          ];
        }
        return list.map((s) =>
          s.type === 'announcement_bar' ? applyAnnouncementConfigToSection(s, config) : s,
        );
      };

      const next: CmsState = {
        ...prev,
        homepageDraft: patchList(prev.homepageDraft),
        homepagePublished: patchList(prev.homepagePublished),
      };
      cmsService.saveState(next);
      return next;
    });
    recordActivity(actor, 'CONTENT_MANAGER', 'Published top announcement banner', 'Announcement Bar');
    notifyAdmin('Top announcement banner published live to storefront');
  };

  // --- Banners ---
  const saveBanner = (banner: BannerCampaign, actor = 'Admin') => {
    setState((prev) => {
      const exists = prev.banners.some((b) => b.id === banner.id);
      const banners = exists
        ? prev.banners.map((b) => (b.id === banner.id ? banner : b))
        : [...prev.banners, banner];
      return { ...prev, banners: banners.sort((a, b) => a.priority - b.priority) };
    });
    recordActivity(actor, 'CONTENT_MANAGER', 'Saved campaign banner', banner.title);
    notifyAdmin(`Saved campaign "${banner.title}"`);
  };

  const deleteBanner = (bannerId: string) => {
    setState((prev) => ({
      ...prev,
      banners: prev.banners.filter((b) => b.id !== bannerId),
    }));
    notifyAdmin('Campaign deleted', 'info');
  };

  // --- Navigation & Mega Menu ---
  const updateMegaMenuDraft = (slug: DepartmentSlug, menu: AdminMegaMenu) => {
    setState((prev) => ({
      ...prev,
      megaMenusDraft: {
        ...prev.megaMenusDraft,
        [slug]: menu,
      },
    }));
  };

  const publishMegaMenus = (actor = 'Admin') => {
    setState((prev) => ({
      ...prev,
      megaMenusPublished: structuredClone(prev.megaMenusDraft),
    }));
    recordActivity(actor, 'CONTENT_MANAGER', 'Published mega menu changes', 'Navigation & Mega Menu');
    notifyAdmin('Navigation & Mega Menu published to storefront');
  };

  const discardMegaMenuDraft = () => {
    setState((prev) => ({
      ...prev,
      megaMenusDraft: structuredClone(prev.megaMenusPublished),
    }));
    notifyAdmin('Mega menu draft discarded', 'info');
  };

  // --- Media Library ---
  const addMediaAsset = (asset: MediaAsset, actor = 'Admin') => {
    setState((prev) => ({
      ...prev,
      media: [asset, ...prev.media],
    }));
    recordActivity(actor, 'CONTENT_MANAGER', 'Uploaded media asset', asset.name);
    notifyAdmin(`Uploaded "${asset.name}" to ${asset.folder}`);
  };

  const updateMediaAsset = (asset: MediaAsset) => {
    setState((prev) => ({
      ...prev,
      media: prev.media.map((m) => (m.id === asset.id ? asset : m)),
    }));
    notifyAdmin(`Updated asset "${asset.name}"`);
  };

  const deleteMediaAsset = (assetId: string) => {
    setState((prev) => ({
      ...prev,
      media: prev.media.filter((m) => m.id !== assetId),
    }));
    notifyAdmin('Media asset removed', 'info');
  };

  // --- Orders ---
  const updateOrderFulfillment = (
    orderId: string,
    fulfillmentStatus: OrderFulfillmentStatus,
    courier?: string,
    trackingNumber?: string,
    actor = 'Admin',
  ) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId
          ? {
            ...o,
            fulfillmentStatus,
            courier: courier ?? o.courier,
            trackingNumber: trackingNumber ?? o.trackingNumber,
            paymentStatus:
              fulfillmentStatus === 'Returned' || fulfillmentStatus === 'Cancelled'
                ? 'Refunded'
                : o.paymentStatus,
          }
          : o,
      ),
    }));
    recordActivity(actor, 'ADMIN', `Updated order status to ${fulfillmentStatus}`, `#${orderId}`);
    notifyAdmin(`Order #${orderId} updated to ${fulfillmentStatus}`);
  };

  const createStorefrontOrder: CmsContextValue['createStorefrontOrder'] = (params) => {
    const orderId = `ENC-2026-${Math.floor(8420 + Math.random() * 1500)}`;
    const tax = Math.round((params.subtotal * state.settings.taxRatePercent) / 100);
    const emailNorm = params.customerEmail.trim().toLowerCase();
    const today = new Date().toISOString().slice(0, 10);
    const phone = params.customerPhone?.trim() || '+91 98200 10026';
    const city = params.city?.trim() || 'Mumbai';

    setState((prev) => {
      const existingCustomer = prev.customers.find(
        (c) => c.email.toLowerCase() === emailNorm,
      );
      const customerId = existingCustomer?.id ?? `cust-${Date.now().toString().slice(-5)}`;
      const updatedCustomers = existingCustomer
        ? prev.customers.map((c) =>
          c.id === existingCustomer.id
            ? {
              ...c,
              name: params.customerName,
              phone,
              city,
              totalOrders: c.totalOrders + 1,
              totalSpent: c.totalSpent + params.total,
              status: c.totalSpent + params.total >= 35000 ? ('VIP' as const) : ('Active' as const),
            }
            : c,
        )
        : [
          {
            id: customerId,
            name: params.customerName,
            email: emailNorm,
            phone,
            city,
            registeredAt: today,
            totalOrders: 1,
            totalSpent: params.total,
            status: params.total >= 35000 ? ('VIP' as const) : ('Active' as const),
          },
          ...prev.customers,
        ];

      return {
        ...prev,
        customers: updatedCustomers,
        orders: [
          {
            id: orderId,
            customerId,
            customerName: params.customerName,
            customerEmail: emailNorm,
            customerPhone: phone,
            shippingAddress: params.shippingAddress,
            orderDate: today,
            items: params.items.map((it) => ({
              productId: it.product.id,
              name: it.product.name,
              sku: `${it.product.id.toUpperCase()}-${it.size}`,
              image: it.product.image,
              size: it.size,
              colorName: it.colorName,
              quantity: it.quantity,
              unitPrice: it.product.price,
            })),
            subtotal: params.subtotal,
            shipping: params.shipping,
            tax,
            discount: params.discount,
            total: params.total,
            paymentMethod: params.paymentMethod || 'Razorpay UPI',
            paymentStatus: params.paymentStatus || 'Paid',
            fulfillmentStatus: 'Confirmed',
            notes: params.notes?.trim() || undefined,
          },
          ...prev.orders,
        ],
        coupons: params.couponCode
          ? prev.coupons.map((c) =>
            c.code.toUpperCase() === params.couponCode?.toUpperCase()
              ? { ...c, usedCount: c.usedCount + 1 }
              : c,
          )
          : prev.coupons,
      };
    });
    return orderId;
  };

  // --- Coupons ---
  const saveCoupon = (coupon: Coupon, actor = 'Admin') => {
    setState((prev) => {
      const normalized = { ...coupon, code: coupon.code.trim().toUpperCase() };
      const exists = prev.coupons.some((c) => c.id === normalized.id);
      const coupons = exists
        ? prev.coupons.map((c) => (c.id === normalized.id ? normalized : c))
        : [normalized, ...prev.coupons];
      return { ...prev, coupons };
    });
    recordActivity(actor, 'ADMIN', 'Saved discount code', coupon.code.toUpperCase());
    notifyAdmin(`Saved coupon "${coupon.code.toUpperCase()}"`);
  };

  const deleteCoupon = (couponId: string) => {
    setState((prev) => ({
      ...prev,
      coupons: prev.coupons.filter((c) => c.id !== couponId),
    }));
    notifyAdmin('Discount code deleted', 'info');
  };

  const validateCoupon = (code: string, subtotal: number) => {
    const normalized = code.trim().toUpperCase();
    const coupon = state.coupons.find((c) => c.code.toUpperCase() === normalized);
    if (!coupon) {
      return { valid: false, discount: 0, message: 'Invalid promo code. Try WINTER2026.' };
    }
    if (!coupon.active) {
      return { valid: false, discount: 0, message: 'This promo code is currently inactive.' };
    }
    if (coupon.usedCount >= coupon.usageLimit) {
      return { valid: false, discount: 0, message: 'This promo code has reached its usage limit.' };
    }
    if (coupon.expiryDate && new Date(coupon.expiryDate) < new Date()) {
      return { valid: false, discount: 0, message: 'This promo code has expired.' };
    }
    if (subtotal < coupon.minPurchase) {
      return {
        valid: false,
        discount: 0,
        message: `Minimum order value of ₹${coupon.minPurchase.toLocaleString('en-IN')} required.`,
      };
    }
    const discount =
      coupon.type === 'percentage'
        ? Math.round((subtotal * coupon.value) / 100)
        : Math.min(subtotal, coupon.value);
    return { valid: true, discount, coupon };
  };

  // --- Reviews, Subscribers, Editorial Pages ---
  const updateReviewStatus = (
    reviewId: string,
    status: ProductReview['status'],
    reply?: string,
  ) => {
    setState((prev) => ({
      ...prev,
      reviews: prev.reviews.map((r) =>
        r.id === reviewId ? { ...r, status, reply: reply !== undefined ? reply : r.reply } : r,
      ),
    }));
    notifyAdmin(`Review marked as ${status}`);
  };

  const deleteReview = (reviewId: string) => {
    setState((prev) => ({
      ...prev,
      reviews: prev.reviews.filter((r) => r.id !== reviewId),
    }));
    notifyAdmin('Review deleted', 'info');
  };

  const addSubscriber = (email: string, source = 'Storefront Footer') => {
    const normalized = email.trim().toLowerCase();
    if (!normalized) return;
    setState((prev) => {
      if (prev.subscribers.some((s) => s.email.toLowerCase() === normalized)) return prev;
      return {
        ...prev,
        subscribers: [
          {
            id: `sub-${Date.now()}`,
            email: normalized,
            subscribedAt: new Date().toISOString().slice(0, 10),
            source,
            status: 'Subscribed',
          },
          ...prev.subscribers,
        ],
      };
    });
  };

  const toggleSubscriberStatus = (id: string) => {
    setState((prev) => ({
      ...prev,
      subscribers: prev.subscribers.map((s) =>
        s.id === id
          ? { ...s, status: s.status === 'Subscribed' ? 'Unsubscribed' : 'Subscribed' }
          : s,
      ),
    }));
  };

  const saveEditorialPage = (page: EditorialPageItem, actor = 'Admin') => {
    setState((prev) => {
      const exists = prev.editorialPages.some((p) => p.id === page.id);
      const editorialPages = exists
        ? prev.editorialPages.map((p) => (p.id === page.id ? page : p))
        : [page, ...prev.editorialPages];
      return { ...prev, editorialPages };
    });
    recordActivity(actor, 'CONTENT_MANAGER', 'Saved editorial page', page.title);
    notifyAdmin(`Saved "${page.title}"`);
  };

  // --- Settings & Admin Users ---
  const updateSettings = (settings: StoreSettings, actor = 'Super Admin') => {
    setState((prev) => ({ ...prev, settings }));
    recordActivity(actor, 'SUPER_ADMIN', 'Updated store settings', settings.storeName);
    notifyAdmin('Store settings saved and synced to storefront');
  };

  const saveAdminUser = (user: AdminUser, actor = 'Super Admin') => {
    setState((prev) => {
      const exists = prev.adminUsers.some((u) => u.id === user.id);
      const adminUsers = exists
        ? prev.adminUsers.map((u) => (u.id === user.id ? user : u))
        : [...prev.adminUsers, user];
      return { ...prev, adminUsers };
    });
    recordActivity(actor, 'SUPER_ADMIN', 'Saved admin user', `${user.name} (${user.role})`);
    notifyAdmin(`Saved admin account for ${user.name}`);
  };

  const toggleAdminUserStatus = (userId: string) => {
    setState((prev) => ({
      ...prev,
      adminUsers: prev.adminUsers.map((u) =>
        u.id === userId
          ? { ...u, status: u.status === 'Active' ? 'Suspended' : 'Active' }
          : u,
      ),
    }));
    notifyAdmin('Admin user status updated', 'info');
  };

  const publishedProducts = useMemo(
    () => state.products.filter((p) => p.status === 'Published'),
    [state.products],
  );

  const hasUnpublishedHomepage = useMemo(
    () => JSON.stringify(state.homepageDraft) !== JSON.stringify(state.homepagePublished),
    [state.homepageDraft, state.homepagePublished],
  );

  const hasUnpublishedMegaMenus = useMemo(
    () => JSON.stringify(state.megaMenusDraft) !== JSON.stringify(state.megaMenusPublished),
    [state.megaMenusDraft, state.megaMenusPublished],
  );

  return (
    <CmsContext.Provider
      value={{
        state,
        isMockMode: cmsService.mode === 'mock-local',
        publishedProducts,
        hasUnpublishedHomepage,
        hasUnpublishedMegaMenus,
        adminToast,
        notifyAdmin,
        recordActivity,
        resetDemoData,
        saveProduct,
        deleteProduct,
        duplicateProduct,
        bulkUpdateProductStatus,
        bulkDeleteProducts,
        saveCategory,
        deleteCategory,
        reorderCategory,
        saveCollection,
        deleteCollection,
        adjustVariantStock,
        updateHomepageDraft,
        publishHomepage,
        discardHomepageDraft,
        publishAnnouncementBar,
        saveBanner,
        deleteBanner,
        updateMegaMenuDraft,
        publishMegaMenus,
        discardMegaMenuDraft,
        addMediaAsset,
        updateMediaAsset,
        deleteMediaAsset,
        updateOrderFulfillment,
        createStorefrontOrder,
        saveCoupon,
        deleteCoupon,
        validateCoupon,
        updateReviewStatus,
        deleteReview,
        addSubscriber,
        toggleSubscriberStatus,
        saveEditorialPage,
        updateSettings,
        saveAdminUser,
        toggleAdminUserStatus,
      }}
    >
      {children}
    </CmsContext.Provider>
  );
};

export function useCms(): CmsContextValue {
  const ctx = useContext(CmsContext);
  if (!ctx) {
    throw new Error('useCms must be used within CmsProvider');
  }
  return ctx;
}
