import type React from 'react';
import { useMemo } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { useCms } from '../../context/CmsContext';
import { WARM_LUXURY_THEME } from '../../admin/data/themePresets';
import { isDarkColor, themeToInlineStyle } from '../../admin/utils/themeUtils';

export interface AuthThemeResolved {
  brandName: string;
  themeName: string;
  isDark: boolean;
  isClassicIvoryDefault: boolean;
  inlineVars: React.CSSProperties;
}

/**
 * Resolves authentication CSS custom properties directly from the active global
 * storefront theme so Warm Luxury, Earth & Olive, Terracotta Edit, Slate & Stone,
 * Classic Monochrome, Midnight Luxury, and custom admin themes apply consistently.
 */
export function useAuthTheme(): AuthThemeResolved {
  const { activeStorefrontTheme } = useTheme();
  const { state } = useCms();

  return useMemo(() => {
    const brandName = (state.settings.logoText || 'ENCRIPTED').trim() || 'ENCRIPTED';
    const colors = activeStorefrontTheme.colors;
    const isDark = isDarkColor(colors.background);
    const isClassicIvoryDefault = activeStorefrontTheme.id === WARM_LUXURY_THEME.id;

    const baseGlobalVars = themeToInlineStyle(activeStorefrontTheme) as Record<string, string>;

    const authVars: Record<string, string> = {
      '--auth-bg': colors.background,
      '--auth-surface': colors.surface,
      '--auth-surface-subtle': baseGlobalVars['--color-surface-alt'] || colors.background,
      '--auth-input-bg': isDark ? '#1A1A1A' : colors.surface,
      '--auth-primary': colors.primary,
      '--auth-btn-bg': colors.buttonBackground,
      '--auth-btn-hover': isDark ? '#E4E2DC' : colors.headingText,
      '--auth-btn-text': colors.buttonText,
      '--auth-heading': colors.headingText,
      '--auth-text': colors.bodyText,
      '--auth-muted': baseGlobalVars['--color-muted'] || (isDark ? 'rgba(245, 240, 232, 0.68)' : '#81766A'),
      '--auth-border': colors.border,
      '--auth-accent': colors.accent,
      '--auth-shadow': isDark
        ? '0 22px 54px rgba(0, 0, 0, 0.45)'
        : '0 18px 46px rgba(48, 41, 35, 0.08)',
      '--auth-error': isDark ? '#F08A80' : '#964234',
      '--auth-error-bg': isDark ? 'rgba(185, 107, 77, 0.16)' : '#F8EDE9',
      '--auth-error-border': isDark ? 'rgba(240, 138, 128, 0.35)' : '#E2BFB4',
      '--auth-success': isDark ? '#9CC4A6' : '#4E5D46',
      '--auth-success-bg': isDark ? 'rgba(129, 122, 98, 0.18)' : '#EFF2EA',
      '--auth-success-border': isDark ? 'rgba(156, 196, 166, 0.35)' : '#C5CEBC',
      '--auth-warn': isDark ? '#DFB474' : '#9A6B3A',
    };

    return {
      brandName,
      themeName: activeStorefrontTheme.name,
      isDark,
      isClassicIvoryDefault,
      inlineVars: {
        ...baseGlobalVars,
        ...authVars,
      } as React.CSSProperties,
    };
  }, [activeStorefrontTheme, state.settings.logoText]);
}
