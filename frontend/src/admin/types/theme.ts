export interface ThemeColors {
  primary: string;
  secondary: string;
  background: string;
  surface: string;
  accent: string;
  tertiary?: string;
  mutedText?: string;
  categoryBackground?: string;
  headingText: string;
  bodyText: string;
  navBackground: string;
  navText: string;
  footerBackground: string;
  footerText: string;
  border: string;
  buttonBackground: string;
  buttonText: string;
}

export type HeadingFontOption =
  | 'Cormorant Garamond'
  | 'Playfair Display'
  | 'Bodoni Moda'
  | 'Inter'
  | 'Georgia';

export type BodyFontOption =
  | 'Inter'
  | 'Plus Jakarta Sans'
  | 'DM Sans'
  | 'Lora'
  | 'System UI';

export type LetterSpacingPreset = 'tight' | 'normal' | 'editorial' | 'wide';
export type ShadowIntensity = 'none' | 'subtle' | 'elevated' | 'dramatic';
export type ButtonStyleVariant = 'solid' | 'outline' | 'soft';
export type ProductCardAppearance = 'minimal' | 'bordered' | 'elevated' | 'editorial';

export interface ThemeTypography {
  headingFont: HeadingFontOption;
  bodyFont: BodyFontOption;
  fontSizeScale: number; // 0.9 to 1.12
  headingWeight: 300 | 400 | 500 | 600 | 700;
  bodyWeight: 300 | 400 | 500 | 600;
  letterSpacing: LetterSpacingPreset;
}

export interface ThemeComponents {
  buttonRadius: number; // 0 - 24px
  cardRadius: number; // 0 - 20px
  inputRadius: number; // 0 - 16px
  borderThickness: 0 | 1 | 2;
  shadowIntensity: ShadowIntensity;
  buttonStyle: ButtonStyleVariant;
  productCardStyle: ProductCardAppearance;
}

export interface StorefrontTheme {
  id: string;
  name: string;
  description: string;
  isPreset: boolean;
  updatedAt: string;
  colors: ThemeColors;
  typography: ThemeTypography;
  components: ThemeComponents;
}

export interface ThemeWorkspaceState {
  schemaVersion?: number;
  themes: StorefrontTheme[];
  draftTheme: StorefrontTheme;
  publishedTheme: StorefrontTheme;
  previousPublishedThemes: StorefrontTheme[];
}
