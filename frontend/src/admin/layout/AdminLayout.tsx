import React, { useMemo, useState } from 'react';
import { Link, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BarChart3,
  Boxes,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  ExternalLink,
  FileText,
  FolderTree,
  Image,
  Layers,
  LayoutDashboard,
  LayoutTemplate,
  LogOut,
  Mail,
  Megaphone,
  Menu,
  MessageSquare,
  Navigation,
  Package,
  Palette,
  RotateCcw,
  Search,
  Settings,
  Shield,
  ShoppingBag,
  Tag,
  Truck,
  Users,
  X,
} from 'lucide-react';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { useCms } from '../../context/CmsContext';
import { useTheme } from '../../context/ThemeContext';
import { ROLE_LABELS, type AdminPermission } from '../utils/permissions';

interface NavItem {
  label: string;
  to: string;
  icon: React.FC<{ className?: string; strokeWidth?: number }>;
  permission: AdminPermission;
  badge?: number | string;
}

interface NavGroup {
  id: string;
  heading: string;
  items: NavItem[];
}

export const AdminLayout: React.FC = () => {
  const { currentUser, isAuthenticated, logout, can } = useAdminAuth();
  const { state, isMockMode, hasUnpublishedHomepage, hasUnpublishedMegaMenus, adminToast, resetDemoData } =
    useCms();
  const { hasUnpublishedTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});
  const [quickQuery, setQuickQuery] = useState('');

  const pendingOrdersCount = useMemo(
    () => state.orders.filter((o) => o.fulfillmentStatus === 'Pending').length,
    [state.orders],
  );

  const lowStockCount = useMemo(
    () =>
      state.products.reduce(
        (count, p) =>
          count +
          p.variants.filter((v) => v.stock <= state.settings.lowStockThreshold).length,
        0,
      ),
    [state.products, state.settings.lowStockThreshold],
  );

  const navGroups: NavGroup[] = useMemo(
    () => [
      {
        id: 'overview',
        heading: 'OVERVIEW',
        items: [
          { label: 'Dashboard', to: '/admin', icon: LayoutDashboard, permission: 'dashboard:view' },
        ],
      },
      {
        id: 'store',
        heading: 'STORE MANAGEMENT',
        items: [
          { label: 'Products', to: '/admin/products', icon: Package, permission: 'products:manage' },
          { label: 'Categories', to: '/admin/categories', icon: FolderTree, permission: 'categories:manage' },
          { label: 'Collections', to: '/admin/collections', icon: Layers, permission: 'collections:manage' },
          {
            label: 'Inventory',
            to: '/admin/inventory',
            icon: Boxes,
            permission: 'inventory:manage',
            badge: lowStockCount > 0 ? lowStockCount : undefined,
          },
          {
            label: 'Orders',
            to: '/admin/orders',
            icon: ShoppingBag,
            permission: 'orders:manage',
            badge: pendingOrdersCount > 0 ? pendingOrdersCount : undefined,
          },
          { label: 'Customers', to: '/admin/customers', icon: Users, permission: 'customers:view' },
          { label: 'Discounts & Coupons', to: '/admin/discounts', icon: Tag, permission: 'discounts:manage' },
        ],
      },
      {
        id: 'website',
        heading: 'WEBSITE MANAGEMENT',
        items: [
          {
            label: 'Homepage Builder',
            to: '/admin/homepage',
            icon: LayoutTemplate,
            permission: 'homepage:manage',
            badge: hasUnpublishedHomepage ? 'DRAFT' : undefined,
          },
          {
            label: 'Theme Customizer',
            to: '/admin/theme',
            icon: Palette,
            permission: 'theme:manage',
            badge: hasUnpublishedTheme ? 'DRAFT' : undefined,
          },
          { label: 'Banners & Campaigns', to: '/admin/campaigns', icon: Megaphone, permission: 'banners:manage' },
          {
            label: 'Navigation & Mega Menu',
            to: '/admin/navigation',
            icon: Navigation,
            permission: 'navigation:manage',
            badge: hasUnpublishedMegaMenus ? 'DRAFT' : undefined,
          },
          { label: 'Pages & Editorial', to: '/admin/pages', icon: FileText, permission: 'pages:manage' },
          { label: 'Media Library', to: '/admin/media', icon: Image, permission: 'media:manage' },
        ],
      },
      {
        id: 'business',
        heading: 'BUSINESS',
        items: [
          { label: 'Analytics & Reports', to: '/admin/analytics', icon: BarChart3, permission: 'analytics:view' },
          { label: 'Reviews', to: '/admin/reviews', icon: MessageSquare, permission: 'reviews:manage' },
          { label: 'Newsletter Subscribers', to: '/admin/newsletter', icon: Mail, permission: 'newsletter:manage' },
        ],
      },
      {
        id: 'settings',
        heading: 'SETTINGS',
        items: [
          { label: 'Store Settings', to: '/admin/settings', icon: Settings, permission: 'settings:manage' },
          { label: 'Shipping & Tax', to: '/admin/settings/shipping', icon: Truck, permission: 'settings:manage' },
          { label: 'Payment Settings', to: '/admin/settings/payments', icon: CreditCard, permission: 'settings:manage' },
          { label: 'Admin Users & Roles', to: '/admin/settings/users', icon: Shield, permission: 'users:manage' },
        ],
      },
    ],
    [lowStockCount, pendingOrdersCount, hasUnpublishedHomepage, hasUnpublishedMegaMenus, hasUnpublishedTheme],
  );

  const allPermittedItems = useMemo(
    () => navGroups.flatMap((g) => g.items).filter((item) => can(item.permission)),
    [navGroups, can],
  );

  const quickResults = useMemo(() => {
    const q = quickQuery.trim().toLowerCase();
    if (!q) return [];
    return allPermittedItems.filter((item) => item.label.toLowerCase().includes(q)).slice(0, 5);
  }, [quickQuery, allPermittedItems]);

  if (!isAuthenticated || !currentUser) {
    return <Navigate to="/admin/login" replace />;
  }

  const isActiveRoute = (to: string) => {
    if (to === '/admin') return location.pathname === '/admin';
    if (to === '/admin/settings') return location.pathname === '/admin/settings';
    return location.pathname === to || location.pathname.startsWith(`${to}/`);
  };

  const toggleGroup = (id: string) => {
    setCollapsedGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const renderSidebarContent = (isMobile = false) => (
    <div className="flex flex-col h-full bg-[#171717] text-[#F5F4F0] select-none">
      {/* Sidebar Brand Header */}
      <div className="h-16 px-4 border-b border-white/10 flex items-center justify-between gap-2 shrink-0">
        <Link
          to="/admin"
          onClick={() => isMobile && setMobileDrawerOpen(false)}
          className="flex items-center gap-2.5 min-w-0"
        >
          <span className="w-8 h-8 bg-[#F5F4F0] text-[#171717] font-extrabold text-xs flex items-center justify-center shrink-0">
            E
          </span>
          {(!collapsed || isMobile) && (
            <div className="min-w-0">
              <p className="text-[12px] font-extrabold tracking-[0.26em] uppercase text-[#FFFFFF] truncate">
                ENCRIPTED
              </p>
              <p className="text-[8px] tracking-[0.26em] uppercase text-[#A99B89]">
                ADMIN STUDIO
              </p>
            </div>
          )}
        </Link>

        {isMobile ? (
          <button
            type="button"
            onClick={() => setMobileDrawerOpen(false)}
            aria-label="Close sidebar"
            className="p-1.5 text-[#A99B89] hover:text-[#FFFFFF] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="w-7 h-7 border border-white/15 text-[#A99B89] hover:text-[#FFFFFF] hover:border-white/40 flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            {collapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
          </button>
        )}
      </div>

      {/* Collapsible Navigation Groups */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {navGroups.map((group) => {
          const visibleItems = group.items.filter((item) => can(item.permission));
          if (visibleItems.length === 0) return null;
          const isGroupCollapsed = Boolean(collapsedGroups[group.id]);

          return (
            <div key={group.id}>
              {(!collapsed || isMobile) && (
                <button
                  type="button"
                  onClick={() => toggleGroup(group.id)}
                  className="w-full px-2.5 pb-2 flex items-center justify-between text-[9px] font-semibold tracking-[0.24em] uppercase text-[#85817A] hover:text-[#A99B89] transition-colors cursor-pointer"
                >
                  <span>{group.heading}</span>
                  <ChevronDown
                    className={`w-3 h-3 transition-transform ${
                      isGroupCollapsed ? '-rotate-90' : ''
                    }`}
                  />
                </button>
              )}

              {(!isGroupCollapsed || (collapsed && !isMobile)) && (
                <ul className="space-y-0.5">
                  {visibleItems.map((item) => {
                    const active = isActiveRoute(item.to);
                    const Icon = item.icon;
                    return (
                      <li key={item.to}>
                        <Link
                          to={item.to}
                          title={collapsed && !isMobile ? item.label : undefined}
                          onClick={() => isMobile && setMobileDrawerOpen(false)}
                          className={`relative flex items-center justify-between gap-2.5 px-2.5 py-2 text-[12px] transition-colors ${
                            active
                              ? 'bg-[#FFFFFF]/10 text-[#FFFFFF] font-medium'
                              : 'text-[#B8B4AC] hover:bg-[#FFFFFF]/5 hover:text-[#FFFFFF]'
                          }`}
                        >
                          {active && (
                            <span
                              aria-hidden="true"
                              className="absolute left-0 top-1 bottom-1 w-[2px] bg-[#A99B89]"
                            />
                          )}
                          <span className="flex items-center gap-2.5 min-w-0">
                            <Icon className="w-4 h-4 shrink-0" strokeWidth={1.6} />
                            {(!collapsed || isMobile) && (
                              <span className="truncate">{item.label}</span>
                            )}
                          </span>

                          {(!collapsed || isMobile) && item.badge !== undefined && (
                            <span
                              className={`px-1.5 py-0.5 text-[9px] font-semibold tracking-[0.12em] uppercase shrink-0 ${
                                item.badge === 'DRAFT'
                                  ? 'bg-[#A99B89]/25 text-[#E8DFD3] border border-[#A99B89]/40'
                                  : 'bg-[#F5F4F0] text-[#171717]'
                              }`}
                            >
                              {item.badge}
                            </span>
                          )}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </nav>

      {/* Sidebar Bottom Profile & Logout */}
      <div className="p-3 border-t border-white/10 shrink-0 space-y-2">
        <div className="flex items-center gap-2.5 px-2 py-1.5">
          <span className="w-8 h-8 bg-[#A99B89]/25 border border-[#A99B89]/40 text-[#F5F4F0] text-[10px] font-semibold flex items-center justify-center shrink-0">
            {currentUser.avatarInitials}
          </span>
          {(!collapsed || isMobile) && (
            <div className="min-w-0 flex-1">
              <p className="text-[12px] font-medium text-[#FFFFFF] truncate">
                {currentUser.name}
              </p>
              <p className="text-[9px] tracking-[0.16em] uppercase text-[#A99B89] truncate">
                {ROLE_LABELS[currentUser.role]}
              </p>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            logout();
            navigate('/admin/login');
          }}
          className="w-full flex items-center justify-center gap-2 px-2.5 py-2 border border-white/15 text-[10px] tracking-[0.2em] uppercase text-[#B8B4AC] hover:text-[#FFFFFF] hover:border-white/40 transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5 shrink-0" />
          {(!collapsed || isMobile) && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F5F4F0] text-[#191919] flex">
      {/* Desktop Fixed Collapsible Sidebar */}
      <aside
        className={`hidden lg:block fixed top-0 left-0 bottom-0 z-30 border-r border-white/10 transition-all duration-300 ${
          collapsed ? 'w-[72px]' : 'w-[260px]'
        }`}
      >
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile Sidebar Drawer */}
      <AnimatePresence>
        {mobileDrawerOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileDrawerOpen(false)}
              className="fixed inset-0 bg-[#171717]/60 z-50 lg:hidden"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="fixed top-0 left-0 bottom-0 w-72 z-50 lg:hidden"
            >
              {renderSidebarContent(true)}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div
        className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ${
          collapsed ? 'lg:pl-[72px]' : 'lg:pl-[260px]'
        }`}
      >
        {/* Top Utility Navigation */}
        <header className="sticky top-0 z-20 h-16 bg-[#FFFFFF]/95 backdrop-blur-sm border-b border-[#E8E6E1] px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              aria-label="Open navigation"
              className="lg:hidden p-2 -ml-2 text-[#191919] cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Quick Admin Jump Search */}
            <div className="relative max-w-xs w-full">
              <Search className="w-3.5 h-3.5 text-[#85817A] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
                placeholder="Jump to module..."
                className="w-full bg-[#F5F4F0] border border-[#E8E6E1] pl-8 pr-3 py-1.5 text-[12px] text-[#191919] placeholder:text-[#85817A] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#191919]"
              />
              {quickResults.length > 0 && (
                <div className="absolute left-0 right-0 top-full mt-1 bg-[#FFFFFF] border border-[#E8E6E1] shadow-lg z-40 divide-y divide-[#E8E6E1]">
                  {quickResults.map((item) => (
                    <button
                      key={item.to}
                      type="button"
                      onClick={() => {
                        setQuickQuery('');
                        navigate(item.to);
                      }}
                      className="w-full px-3 py-2 text-left text-[12px] text-[#191919] hover:bg-[#F5F4F0] flex items-center gap-2 cursor-pointer"
                    >
                      <item.icon className="w-3.5 h-3.5 text-[#85817A]" />
                      <span>{item.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            {isMockMode && (
              <span
                title="Data persists locally in browser storage; API service layer is ready for backend connection."
                className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#F5F4F0] border border-[#E8E6E1] text-[10px] tracking-[0.14em] uppercase text-[#85817A]"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#A99B89]" />
                <span>Mock API · Local</span>
              </span>
            )}

            <button
              type="button"
              onClick={resetDemoData}
              title="Reset local mock CMS data"
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 border border-[#E8E6E1] text-[10px] tracking-[0.16em] uppercase text-[#85817A] hover:text-[#191919] hover:border-[#191919] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span className="hidden xl:inline">Reset Demo</span>
            </button>

            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#191919] text-[#F5F4F0] text-[10px] font-medium tracking-[0.18em] uppercase hover:bg-[#333333] transition-colors"
            >
              <span>Storefront</span>
              <ExternalLink className="w-3 h-3" />
            </Link>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 p-4 sm:p-7 lg:p-9 max-w-[1600px] w-full mx-auto">
          <Outlet />
        </main>
      </div>

      {/* Admin Toast Notification */}
      <AnimatePresence>
        {adminToast && (
          <motion.div
            key={adminToast.id}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className={`fixed bottom-6 right-6 z-[90] px-5 py-3.5 border shadow-lg text-[11px] tracking-[0.16em] uppercase ${
              adminToast.tone === 'error'
                ? 'bg-[#8A2C2C] text-[#FFFFFF] border-[#8A2C2C]'
                : 'bg-[#171717] text-[#F5F4F0] border-white/15'
            }`}
          >
            {adminToast.message}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
