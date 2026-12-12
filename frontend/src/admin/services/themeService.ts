import { DEFAULT_THEME_PRESETS, WARM_LUXURY_THEME } from '../data/themePresets';
import type { StorefrontTheme, ThemeWorkspaceState } from '../types/theme';
import { isDarkColor, themeToCssVarMap } from '../utils/themeUtils';

export const THEME_WORKSPACE_STORAGE_KEY = 'encripted_admin_theme_workspace_v1';
export const PUBLISHED_THEME_BOOT_KEY = 'encripted_storefront_theme_v1';
const CURRENT_THEME_SCHEMA_VERSION = 2;

export interface PublishedThemeBootPayload {
  id: string;
  mode: 'dark' | 'light';
  btnStyle: string;
  cardStyle: string;
  vars: Record<string, string>;
}

/**
 * Typed API Service Abstraction for Global Theme Customizer.
 * Replace the mock localStorage adapter with real REST/GraphQL calls when
 * a backend database is connected.
 */
export interface ThemeApiService {
  readonly mode: 'mock-local' | 'remote-api';
  loadWorkspace: () => ThemeWorkspaceState;
  saveWorkspace: (workspace: ThemeWorkspaceState) => void;
  persistPublishedBootCache: (theme: StorefrontTheme) => void;
  resetWorkspace: () => ThemeWorkspaceState;
}

function createInitialWorkspace(): ThemeWorkspaceState {
  const presets = structuredClone(DEFAULT_THEME_PRESETS);
  return {
    schemaVersion: CURRENT_THEME_SCHEMA_VERSION,
    themes: presets,
    draftTheme: structuredClone(WARM_LUXURY_THEME),
    publishedTheme: structuredClone(WARM_LUXURY_THEME),
    previousPublishedThemes: [],
  };
}

function writeBootCache(theme: StorefrontTheme): void {
  try {
    const payload: PublishedThemeBootPayload = {
      id: theme.id,
      mode: isDarkColor(theme.colors.background) ? 'dark' : 'light',
      btnStyle: theme.components.buttonStyle,
      cardStyle: theme.components.productCardStyle,
      vars: themeToCssVarMap(theme),
    };
    localStorage.setItem(PUBLISHED_THEME_BOOT_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors
  }
}

export const themeService: ThemeApiService = {
  mode: 'mock-local',

  loadWorkspace(): ThemeWorkspaceState {
    try {
      const raw = localStorage.getItem(THEME_WORKSPACE_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<ThemeWorkspaceState>;
        if (parsed.draftTheme && parsed.publishedTheme && Array.isArray(parsed.themes)) {
          // Migrate legacy v1 monochrome presets -> v2 Warm Luxury + 5 curated presets
          if ((parsed.schemaVersion ?? 1) < CURRENT_THEME_SCHEMA_VERSION) {
            const customUserThemes = parsed.themes.filter((t) => !t.isPreset);
            const mergedThemes = [
              ...structuredClone(DEFAULT_THEME_PRESETS),
              ...customUserThemes,
            ];
            const history = [
              parsed.publishedTheme,
              ...(Array.isArray(parsed.previousPublishedThemes)
                ? parsed.previousPublishedThemes
                : []),
            ].slice(0, 8);

            const migrated: ThemeWorkspaceState = {
              schemaVersion: CURRENT_THEME_SCHEMA_VERSION,
              themes: mergedThemes,
              draftTheme: structuredClone(WARM_LUXURY_THEME),
              publishedTheme: structuredClone(WARM_LUXURY_THEME),
              previousPublishedThemes: history,
            };
            this.saveWorkspace(migrated);
            return migrated;
          }

          // Ensure all 5 curated presets exist in the list
          const existingIds = new Set(parsed.themes.map((t) => t.id));
          const missingPresets = DEFAULT_THEME_PRESETS.filter((p) => !existingIds.has(p.id));
          const themes =
            missingPresets.length > 0
              ? [...structuredClone(missingPresets), ...parsed.themes]
              : parsed.themes;

          return {
            schemaVersion: CURRENT_THEME_SCHEMA_VERSION,
            themes,
            draftTheme: parsed.draftTheme,
            publishedTheme: parsed.publishedTheme,
            previousPublishedThemes: Array.isArray(parsed.previousPublishedThemes)
              ? parsed.previousPublishedThemes
              : [],
          };
        }
      }
    } catch {
      // Ignore malformed storage
    }
    const initial = createInitialWorkspace();
    writeBootCache(initial.publishedTheme);
    return initial;
  },

  saveWorkspace(workspace: ThemeWorkspaceState): void {
    try {
      const versioned: ThemeWorkspaceState = {
        ...workspace,
        schemaVersion: CURRENT_THEME_SCHEMA_VERSION,
      };
      localStorage.setItem(THEME_WORKSPACE_STORAGE_KEY, JSON.stringify(versioned));
      writeBootCache(workspace.publishedTheme);
    } catch {
      // Ignore storage quota errors
    }
  },

  persistPublishedBootCache(theme: StorefrontTheme): void {
    writeBootCache(theme);
  },

  resetWorkspace(): ThemeWorkspaceState {
    const fresh = createInitialWorkspace();
    this.saveWorkspace(fresh);
    return fresh;
  },
};
