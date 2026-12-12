import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { CartItem, Product, ProductColor } from '../types/store';
import { PRODUCTS } from '../data/products';
import { useCms } from './CmsContext';

export interface FlyItem {
  id: string;
  image: string;
  label: string;
  target: 'bag' | 'wishlist';
  startX: number;
  startY: number;
  endX: number;
  endY: number;
}

interface StoreContextValue {
  cart: CartItem[];
  wishlistIds: string[];
  cartCount: number;
  wishlistCount: number;
  cartSubtotal: number;
  isCartOpen: boolean;
  isWishlistOpen: boolean;
  isSearchOpen: boolean;
  isAccountOpen: boolean;
  isAppModalOpen: boolean;
  isCallModalOpen: boolean;
  quickViewProduct: Product | null;
  toastMessage: string | null;
  flyItems: FlyItem[];
  bagPulseCount: number;
  wishlistPulseCount: number;
  bagButtonRef: React.RefObject<HTMLButtonElement | null>;
  wishlistButtonRef: React.RefObject<HTMLButtonElement | null>;
  openCart: () => void;
  closeCart: () => void;
  openWishlist: () => void;
  closeWishlist: () => void;
  openSearch: () => void;
  closeSearch: () => void;
  openAccount: () => void;
  closeAccount: () => void;
  openAppModal: () => void;
  closeAppModal: () => void;
  openCallModal: () => void;
  closeCallModal: () => void;
  setQuickViewProduct: (product: Product | null) => void;
  addToCart: (
    product: Product,
    size: string,
    color?: ProductColor,
    openDrawer?: boolean,
    sourceEl?: HTMLElement | null,
  ) => void;
  removeFromCart: (key: string) => void;
  updateQuantity: (key: string, delta: number) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string, sourceEl?: HTMLElement | null) => void;
  isWishlisted: (productId: string) => boolean;
  showToast: (message: string) => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

const CART_STORAGE_KEY = 'encripted_cart_v1';
const WISHLIST_STORAGE_KEY = 'encripted_wishlist_v1';
const FLIGHT_DURATION_MS = 780;

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { publishedProducts } = useCms();
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved) as CartItem[];
      }
    } catch {
      // Ignore storage errors
    }
    return [
      {
        key: `${PRODUCTS[0].id}::L::${PRODUCTS[0].colors[0].name}`,
        product: PRODUCTS[0],
        size: 'L',
        color: PRODUCTS[0].colors[0],
        quantity: 1,
      },
    ];
  });

  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(WISHLIST_STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved) as string[];
      }
    } catch {
      // Ignore storage errors
    }
    return [PRODUCTS[1].id, PRODUCTS[4].id];
  });

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [isAppModalOpen, setIsAppModalOpen] = useState(false);
  const [isCallModalOpen, setIsCallModalOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [flyItems, setFlyItems] = useState<FlyItem[]>([]);
  const [bagPulseCount, setBagPulseCount] = useState(0);
  const [wishlistPulseCount, setWishlistPulseCount] = useState(0);

  const bagButtonRef = useRef<HTMLButtonElement | null>(null);
  const wishlistButtonRef = useRef<HTMLButtonElement | null>(null);
  const publishedProductsRef = useRef(publishedProducts);
  publishedProductsRef.current = publishedProducts;

  const isFirstCartMount = useRef(true);
  useEffect(() => {
    if (isFirstCartMount.current) {
      isFirstCartMount.current = false;
      return;
    }
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage errors
    }
  }, [cart]);

  const isFirstWishlistMount = useRef(true);
  useEffect(() => {
    if (isFirstWishlistMount.current) {
      isFirstWishlistMount.current = false;
      return;
    }
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistIds));
    } catch {
      // Ignore storage errors
    }
  }, [wishlistIds]);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const launchFlight = useCallback(
    (
      image: string,
      label: string,
      target: 'bag' | 'wishlist',
      sourceEl?: HTMLElement | null,
    ): boolean => {
      const destEl = target === 'bag' ? bagButtonRef.current : wishlistButtonRef.current;
      if (!destEl) return false;

      const destRect = destEl.getBoundingClientRect();
      const srcRect = sourceEl?.getBoundingClientRect();

      const startX = srcRect ? srcRect.left + srcRect.width / 2 : window.innerWidth * 0.5;
      const startY = srcRect ? srcRect.top + srcRect.height / 2 : window.innerHeight * 0.55;
      const endX = destRect.left + destRect.width / 2;
      const endY = destRect.top + destRect.height / 2;

      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setFlyItems((prev) => [
        ...prev,
        { id, image, label, target, startX, startY, endX, endY },
      ]);

      window.setTimeout(() => {
        if (target === 'bag') {
          setBagPulseCount((c) => c + 1);
        } else {
          setWishlistPulseCount((c) => c + 1);
        }
      }, FLIGHT_DURATION_MS - 110);

      window.setTimeout(() => {
        setFlyItems((prev) => prev.filter((item) => item.id !== id));
      }, FLIGHT_DURATION_MS + 90);

      return true;
    },
    [],
  );

  const addToCart = useCallback(
    (
      product: Product,
      size: string,
      color: ProductColor = product.colors[0],
      openDrawer = true,
      sourceEl?: HTMLElement | null,
    ) => {
      const key = `${product.id}::${size}::${color.name}`;
      const didLaunch = launchFlight(product.image, product.name, 'bag', sourceEl);

      const commitItem = () => {
        setCart((prev) => {
          const existing = prev.find((item) => item.key === key);
          if (existing) {
            return prev.map((item) =>
              item.key === key ? { ...item, quantity: item.quantity + 1 } : item,
            );
          }
          return [...prev, { key, product, size, color, quantity: 1 }];
        });
      };

      if (didLaunch) {
        window.setTimeout(() => {
          commitItem();
          showToast(`Added ${product.name} (${size}) to bag`);
        }, FLIGHT_DURATION_MS - 120);

        if (openDrawer) {
          window.setTimeout(() => {
            setIsCartOpen(true);
          }, FLIGHT_DURATION_MS + 180);
        }
      } else {
        commitItem();
        if (openDrawer) {
          setIsCartOpen(true);
        } else {
          showToast(`Added ${product.name} (${size}) to bag`);
        }
      }
    },
    [launchFlight, showToast],
  );

  const removeFromCart = useCallback((key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const updateQuantity = useCallback((key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item,
        )
        .filter((item) => item.quantity > 0),
    );
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const wishlistSet = useMemo(() => new Set(wishlistIds), [wishlistIds]);
  const wishlistSetRef = useRef(wishlistSet);
  wishlistSetRef.current = wishlistSet;

  const toggleWishlist = useCallback(
    (productId: string, sourceEl?: HTMLElement | null) => {
      const product =
        publishedProductsRef.current.find((p) => p.id === productId) ??
        PRODUCTS.find((p) => p.id === productId);
      const exists = wishlistSetRef.current.has(productId);

      if (exists) {
        setWishlistIds((prev) => prev.filter((id) => id !== productId));
        if (product) showToast(`Removed ${product.name} from wishlist`);
        return;
      }

      const didLaunch = product
        ? launchFlight(product.image, product.name, 'wishlist', sourceEl)
        : false;

      if (didLaunch && product) {
        window.setTimeout(() => {
          setWishlistIds((prev) => (prev.includes(productId) ? prev : [...prev, productId]));
          showToast(`Saved ${product.name} to wishlist`);
        }, FLIGHT_DURATION_MS - 140);
      } else {
        setWishlistIds((prev) => (prev.includes(productId) ? prev : [...prev, productId]));
        if (product) showToast(`Saved ${product.name} to wishlist`);
      }
    },
    [launchFlight, showToast],
  );

  const isWishlisted = useCallback(
    (productId: string) => wishlistSet.has(productId),
    [wishlistSet],
  );

  const openCart = useCallback(() => setIsCartOpen(true), []);
  const closeCart = useCallback(() => setIsCartOpen(false), []);
  const openWishlist = useCallback(() => setIsWishlistOpen(true), []);
  const closeWishlist = useCallback(() => setIsWishlistOpen(false), []);
  const openSearch = useCallback(() => setIsSearchOpen(true), []);
  const closeSearch = useCallback(() => setIsSearchOpen(false), []);
  const openAccount = useCallback(() => setIsAccountOpen(true), []);
  const closeAccount = useCallback(() => setIsAccountOpen(false), []);
  const openAppModal = useCallback(() => setIsAppModalOpen(true), []);
  const closeAppModal = useCallback(() => setIsAppModalOpen(false), []);
  const openCallModal = useCallback(() => setIsCallModalOpen(true), []);
  const closeCallModal = useCallback(() => setIsCallModalOpen(false), []);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart],
  );

  const wishlistCount = wishlistIds.length;

  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    [cart],
  );

  const value = useMemo<StoreContextValue>(
    () => ({
      cart,
      wishlistIds,
      cartCount,
      wishlistCount,
      cartSubtotal,
      isCartOpen,
      isWishlistOpen,
      isSearchOpen,
      isAccountOpen,
      isAppModalOpen,
      isCallModalOpen,
      quickViewProduct,
      toastMessage,
      flyItems,
      bagPulseCount,
      wishlistPulseCount,
      bagButtonRef,
      wishlistButtonRef,
      openCart,
      closeCart,
      openWishlist,
      closeWishlist,
      openSearch,
      closeSearch,
      openAccount,
      closeAccount,
      openAppModal,
      closeAppModal,
      openCallModal,
      closeCallModal,
      setQuickViewProduct,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      toggleWishlist,
      isWishlisted,
      showToast,
    }),
    [
      cart,
      wishlistIds,
      cartCount,
      wishlistCount,
      cartSubtotal,
      isCartOpen,
      isWishlistOpen,
      isSearchOpen,
      isAccountOpen,
      isAppModalOpen,
      isCallModalOpen,
      quickViewProduct,
      toastMessage,
      flyItems,
      bagPulseCount,
      wishlistPulseCount,
      openCart,
      closeCart,
      openWishlist,
      closeWishlist,
      openSearch,
      closeSearch,
      openAccount,
      closeAccount,
      openAppModal,
      closeAppModal,
      openCallModal,
      closeCallModal,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      toggleWishlist,
      isWishlisted,
      showToast,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used within StoreProvider');
  }
  return ctx;
}
