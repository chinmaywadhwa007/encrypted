import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { BrowserRouter, Link, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { PhoneCall } from 'lucide-react';
import { CmsProvider } from './context/CmsContext';
import { AdminAuthProvider } from './context/AdminAuthContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { CustomerAuthProvider } from './context/CustomerAuthContext';
import { themeToInlineStyle } from './admin/utils/themeUtils';
import { StoreProvider, useStore } from './context/StoreContext';
import { AnnouncementBar } from './components/layout/AnnouncementBar';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { ScrollToTop } from './components/layout/ScrollToTop';
import { ToastBanner } from './components/drawers/ToastBanner';
import { FlyToBagOverlay } from './components/drawers/FlyToBagOverlay';
import { HomePage } from './pages/HomePage';
import { ProtectedCustomerRoute } from './components/account/ProtectedCustomerRoute';

// Lazy-loaded Storefront Overlays (kept out of initial homepage critical path)
const CartDrawer = lazy(() =>
  import('./components/drawers/CartDrawer').then((m) => ({ default: m.CartDrawer })),
);
const WishlistDrawer = lazy(() =>
  import('./components/drawers/WishlistDrawer').then((m) => ({ default: m.WishlistDrawer })),
);
const SearchOverlay = lazy(() =>
  import('./components/drawers/SearchOverlay').then((m) => ({ default: m.SearchOverlay })),
);
const AccountModal = lazy(() =>
  import('./components/drawers/AccountModal').then((m) => ({ default: m.AccountModal })),
);
const AppDownloadModal = lazy(() =>
  import('./components/drawers/AppDownloadModal').then((m) => ({ default: m.AppDownloadModal })),
);
const CallConciergeModal = lazy(() =>
  import('./components/drawers/CallConciergeModal').then((m) => ({
    default: m.CallConciergeModal,
  })),
);
const QuickViewModal = lazy(() =>
  import('./components/product/QuickViewModal').then((m) => ({ default: m.QuickViewModal })),
);

// Lazy-loaded Storefront Pages
const CatalogPage = lazy(() =>
  import('./pages/CatalogPage').then((m) => ({ default: m.CatalogPage })),
);
const ProductDetailPage = lazy(() =>
  import('./pages/ProductDetailPage').then((m) => ({ default: m.ProductDetailPage })),
);
const LookbookPage = lazy(() =>
  import('./pages/LookbookPage').then((m) => ({ default: m.LookbookPage })),
);
const BrandStoryPage = lazy(() =>
  import('./pages/BrandStoryPage').then((m) => ({ default: m.BrandStoryPage })),
);
const TrackOrderPage = lazy(() =>
  import('./pages/TrackOrderPage').then((m) => ({ default: m.TrackOrderPage })),
);
const HelpPage = lazy(() =>
  import('./pages/HelpPage').then((m) => ({ default: m.HelpPage })),
);
const CheckoutPage = lazy(() =>
  import('./pages/CheckoutPage').then((m) => ({ default: m.CheckoutPage })),
);

// Lazy-loaded Auth & Customer Account Pages
const SignInPage = lazy(() =>
  import('./pages/auth/SignInPage').then((m) => ({ default: m.SignInPage })),
);
const RegisterPage = lazy(() =>
  import('./pages/auth/RegisterPage').then((m) => ({ default: m.RegisterPage })),
);
const ForgotPasswordPage = lazy(() =>
  import('./pages/auth/ForgotPasswordPage').then((m) => ({ default: m.ForgotPasswordPage })),
);
const ResetPasswordPage = lazy(() =>
  import('./pages/auth/ResetPasswordPage').then((m) => ({ default: m.ResetPasswordPage })),
);
const CustomerAccountPage = lazy(() =>
  import('./pages/account/CustomerAccountPage').then((m) => ({ default: m.CustomerAccountPage })),
);

// Lazy-loaded Admin Suite (zero bytes downloaded by regular storefront shoppers)
const AdminLayout = lazy(() =>
  import('./admin/layout/AdminLayout').then((m) => ({ default: m.AdminLayout })),
);
const AdminLoginPage = lazy(() =>
  import('./admin/pages/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage })),
);
const AdminDashboardPage = lazy(() =>
  import('./admin/pages/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage })),
);
const AdminProductsPage = lazy(() =>
  import('./admin/pages/AdminProductsPage').then((m) => ({ default: m.AdminProductsPage })),
);
const AdminProductEditorPage = lazy(() =>
  import('./admin/pages/AdminProductEditorPage').then((m) => ({
    default: m.AdminProductEditorPage,
  })),
);
const AdminCategoriesPage = lazy(() =>
  import('./admin/pages/AdminCategoriesPage').then((m) => ({ default: m.AdminCategoriesPage })),
);
const AdminCollectionsPage = lazy(() =>
  import('./admin/pages/AdminCollectionsPage').then((m) => ({ default: m.AdminCollectionsPage })),
);
const AdminInventoryPage = lazy(() =>
  import('./admin/pages/AdminInventoryPage').then((m) => ({ default: m.AdminInventoryPage })),
);
const AdminOrdersPage = lazy(() =>
  import('./admin/pages/AdminOrdersPage').then((m) => ({ default: m.AdminOrdersPage })),
);
const AdminCustomersPage = lazy(() =>
  import('./admin/pages/AdminCustomersPage').then((m) => ({ default: m.AdminCustomersPage })),
);
const AdminDiscountsPage = lazy(() =>
  import('./admin/pages/AdminDiscountsPage').then((m) => ({ default: m.AdminDiscountsPage })),
);
const AdminHomepageBuilderPage = lazy(() =>
  import('./admin/pages/AdminHomepageBuilderPage').then((m) => ({
    default: m.AdminHomepageBuilderPage,
  })),
);
const AdminThemeCustomizerPage = lazy(() =>
  import('./admin/pages/AdminThemeCustomizerPage').then((m) => ({
    default: m.AdminThemeCustomizerPage,
  })),
);
const AdminBannersPage = lazy(() =>
  import('./admin/pages/AdminBannersPage').then((m) => ({ default: m.AdminBannersPage })),
);
const AdminMegaMenuPage = lazy(() =>
  import('./admin/pages/AdminMegaMenuPage').then((m) => ({ default: m.AdminMegaMenuPage })),
);
const AdminPagesEditorialPage = lazy(() =>
  import('./admin/pages/AdminPagesEditorialPage').then((m) => ({
    default: m.AdminPagesEditorialPage,
  })),
);
const AdminMediaLibraryPage = lazy(() =>
  import('./admin/pages/AdminMediaLibraryPage').then((m) => ({
    default: m.AdminMediaLibraryPage,
  })),
);
const AdminAnalyticsPage = lazy(() =>
  import('./admin/pages/AdminAnalyticsPage').then((m) => ({ default: m.AdminAnalyticsPage })),
);
const AdminReviewsPage = lazy(() =>
  import('./admin/pages/AdminReviewsPage').then((m) => ({ default: m.AdminReviewsPage })),
);
const AdminNewsletterPage = lazy(() =>
  import('./admin/pages/AdminNewsletterPage').then((m) => ({ default: m.AdminNewsletterPage })),
);
const AdminSettingsPage = lazy(() =>
  import('./admin/pages/AdminSettingsPage').then((m) => ({ default: m.AdminSettingsPage })),
);

const RouteLoadingFallback: React.FC = () => (
  <div
    style={{ backgroundColor: 'var(--color-background)', color: 'var(--color-text-muted)' }}
    className="min-h-[60vh] w-full flex items-center justify-center px-6"
  >
    <div className="flex flex-col items-center gap-3">
      <div
        style={{ borderColor: 'var(--color-border)', borderTopColor: 'var(--color-primary)' }}
        className="w-6 h-6 rounded-full border-2 animate-spin"
      />
      <span className="text-[10px] tracking-[0.26em] uppercase">Loading</span>
    </div>
  </div>
);

/**
 * Mounts lazy overlays on first activation and keeps them mounted afterward so
 * Framer Motion exit animations always finish cleanly.
 */
const LazyOverlayGate: React.FC<{ active: boolean; children: React.ReactNode }> = ({
  active,
  children,
}) => {
  const [mounted, setMounted] = useState(active);
  useEffect(() => {
    if (active && !mounted) {
      setMounted(true);
    }
  }, [active, mounted]);
  if (!mounted) return null;
  return <Suspense fallback={null}>{children}</Suspense>;
};

const StorefrontOverlays: React.FC = () => {
  const {
    isCartOpen,
    isWishlistOpen,
    isSearchOpen,
    isAccountOpen,
    isAppModalOpen,
    isCallModalOpen,
    openCallModal,
    quickViewProduct,
  } = useStore();

  const hasActiveOverlay =
    isCartOpen ||
    isWishlistOpen ||
    isSearchOpen ||
    isAccountOpen ||
    isAppModalOpen ||
    isCallModalOpen ||
    Boolean(quickViewProduct);

  return (
    <>
      <LazyOverlayGate active={isCartOpen}>
        <CartDrawer />
      </LazyOverlayGate>
      <LazyOverlayGate active={isWishlistOpen}>
        <WishlistDrawer />
      </LazyOverlayGate>
      <LazyOverlayGate active={isSearchOpen}>
        <SearchOverlay />
      </LazyOverlayGate>
      <LazyOverlayGate active={isAccountOpen}>
        <AccountModal />
      </LazyOverlayGate>
      <LazyOverlayGate active={isAppModalOpen}>
        <AppDownloadModal />
      </LazyOverlayGate>
      <LazyOverlayGate active={isCallModalOpen}>
        <CallConciergeModal />
      </LazyOverlayGate>
      <LazyOverlayGate active={Boolean(quickViewProduct)}>
        <QuickViewModal />
      </LazyOverlayGate>

      {/* Floating Concierge Call Trigger */}
      {!hasActiveOverlay && (
        <button
          type="button"
          onClick={openCallModal}
          aria-label="Call studio concierge"
          style={{
            backgroundColor: 'var(--color-primary)',
            color: 'var(--color-btn-text)',
            borderColor: 'color-mix(in srgb, var(--color-surface) 28%, transparent)',
            borderRadius: 'var(--radius-button)',
          }}
          className="fixed bottom-5 right-5 z-30 border shadow-[0_14px_32px_rgba(48,41,35,0.28)] px-4 py-3 inline-flex items-center gap-2.5 text-[10px] font-semibold tracking-[0.2em] uppercase hover:opacity-90 transition-opacity cursor-pointer"
        >
          <PhoneCall className="w-3.5 h-3.5 shrink-0" strokeWidth={1.7} />
          <span className="hidden sm:inline">Call Concierge</span>
        </button>
      )}

      <FlyToBagOverlay />
      <ToastBanner />
    </>
  );
};

const StorefrontLayout: React.FC = () => {
  const { activeStorefrontTheme, isLiveDraftPreview, setLiveDraftPreview, publishTheme } =
    useTheme();

  const themeStyle = useMemo(
    () => themeToInlineStyle(activeStorefrontTheme),
    [activeStorefrontTheme],
  );

  return (
    <div
      style={themeStyle}
      data-btn-style={activeStorefrontTheme.components.buttonStyle}
      data-card-style={activeStorefrontTheme.components.productCardStyle}
      className="storefront-shell min-h-screen flex flex-col"
    >
      {/* Floating Bar Only Shown While Admin Explicitly Previews an Unpublished Draft Theme */}
      {isLiveDraftPreview && (
        <div className="sticky top-0 z-[60] bg-[#171717] text-[#F5F4F0] border-b border-[#A99B89]/40 px-4 py-2 flex flex-wrap items-center justify-between gap-3 text-[11px] font-sans-clean">
          <div className="flex items-center gap-2.5">
            <span className="px-2 py-0.5 bg-[#A99B89] text-[#171717] text-[9px] font-semibold tracking-[0.18em] uppercase">
              DRAFT THEME PREVIEW
            </span>
            <span>
              Viewing unpublished theme: <strong>{activeStorefrontTheme.name}</strong>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => publishTheme('Admin')}
              className="px-3.5 py-1 bg-[#F5F4F0] text-[#171717] text-[10px] font-semibold tracking-[0.16em] uppercase hover:bg-[#EAE7E0] cursor-pointer"
            >
              Publish Live
            </button>
            <Link
              to="/admin/theme"
              onClick={() => setLiveDraftPreview(false)}
              className="px-3.5 py-1 border border-white/25 text-[#F5F4F0] text-[10px] tracking-[0.16em] uppercase hover:border-white"
            >
              Back to Customizer
            </Link>
          </div>
        </div>
      )}

      {/* A. Announcement Bar */}
      <AnnouncementBar />
      {/* B. Sticky Navigation Bar */}
      <Navbar />

      <div className="flex-1">
        <Suspense fallback={<RouteLoadingFallback />}>
          <Outlet />
        </Suspense>
      </div>

      <Footer />

      {/* Global Interactive Drawers & Overlays */}
      <StorefrontOverlays />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <CmsProvider>
          <AdminAuthProvider>
            <ThemeProvider>
              <CustomerAuthProvider>
                <StoreProvider>
                  <ScrollToTop />
                  <Suspense fallback={<RouteLoadingFallback />}>
                    <Routes>
                      {/* Private Client Authentication Pages (Split Editorial Layout) */}
                      <Route path="/login" element={<SignInPage />} />
                      <Route path="/sign-in" element={<SignInPage />} />
                      <Route path="/register" element={<RegisterPage />} />
                      <Route path="/create-account" element={<RegisterPage />} />
                      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                      <Route path="/reset-password" element={<ResetPasswordPage />} />

                      {/* Admin Authentication */}
                      <Route path="/admin/login" element={<AdminLoginPage />} />

                      {/* Protected Admin Suite */}
                      <Route path="/admin" element={<AdminLayout />}>
                        <Route index element={<AdminDashboardPage />} />
                        <Route path="products" element={<AdminProductsPage />} />
                        <Route path="products/new" element={<AdminProductEditorPage />} />
                        <Route path="products/:id/edit" element={<AdminProductEditorPage />} />
                        <Route path="categories" element={<AdminCategoriesPage />} />
                        <Route path="collections" element={<AdminCollectionsPage />} />
                        <Route path="inventory" element={<AdminInventoryPage />} />
                        <Route path="orders" element={<AdminOrdersPage />} />
                        <Route path="customers" element={<AdminCustomersPage />} />
                        <Route path="discounts" element={<AdminDiscountsPage />} />
                        <Route path="homepage" element={<AdminHomepageBuilderPage />} />
                        <Route path="theme" element={<AdminThemeCustomizerPage />} />
                        <Route path="campaigns" element={<AdminBannersPage />} />
                        <Route path="navigation" element={<AdminMegaMenuPage />} />
                        <Route path="pages" element={<AdminPagesEditorialPage />} />
                        <Route path="media" element={<AdminMediaLibraryPage />} />
                        <Route path="analytics" element={<AdminAnalyticsPage />} />
                        <Route path="reviews" element={<AdminReviewsPage />} />
                        <Route path="newsletter" element={<AdminNewsletterPage />} />
                        <Route path="settings" element={<AdminSettingsPage />} />
                        <Route path="settings/shipping" element={<AdminSettingsPage />} />
                        <Route path="settings/payments" element={<AdminSettingsPage />} />
                        <Route path="settings/users" element={<AdminSettingsPage />} />
                        <Route path="*" element={<Navigate to="/admin" replace />} />
                      </Route>

                      {/* Customer-Facing ENCRIPTED Storefront */}
                      <Route element={<StorefrontLayout />}>
                        <Route path="/" element={<HomePage />} />
                        <Route path="/shop" element={<CatalogPage />} />
                        <Route path="/shop/:category" element={<CatalogPage />} />
                        <Route path="/collection/:slug" element={<CatalogPage />} />
                        <Route path="/product/:slug" element={<ProductDetailPage />} />
                        <Route path="/lookbook" element={<LookbookPage />} />
                        <Route path="/brand-story" element={<BrandStoryPage />} />
                        <Route path="/story" element={<BrandStoryPage />} />
                        <Route path="/checkout" element={<CheckoutPage />} />
                        <Route
                          path="/account"
                          element={
                            <ProtectedCustomerRoute>
                              <CustomerAccountPage />
                            </ProtectedCustomerRoute>
                          }
                        />
                        <Route
                          path="/account/:section"
                          element={
                            <ProtectedCustomerRoute>
                              <CustomerAccountPage />
                            </ProtectedCustomerRoute>
                          }
                        />
                        <Route path="/track-order" element={<TrackOrderPage />} />
                        <Route path="/help" element={<HelpPage />} />
                        <Route path="*" element={<HomePage />} />
                      </Route>
                    </Routes>
                  </Suspense>
                </StoreProvider>
              </CustomerAuthProvider>
            </ThemeProvider>
          </AdminAuthProvider>
        </CmsProvider>
      </BrowserRouter>
    </MotionConfig>
  );
};

export default App;
