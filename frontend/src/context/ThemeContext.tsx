import React, { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { MIDNIGHT_LUXURY_THEME, WARM_LUXURY_THEME } from '../admin/data/themePresets';
import {
  PUBLISHED_THEME_BOOT_KEY,
  THEME_WORKSPACE_STORAGE_KEY,
  themeService,
} from '../admin/services/themeService';
import type { StorefrontTheme, ThemeWorkspaceState } from '../admin/types/theme';
import type { CustomerAppearancePreference } from '../types/account';
import { applyThemeToDocumentRoot, isDarkColor } from '../admin/utils/themeUtils';
import { useCms } from './CmsContext';

const CUSTOMER_APPEARANCE_STORAGE_KEY = 'encripted_customer_appearance_v1';

function loadCustomerAppearance(): CustomerAppearancePreference {
  try {
    const raw = localStorage.getItem(CUSTOMER_APPEARANCE_STORAGE_KEY);
    if (raw === 'light' || raw === 'dark' || raw === 'store') {
      return raw;
    }
  } catch {
    // Ignore storage read errors
  }
  return 'store';
}

interface ThemeContextValue {
  workspace: ThemeWorkspaceState;
  activeStorefrontTheme: StorefrontTheme;
  isDarkMode: boolean;
  customerAppearance: CustomerAppearancePreference;
  setCustomerAppearance: (pref: CustomerAppearancePreference) => void;
  toggleAppearance: () => CustomerAppearancePreference;
  isMockMode: boolean;
  hasUnpublishedTheme: boolean;
  isLiveDraftPreview: boolean;
  setLiveDraftPreview: (enabled: boolean) => void;
  updateDraftTheme: (updater: (current: StorefrontTheme) => StorefrontTheme) => void;
  saveDraftTheme: (actor?: string) => void;
  publishTheme: (actor?: string) => void;
  publishPreset: (themeId: string, actor?: string) => void;
  switchPreset: (themeId: string) => void;
  duplicateTheme: (sourceThemeId?: string, newName?: string, actor?: string) => StorefrontTheme;
  deleteCustomTheme: (themeId: string) => void;
  resetToDefault: (actor?: string) => void;
  restorePreviousPublished: (snapshotIndex?: number, actor?: string) => void;
  discardDraftChanges: () => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { pathname } = useLocation();
  const { notifyAdmin, recordActivity } = useCms();

  const [workspace, setWorkspace] = useState<ThemeWorkspaceState>(() =>
    themeService.loadWorkspace(),
  );
  const [isLiveDraftPreview, setLiveDraftPreview] = useState(false);
  const [customerAppearance, setCustomerAppearanceState] = useState<CustomerAppearancePreference>(
    () => loadCustomerAppearance(),
  );

  const setCustomerAppearance = useCallback((pref: CustomerAppearancePreference) => {
    setCustomerAppearanceState(pref);
    try {
      localStorage.setItem(CUSTOMER_APPEARANCE_STORAGE_KEY, pref);
    } catch {
      // Ignore storage write errors
    }
  }, []);

  const lastThemeRawRef = useRef<string | null>(
    (() => {
      try {
        return localStorage.getItem(THEME_WORKSPACE_STORAGE_KEY);
      } catch {
        return null;
      }
    })(),
  );
  const isFirstThemeMount = useRef(true);

  // Persist workspace only after mount when workspace changes
  useEffect(() => {
    if (isFirstThemeMount.current) {
      isFirstThemeMount.current = false;
      return;
    }
    themeService.saveWorkspace(workspace);
    try {
      lastThemeRawRef.current = localStorage.getItem(THEME_WORKSPACE_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }, [workspace]);

  // Fast O(1) cross-tab synchronization via raw string comparison (avoids JSON.stringify on every focus)
  useEffect(() => {
    const syncFromStorage = () => {
      try {
        const raw = localStorage.getItem(THEME_WORKSPACE_STORAGE_KEY);
        if (!raw || raw === lastThemeRawRef.current) return;
        lastThemeRawRef.current = raw;
        const latest = themeService.loadWorkspace();
        setWorkspace(latest);
      } catch {
        // Ignore storage read errors
      }
    };

    const handleStorage = (e: StorageEvent) => {
      if (e.key === THEME_WORKSPACE_STORAGE_KEY || e.key === PUBLISHED_THEME_BOOT_KEY) {
        syncFromStorage();
      }
      if (e.key === CUSTOMER_APPEARANCE_STORAGE_KEY) {
        setCustomerAppearanceState(loadCustomerAppearance());
      }
    };

    window.addEventListener('storage', handleStorage);
    window.addEventListener('focus', syncFromStorage);
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('focus', syncFromStorage);
    };
  }, []);

  // Keep html[data-surface] synced between Admin (isolated) and Storefront (themed)
  useLayoutEffect(() => {
    const isAdminRoute = pathname.startsWith('/admin');
    document.documentElement.dataset.surface = isAdminRoute ? 'admin' : 'storefront';
  }, [pathname]);

  // Resolve storefront theme: applies customer's personal Light/Dark preference
  // locally WITHOUT ever overwriting the administrator's global published theme.
  const activeStorefrontTheme = useMemo<StorefrontTheme>(() => {
    if (isLiveDraftPreview) {
      return workspace.draftTheme;
    }

    const base = workspace.publishedTheme;
    if (customerAppearance === 'store') {
      return base;
    }

    const storeIsDark = isDarkColor(base.colors.background);
    if (customerAppearance === 'light') {
      if (!storeIsDark) return base;
      return {
        ...base,
        id: 'customer-pref-light',
        name: `${base.name} (Light)`,
        colors: { ...WARM_LUXURY_THEME.colors },
      };
    }

    // customerAppearance === 'dark'
    if (storeIsDark) return base;
    return {
      ...base,
      id: 'customer-pref-dark',
      name: `${base.name} (Dark)`,
      colors: { ...MIDNIGHT_LUXURY_THEME.colors },
    };
  }, [isLiveDraftPreview, workspace.draftTheme, workspace.publishedTheme, customerAppearance]);

  // Apply active theme CSS variables globally to :root before browser paint
  useLayoutEffect(() => {
    applyThemeToDocumentRoot(activeStorefrontTheme);
  }, [activeStorefrontTheme]);

  const isDarkMode = useMemo(
    () => isDarkColor(activeStorefrontTheme.colors.background),
    [activeStorefrontTheme.colors.background],
  );

  const toggleAppearance = useCallback((): CustomerAppearancePreference => {
    const next: CustomerAppearancePreference = isDarkMode ? 'light' : 'dark';
    setCustomerAppearance(next);
    return next;
  }, [isDarkMode, setCustomerAppearance]);

  const updateDraftTheme = useCallback(
    (updater: (current: StorefrontTheme) => StorefrontTheme) => {
      setWorkspace((prev) => ({
        ...prev,
        draftTheme: {
          ...updater(prev.draftTheme),
          updatedAt: new Date().toISOString().slice(0, 10),
        },
      }));
    },
    [],
  );

  const saveDraftTheme = useCallback(
    (actor = 'Admin') => {
      setWorkspace((prev) => {
        const updatedDraft: StorefrontTheme = {
          ...structuredClone(prev.draftTheme),
          updatedAt: new Date().toISOString().slice(0, 10),
        };
        const exists = prev.themes.some((t) => t.id === updatedDraft.id);
        const themes = exists
          ? prev.themes.map((t) => (t.id === updatedDraft.id ? updatedDraft : t))
          : [...prev.themes, updatedDraft];
        return {
          ...prev,
          themes,
          draftTheme: updatedDraft,
        };
      });
      recordActivity(actor, 'CONTENT_MANAGER', 'Saved theme draft', workspace.draftTheme.name);
      notifyAdmin(`Saved draft for "${workspace.draftTheme.name}"`);
    },
    [notifyAdmin, recordActivity, workspace.draftTheme.name],
  );

  const publishTheme = useCallback(
    (actor = 'Admin') => {
      setWorkspace((prev) => {
        const nextPublished: StorefrontTheme = {
          ...structuredClone(prev.draftTheme),
          updatedAt: new Date().toISOString().slice(0, 10),
        };
        const exists = prev.themes.some((t) => t.id === nextPublished.id);
        const themes = exists
          ? prev.themes.map((t) => (t.id === nextPublished.id ? nextPublished : t))
          : [...prev.themes, nextPublished];

        const previous = [
          structuredClone(prev.publishedTheme),
          ...prev.previousPublishedThemes,
        ].slice(0, 8);

        const nextWorkspace: ThemeWorkspaceState = {
          themes,
          draftTheme: structuredClone(nextPublished),
          publishedTheme: nextPublished,
          previousPublishedThemes: previous,
        };
        themeService.saveWorkspace(nextWorkspace);
        return nextWorkspace;
      });
      setLiveDraftPreview(false);
      recordActivity(actor, 'ADMIN', 'Published storefront theme', workspace.draftTheme.name);
      notifyAdmin(`Published "${workspace.draftTheme.name}" to live storefront`);
    },
    [notifyAdmin, recordActivity, workspace.draftTheme.name],
  );

  const publishPreset = useCallback(
    (themeId: string, actor = 'Admin') => {
      const target = workspace.themes.find((t) => t.id === themeId);
      if (!target) return;
      setWorkspace((prev) => {
        const match = prev.themes.find((t) => t.id === themeId);
        if (!match) return prev;
        const nextPublished: StorefrontTheme = {
          ...structuredClone(match),
          updatedAt: new Date().toISOString().slice(0, 10),
        };
        const previous =
          prev.publishedTheme.id === nextPublished.id
            ? prev.previousPublishedThemes
            : [structuredClone(prev.publishedTheme), ...prev.previousPublishedThemes].slice(0, 8);
        const nextWorkspace: ThemeWorkspaceState = {
          themes: prev.themes.map((t) => (t.id === nextPublished.id ? nextPublished : t)),
          draftTheme: structuredClone(nextPublished),
          publishedTheme: nextPublished,
          previousPublishedThemes: previous,
        };
        themeService.saveWorkspace(nextWorkspace);
        return nextWorkspace;
      });
      setLiveDraftPreview(false);
      recordActivity(actor, 'ADMIN', 'Published storefront theme', target.name);
      notifyAdmin(`"${target.name}" is now live on the main storefront`);
    },
    [workspace.themes, notifyAdmin, recordActivity],
  );

  const switchPreset = useCallback(
    (themeId: string) => {
      setWorkspace((prev) => {
        const match = prev.themes.find((t) => t.id === themeId);
        if (!match) return prev;
        return {
          ...prev,
          draftTheme: structuredClone(match),
        };
      });
      notifyAdmin('Loaded theme preset into draft editor', 'info');
    },
    [notifyAdmin],
  );

  const duplicateTheme = useCallback(
    (sourceThemeId?: string, newName?: string, actor = 'Admin'): StorefrontTheme => {
      const source =
        workspace.themes.find((t) => t.id === sourceThemeId) ?? workspace.draftTheme;
      const cloned: StorefrontTheme = {
        ...structuredClone(source),
        id: `custom-theme-${Date.now()}`,
        name: newName?.trim() || `${source.name} Copy`,
        description: `Customized variant derived from ${source.name}.`,
        isPreset: false,
        updatedAt: new Date().toISOString().slice(0, 10),
      };
      setWorkspace((prev) => ({
        ...prev,
        themes: [...prev.themes, cloned],
        draftTheme: structuredClone(cloned),
      }));
      recordActivity(actor, 'CONTENT_MANAGER', 'Duplicated storefront theme', cloned.name);
      notifyAdmin(`Created theme "${cloned.name}"`);
      return cloned;
    },
    [workspace.themes, workspace.draftTheme, notifyAdmin, recordActivity],
  );

  const deleteCustomTheme = useCallback(
    (themeId: string) => {
      setWorkspace((prev) => {
        const target = prev.themes.find((t) => t.id === themeId);
        if (!target || target.isPreset) return prev;
        const remaining = prev.themes.filter((t) => t.id !== themeId);
        const nextDraft =
          prev.draftTheme.id === themeId ? structuredClone(WARM_LUXURY_THEME) : prev.draftTheme;
        return {
          ...prev,
          themes: remaining,
          draftTheme: nextDraft,
        };
      });
      notifyAdmin('Custom theme deleted', 'info');
    },
    [notifyAdmin],
  );

  const resetToDefault = useCallback(
    (actor = 'Admin') => {
      const warmDefault = structuredClone(WARM_LUXURY_THEME);
      setWorkspace((prev) => ({
        ...prev,
        themes: prev.themes.map((t) => (t.id === warmDefault.id ? warmDefault : t)),
        draftTheme: structuredClone(warmDefault),
      }));
      recordActivity(actor, 'CONTENT_MANAGER', 'Reset draft to Warm Luxury default', 'Theme Customizer');
      notifyAdmin('Draft reset to Warm Luxury default (click Publish to apply live)', 'info');
    },
    [notifyAdmin, recordActivity],
  );

  const restorePreviousPublished = useCallback(
    (snapshotIndex = 0, actor = 'Admin') => {
      setWorkspace((prev) => {
        const snapshot = prev.previousPublishedThemes[snapshotIndex];
        if (!snapshot) return prev;
        const restored = structuredClone(snapshot);
        const updatedHistory = [
          structuredClone(prev.publishedTheme),
          ...prev.previousPublishedThemes.filter((_, idx) => idx !== snapshotIndex),
        ].slice(0, 8);
        themeService.persistPublishedBootCache(restored);
        return {
          ...prev,
          draftTheme: structuredClone(restored),
          publishedTheme: restored,
          previousPublishedThemes: updatedHistory,
        };
      });
      setLiveDraftPreview(false);
      recordActivity(actor, 'ADMIN', 'Restored previously published theme', 'Theme Customizer');
      notifyAdmin('Restored previously published theme live');
    },
    [notifyAdmin, recordActivity],
  );

  const discardDraftChanges = useCallback(() => {
    setWorkspace((prev) => ({
      ...prev,
      draftTheme: structuredClone(prev.publishedTheme),
    }));
    setLiveDraftPreview(false);
    notifyAdmin('Discarded unsaved draft theme changes', 'info');
  }, [notifyAdmin]);

  const hasUnpublishedTheme = useMemo(
    () => JSON.stringify(workspace.draftTheme) !== JSON.stringify(workspace.publishedTheme),
    [workspace.draftTheme, workspace.publishedTheme],
  );

  const contextValue = useMemo<ThemeContextValue>(
    () => ({
      workspace,
      activeStorefrontTheme,
      isDarkMode,
      customerAppearance,
      setCustomerAppearance,
      toggleAppearance,
      isMockMode: themeService.mode === 'mock-local',
      hasUnpublishedTheme,
      isLiveDraftPreview,
      setLiveDraftPreview,
      updateDraftTheme,
      saveDraftTheme,
      publishTheme,
      publishPreset,
      switchPreset,
      duplicateTheme,
      deleteCustomTheme,
      resetToDefault,
      restorePreviousPublished,
      discardDraftChanges,
    }),
    [
      workspace,
      activeStorefrontTheme,
      isDarkMode,
      customerAppearance,
      setCustomerAppearance,
      toggleAppearance,
      hasUnpublishedTheme,
      isLiveDraftPreview,
      updateDraftTheme,
      saveDraftTheme,
      publishTheme,
      publishPreset,
      switchPreset,
      duplicateTheme,
      deleteCustomTheme,
      resetToDefault,
      restorePreviousPublished,
      discardDraftChanges,
    ],
  );

  return <ThemeContext.Provider value={contextValue}>{children}</ThemeContext.Provider>;
};

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return ctx;
}
