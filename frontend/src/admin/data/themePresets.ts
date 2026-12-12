import type {
  BodyFontOption,
  HeadingFontOption,
  LetterSpacingPreset,
  ShadowIntensity,
  StorefrontTheme,
} from '../types/theme';

export const HEADING_FONT_STACKS: Record<HeadingFontOption, string> = {
  'Cormorant Garamond': '"Cormorant Garamond", Georgia, "Times New Roman", serif',
  'Playfair Display': '"Playfair Display", Georgia, serif',
  'Bodoni Moda': '"Bodoni Moda", "Didot", Georgia, serif',
  Inter: '"Inter", -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif',
  Georgia: 'Georgia, "Times New Roman", serif',
};

export const BODY_FONT_STACKS: Record<BodyFontOption, string> = {
  Inter: '"Inter", -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif',
  'Plus Jakarta Sans': '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif',
  'DM Sans': '"DM Sans", -apple-system, BlinkMacSystemFont, sans-serif',
  Lora: '"Lora", Georgia, serif',
  'System UI': '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
};

export const LETTER_SPACING_VALUES: Record<LetterSpacingPreset, string> = {
  tight: '-0.015em',
  normal: '0em',
  editorial: '0.025em',
  wide: '0.055em',
};

export const SHADOW_VALUES: Record<ShadowIntensity, string> = {
  none: 'none',
  subtle: '0 8px 24px rgba(48, 41, 35, 0.06)',
  elevated: '0 16px 38px rgba(48, 41, 35, 0.12)',
  dramatic: '0 26px 56px rgba(48, 41, 35, 0.22)',
};

/** Default ENCRIPTED Global Colour System — WARM LUXURY */
export const WARM_LUXURY_THEME: StorefrontTheme = {
  id: 'preset-warm-luxury',
  name: 'Warm Luxury',
  description:
    'Signature warm ivory and soft cream surfaces grounded in espresso, muted olive, warm taupe, and refined terracotta accents.',
  isPreset: true,
  updatedAt: '2026-12-04',
  colors: {
    background: '#EAE1D5',
    surface: '#F5F0E8',
    primary: '#473A32',
    secondary: '#817A62',
    accent: '#B96B4D',
    tertiary: '#B8A18B',
    mutedText: '#81766A',
    categoryBackground: '#4A4638',
    headingText: '#302923',
    bodyText: '#302923',
    navBackground: '#EAE1D5',
    navText: '#302923',
    footerBackground: '#302923',
    footerText: '#EAE1D5',
    border: '#D8CABC',
    buttonBackground: '#473A32',
    buttonText: '#F5F0E8',
  },
  typography: {
    headingFont: 'Cormorant Garamond',
    bodyFont: 'Inter',
    fontSizeScale: 1,
    headingWeight: 300,
    bodyWeight: 400,
    letterSpacing: 'normal',
  },
  components: {
    buttonRadius: 0,
    cardRadius: 0,
    inputRadius: 0,
    borderThickness: 1,
    shadowIntensity: 'subtle',
    buttonStyle: 'solid',
    productCardStyle: 'bordered',
  },
};

export const EARTH_OLIVE_THEME: StorefrontTheme = {
  id: 'preset-earth-olive',
  name: 'Earth & Olive',
  description:
    'Botanical sage-limestone ground paired with deep field olive tailoring, clay highlights, and warm stone neutrals.',
  isPreset: true,
  updatedAt: '2026-12-04',
  colors: {
    background: '#E7E3D9',
    surface: '#F4F1EA',
    primary: '#3F4636',
    secondary: '#767E65',
    accent: '#A9694D',
    tertiary: '#B6AD9A',
    mutedText: '#6F7164',
    categoryBackground: '#383E30',
    headingText: '#282C22',
    bodyText: '#282C22',
    navBackground: '#E7E3D9',
    navText: '#282C22',
    footerBackground: '#282C22',
    footerText: '#E7E3D9',
    border: '#D0CBBF',
    buttonBackground: '#3F4636',
    buttonText: '#F4F1EA',
  },
  typography: {
    headingFont: 'Playfair Display',
    bodyFont: 'Plus Jakarta Sans',
    fontSizeScale: 1,
    headingWeight: 400,
    bodyWeight: 400,
    letterSpacing: 'normal',
  },
  components: {
    buttonRadius: 0,
    cardRadius: 0,
    inputRadius: 0,
    borderThickness: 1,
    shadowIntensity: 'subtle',
    buttonStyle: 'solid',
    productCardStyle: 'bordered',
  },
};

export const TERRACOTTA_EDIT_THEME: StorefrontTheme = {
  id: 'preset-terracotta-edit',
  name: 'Terracotta Edit',
  description:
    'Sun-warmed sandstone canvas anchored by burned terracotta CTAs, umber shadows, and linen cream surfaces.',
  isPreset: true,
  updatedAt: '2026-12-04',
  colors: {
    background: '#EFE4DA',
    surface: '#FAF4EE',
    primary: '#984E35',
    secondary: '#7E725E',
    accent: '#C47354',
    tertiary: '#C6B09C',
    mutedText: '#857266',
    categoryBackground: '#46332A',
    headingText: '#2E221D',
    bodyText: '#2E221D',
    navBackground: '#EFE4DA',
    navText: '#2E221D',
    footerBackground: '#2E221D',
    footerText: '#EFE4DA',
    border: '#DECAC0',
    buttonBackground: '#984E35',
    buttonText: '#FAF4EE',
  },
  typography: {
    headingFont: 'Cormorant Garamond',
    bodyFont: 'DM Sans',
    fontSizeScale: 1,
    headingWeight: 400,
    bodyWeight: 400,
    letterSpacing: 'normal',
  },
  components: {
    buttonRadius: 0,
    cardRadius: 0,
    inputRadius: 0,
    borderThickness: 1,
    shadowIntensity: 'subtle',
    buttonStyle: 'solid',
    productCardStyle: 'editorial',
  },
};

export const SLATE_STONE_THEME: StorefrontTheme = {
  id: 'preset-slate-stone',
  name: 'Slate & Stone',
  description:
    'Northern architectural limestone balanced with deep slate tailoring, pebble grey neutrals, and restrained bronze warmth.',
  isPreset: true,
  updatedAt: '2026-12-04',
  colors: {
    background: '#E5E7E8',
    surface: '#F4F5F5',
    primary: '#363F47',
    secondary: '#69747D',
    accent: '#9E735A',
    tertiary: '#A7B0B5',
    mutedText: '#6E7479',
    categoryBackground: '#2D343B',
    headingText: '#22272C',
    bodyText: '#22272C',
    navBackground: '#E5E7E8',
    navText: '#22272C',
    footerBackground: '#22272C',
    footerText: '#E5E7E8',
    border: '#CDD2D6',
    buttonBackground: '#363F47',
    buttonText: '#F4F5F5',
  },
  typography: {
    headingFont: 'Bodoni Moda',
    bodyFont: 'Inter',
    fontSizeScale: 1,
    headingWeight: 400,
    bodyWeight: 400,
    letterSpacing: 'editorial',
  },
  components: {
    buttonRadius: 0,
    cardRadius: 0,
    inputRadius: 0,
    borderThickness: 1,
    shadowIntensity: 'subtle',
    buttonStyle: 'solid',
    productCardStyle: 'minimal',
  },
};

export const CLASSIC_MONOCHROME_THEME: StorefrontTheme = {
  id: 'preset-classic-monochrome',
  name: 'Classic Monochrome',
  description:
    'Architectural off-white gallery canvas with crisp obsidian typography and subtle warm pewter accents.',
  isPreset: true,
  updatedAt: '2026-12-04',
  colors: {
    background: '#F5F4F0',
    surface: '#FFFFFF',
    primary: '#171717',
    secondary: '#6B6862',
    accent: '#9C8F80',
    tertiary: '#B4A99A',
    mutedText: '#6B6862',
    categoryBackground: '#1A1918',
    headingText: '#171717',
    bodyText: '#222222',
    navBackground: '#F5F4F0',
    navText: '#171717',
    footerBackground: '#171717',
    footerText: '#F5F4F0',
    border: '#E5E2DC',
    buttonBackground: '#171717',
    buttonText: '#F5F4F0',
  },
  typography: {
    headingFont: 'Cormorant Garamond',
    bodyFont: 'Inter',
    fontSizeScale: 1,
    headingWeight: 300,
    bodyWeight: 400,
    letterSpacing: 'normal',
  },
  components: {
    buttonRadius: 0,
    cardRadius: 0,
    inputRadius: 0,
    borderThickness: 1,
    shadowIntensity: 'subtle',
    buttonStyle: 'solid',
    productCardStyle: 'minimal',
  },
};

/** Used for customer's personal Dark browsing preference without overwriting Admin global theme */
export const MIDNIGHT_LUXURY_THEME: StorefrontTheme = {
  id: 'preset-midnight-luxury',
  name: 'Midnight Luxury',
  description:
    'After-hours dark espresso-obsidian atelier canvas with warm ivory type and terracotta-taupe highlights.',
  isPreset: true,
  updatedAt: '2026-12-04',
  colors: {
    background: '#1C1815',
    surface: '#26211D',
    primary: '#EAE1D5',
    secondary: '#817A62',
    accent: '#C97B5C',
    tertiary: '#B8A18B',
    mutedText: '#B5AAA0',
    categoryBackground: '#151210',
    headingText: '#F5F0E8',
    bodyText: '#EAE1D5',
    navBackground: '#1C1815',
    navText: '#F5F0E8',
    footerBackground: '#14110F',
    footerText: '#EAE1D5',
    border: '#3A322C',
    buttonBackground: '#EAE1D5',
    buttonText: '#1C1815',
  },
  typography: {
    headingFont: 'Cormorant Garamond',
    bodyFont: 'Inter',
    fontSizeScale: 1,
    headingWeight: 300,
    bodyWeight: 400,
    letterSpacing: 'editorial',
  },
  components: {
    buttonRadius: 0,
    cardRadius: 0,
    inputRadius: 0,
    borderThickness: 1,
    shadowIntensity: 'elevated',
    buttonStyle: 'solid',
    productCardStyle: 'bordered',
  },
};

/** Backwards-compatible alias pointing to the default storefront theme */
export const CLASSIC_IVORY_THEME = WARM_LUXURY_THEME;

export const DEFAULT_THEME_PRESETS: StorefrontTheme[] = [
  WARM_LUXURY_THEME,
  EARTH_OLIVE_THEME,
  TERRACOTTA_EDIT_THEME,
  SLATE_STONE_THEME,
  CLASSIC_MONOCHROME_THEME,
];
