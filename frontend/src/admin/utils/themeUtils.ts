import type React from 'react';
import {
  BODY_FONT_STACKS,
  HEADING_FONT_STACKS,
  LETTER_SPACING_VALUES,
  SHADOW_VALUES,
} from '../data/themePresets';
import type { StorefrontTheme } from '../types/theme';

const HEX_REGEX = /^#([0-9A-Fa-f]{6}|[0-9A-Fa-f]{3})$/;

export function isValidHex(value: string): boolean {
  return HEX_REGEX.test(value.trim());
}

export function normalizeHex(value: string): string {
  const cleaned = value.trim().toUpperCase();
  if (/^#[0-9A-F]{6}$/.test(cleaned)) return cleaned;
  if (/^#[0-9A-F]{3}$/.test(cleaned)) {
    const [, r, g, b] = cleaned;
    return `#${r}${r}${g}${g}${b}${b}`;
  }
  return cleaned;
}

function hexToRgb(hex: string): [number, number, number] {
  const norm = normalizeHex(hex);
  if (!/^#[0-9A-F]{6}$/.test(norm)) return [0, 0, 0];
  return [
    parseInt(norm.slice(1, 3), 16),
    parseInt(norm.slice(3, 5), 16),
    parseInt(norm.slice(5, 7), 16),
  ];
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return `#${[clamp(r), clamp(g), clamp(b)]
    .map((v) => v.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase()}`;
}

export function mixHex(hexA: string, hexB: string, weightB: number): string {
  const [r1, g1, b1] = hexToRgb(hexA);
  const [r2, g2, b2] = hexToRgb(hexB);
  const w = Math.max(0, Math.min(1, weightB));
  return rgbToHex(r1 + (r2 - r1) * w, g1 + (g2 - g1) * w, b1 + (b2 - b1) * w);
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function getContrastRatio(hexA: string, hexB: string): number {
  if (!isValidHex(hexA) || !isValidHex(hexB)) return 1;
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}

export function isDarkColor(hex: string): boolean {
  if (!isValidHex(hex)) return false;
  return relativeLuminance(hex) < 0.24;
}

export function pickReadableTextFor(bgHex: string): string {
  return isDarkColor(bgHex) ? '#F5F0E8' : '#302923';
}

export function hexWithAlpha(hex: string, alpha: number): string {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function themeToCssVarMap(theme: StorefrontTheme): Record<string, string> {
  const { colors, typography, components } = theme;
  const darkTheme = isDarkColor(colors.background);

  const tertiary = colors.tertiary && isValidHex(colors.tertiary) ? colors.tertiary : '#B8A18B';
  const mutedColor =
    colors.mutedText && isValidHex(colors.mutedText)
      ? colors.mutedText
      : hexWithAlpha(colors.bodyText, 0.72);

  // Subtle elevated surface tint for light/dark editorial panels (guaranteed high text contrast)
  const surfaceAlt = darkTheme
    ? mixHex(colors.surface, '#FFFFFF', 0.05)
    : mixHex(colors.background, colors.border, 0.32);

  // Deep muted olive / charcoal band for Shop by Category with crisp light typography
  const categoryBg =
    colors.categoryBackground && isValidHex(colors.categoryBackground)
      ? colors.categoryBackground
      : darkTheme
        ? mixHex(colors.footerBackground, '#000000', 0.15)
        : mixHex(colors.secondary, colors.footerBackground, 0.58);
  const categoryText = pickReadableTextFor(categoryBg);

  // Soft taupe manifesto tint
  const manifestoBg = darkTheme
    ? mixHex(colors.surface, colors.tertiary ?? '#B8A18B', 0.08)
    : mixHex(colors.background, tertiary, 0.22);

  // Semantic product badge tokens (always legible contrast)
  const badgeNewBg = colors.secondary;
  const badgeNewText = pickReadableTextFor(badgeNewBg);
  const badgeBestsellerBg = darkTheme ? '#473A32' : colors.primary;
  const badgeBestsellerText = pickReadableTextFor(badgeBestsellerBg);
  const badgeSaleBg = colors.accent;
  const badgeSaleText = pickReadableTextFor(badgeSaleBg);
  const badgeSoldOutBg = darkTheme ? '#4E4B47' : '#7E7A74';
  const badgeSoldOutText = '#F5F0E8';

  return {
    // Centralized Global Design Tokens
    '--color-background': colors.background,
    '--color-surface': colors.surface,
    '--color-surface-alt': surfaceAlt,
    '--color-manifesto-bg': manifestoBg,
    '--color-primary': colors.primary,
    '--color-secondary': colors.secondary,
    '--color-accent': colors.accent,
    '--color-tertiary': tertiary,
    '--color-heading': colors.headingText,
    '--color-text': colors.bodyText,
    '--color-muted': mutedColor,
    '--color-text-muted': mutedColor,
    '--color-border': colors.border,

    // Navigation, Category & Footer Tokens
    '--color-nav-bg': colors.navBackground,
    '--color-nav-bg-translucent': hexWithAlpha(colors.navBackground, 0.94),
    '--color-nav-text': colors.navText,
    '--color-category-bg': categoryBg,
    '--color-category-text': categoryText,
    '--color-category-muted': hexWithAlpha(categoryText, 0.76),
    '--color-footer-bg': colors.footerBackground,
    '--color-footer-text': colors.footerText,
    '--color-footer-muted': darkTheme
      ? hexWithAlpha(colors.footerText, 0.72)
      : tertiary,

    // Button & Veil Tokens
    '--color-btn-bg': colors.buttonBackground,
    '--color-btn-text': colors.buttonText,
    '--color-btn-soft-bg': hexWithAlpha(colors.buttonBackground, darkTheme ? 0.16 : 0.1),
    '--color-hero-veil-start': hexWithAlpha(colors.background, darkTheme ? 0.88 : 0.86),
    '--color-hero-veil-mid': hexWithAlpha(colors.background, darkTheme ? 0.56 : 0.48),
    '--color-hero-veil-end': hexWithAlpha(colors.background, 0.08),

    // Product Badge Tokens (NEW · BESTSELLER · SALE · SOLD OUT)
    '--color-badge-new-bg': badgeNewBg,
    '--color-badge-new-text': badgeNewText,
    '--color-badge-bestseller-bg': badgeBestsellerBg,
    '--color-badge-bestseller-text': badgeBestsellerText,
    '--color-badge-sale-bg': badgeSaleBg,
    '--color-badge-sale-text': badgeSaleText,
    '--color-badge-soldout-bg': badgeSoldOutBg,
    '--color-badge-soldout-text': badgeSoldOutText,

    // Typography Tokens
    '--font-heading':
      HEADING_FONT_STACKS[typography.headingFont] ?? HEADING_FONT_STACKS['Cormorant Garamond'],
    '--font-body': BODY_FONT_STACKS[typography.bodyFont] ?? BODY_FONT_STACKS.Inter,
    '--font-scale': String(typography.fontSizeScale),
    '--font-heading-weight': String(typography.headingWeight),
    '--font-body-weight': String(typography.bodyWeight),
    '--letter-spacing': LETTER_SPACING_VALUES[typography.letterSpacing] ?? '0em',

    // Geometry & Elevation Tokens
    '--radius-button': `${components.buttonRadius}px`,
    '--radius-card': `${components.cardRadius}px`,
    '--radius-input': `${components.inputRadius}px`,
    '--border-width': `${components.borderThickness}px`,
    '--shadow-card': SHADOW_VALUES[components.shadowIntensity] ?? 'none',
  };
}

export function themeToInlineStyle(theme: StorefrontTheme): React.CSSProperties {
  return themeToCssVarMap(theme) as React.CSSProperties;
}

export function applyThemeToDocumentRoot(theme: StorefrontTheme): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const vars = themeToCssVarMap(theme);
  Object.entries(vars).forEach(([key, val]) => {
    root.style.setProperty(key, val);
  });
  root.dataset.themeId = theme.id;
  root.dataset.themeMode = isDarkColor(theme.colors.background) ? 'dark' : 'light';
  root.dataset.btnStyle = theme.components.buttonStyle;
  root.dataset.cardStyle = theme.components.productCardStyle;
}
