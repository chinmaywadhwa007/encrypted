import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Check,
  Code2,
  Copy,
  Eye,
  History,
  Megaphone,
  Monitor,
  Palette,
  RotateCcw,
  Save,
  Sliders,
  Smartphone,
  Sparkles,
  Tablet,
  Trash2,
  Type,
  Wand2,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useCms } from '../../context/CmsContext';
import { useAdminAuth } from '../../context/AdminAuthContext';
import {
  AccessDeniedPanel,
  AdminCard,
  AdminPageHeader,
  ConfirmDialog,
  StatusBadge,
} from '../components/AdminUI';
import { ThemeLivePreview, type PreviewViewport } from '../components/ThemeLivePreview';
import { AnnouncementBannerEditor } from '../components/AnnouncementBannerEditor';
import { resolveAnnouncementBarConfig } from '../utils/announcementUtils';
import type { AnnouncementBarConfig } from '../types/admin';
import type {
  BodyFontOption,
  ButtonStyleVariant,
  HeadingFontOption,
  LetterSpacingPreset,
  ProductCardAppearance,
  ShadowIntensity,
  ThemeColors,
} from '../types/theme';
import {
  getContrastRatio,
  isValidHex,
  normalizeHex,
  pickReadableTextFor,
  themeToCssVarMap,
} from '../utils/themeUtils';

type EditorTab = 'presets' | 'colors' | 'typography' | 'components' | 'banner';

const COLOR_GROUPS: {
  title: string;
  fields: { key: keyof ThemeColors; label: string; hint: string; fallback: string }[];
}[] = [
  {
    title: 'Core Brand Palette',
    fields: [
      { key: 'background', label: 'Warm Ivory / Background', hint: 'Global storefront canvas ground', fallback: '#EAE1D5' },
      { key: 'surface', label: 'Soft Cream / Surface', hint: 'Cards, drawers, modals & inputs', fallback: '#F5F0E8' },
      { key: 'primary', label: 'Espresso / Primary', hint: 'Primary accents, active controls & BESTSELLER badges', fallback: '#473A32' },
      { key: 'secondary', label: 'Muted Olive / Secondary', hint: 'NEW badges, botanical accents & earthy bands', fallback: '#817A62' },
      { key: 'accent', label: 'Terracotta / Accent', hint: 'SALE badges, eyebrows & campaign highlights', fallback: '#B96B4D' },
      { key: 'tertiary', label: 'Warm Taupe / Tertiary', hint: 'Secondary footer links, manifesto & soft dividers', fallback: '#B8A18B' },
    ],
  },
  {
    title: 'Typography Colors',
    fields: [
      { key: 'headingText', label: 'Heading Text', hint: 'Charcoal brown display & section headlines', fallback: '#302923' },
      { key: 'bodyText', label: 'Body Text', hint: 'Primary readable copy across pages', fallback: '#302923' },
      { key: 'mutedText', label: 'Muted Text', hint: 'Subtitles, metadata & refined secondary labels', fallback: '#81766A' },
    ],
  },
  {
    title: 'Navigation, Category Band & Footer',
    fields: [
      { key: 'navBackground', label: 'Navigation Background', hint: 'Sticky header & mobile drawer surface', fallback: '#EAE1D5' },
      { key: 'navText', label: 'Navigation Text', hint: 'Wordmark, category links & icons', fallback: '#302923' },
      { key: 'categoryBackground', label: 'Shop by Category Band', hint: 'Deep muted olive / charcoal category showcase ground', fallback: '#4A4638' },
      { key: 'footerBackground', label: 'Footer & Announcement', hint: 'Warm espresso-charcoal footer ground', fallback: '#302923' },
      { key: 'footerText', label: 'Footer Text', hint: 'Warm ivory footer headlines & primary links', fallback: '#EAE1D5' },
    ],
  },
  {
    title: 'Borders & Buttons',
    fields: [
      { key: 'border', label: 'Soft Border', hint: 'Hairline dividers & card frames', fallback: '#D8CABC' },
      { key: 'buttonBackground', label: 'Button Background', hint: 'Primary CTA button fill / outline', fallback: '#473A32' },
      { key: 'buttonText', label: 'Button Text', hint: 'Primary CTA button label contrast', fallback: '#F5F0E8' },
    ],
  },
];

const HEADING_FONTS: HeadingFontOption[] = [
  'Cormorant Garamond',
  'Playfair Display',
  'Bodoni Moda',
  'Inter',
  'Georgia',
];

const BODY_FONTS: BodyFontOption[] = [
  'Inter',
  'Plus Jakarta Sans',
  'DM Sans',
  'Lora',
  'System UI',
];

const HEADING_WEIGHTS: (300 | 400 | 500 | 600 | 700)[] = [300, 400, 500, 600, 700];
const BODY_WEIGHTS: (300 | 400 | 500 | 600)[] = [300, 400, 500, 600];

const LETTER_SPACINGS: { value: LetterSpacingPreset; label: string }[] = [
  { value: 'tight', label: 'Tight' },
  { value: 'normal', label: 'Normal' },
  { value: 'editorial', label: 'Editorial' },
  { value: 'wide', label: 'Wide' },
];

const SHADOW_OPTIONS: { value: ShadowIntensity; label: string }[] = [
  { value: 'none', label: 'None' },
  { value: 'subtle', label: 'Subtle' },
  { value: 'elevated', label: 'Elevated' },
  { value: 'dramatic', label: 'Dramatic' },
];

const BUTTON_STYLES: { value: ButtonStyleVariant; label: string; desc: string }[] = [
  { value: 'solid', label: 'Solid', desc: 'Filled button ground' },
  { value: 'outline', label: 'Outline', desc: 'Crisp architectural border' },
  { value: 'soft', label: 'Soft Tint', desc: 'Subtle translucent fill' },
];

const CARD_STYLES: { value: ProductCardAppearance; label: string; desc: string }[] = [
  { value: 'minimal', label: 'Minimal', desc: 'Borderless gallery framing' },
  { value: 'bordered', label: 'Bordered', desc: 'Framed surface with hairline' },
  { value: 'elevated', label: 'Elevated', desc: 'Lifted surface with shadow' },
  { value: 'editorial', label: 'Editorial', desc: 'Bottom rule lookbook layout' },
];

export const AdminThemeCustomizerPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    workspace,
    hasUnpublishedTheme,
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
  } = useTheme();
  const { currentUser, can } = useAdminAuth();
  const { state: cmsState, publishAnnouncementBar } = useCms();

  const publishedAnnSection = cmsState.homepagePublished.find(
    (s) => s.type === 'announcement_bar',
  );
  const publishedBannerConfig = useMemo(
    () => resolveAnnouncementBarConfig(publishedAnnSection),
    [publishedAnnSection],
  );
  const [announcementDraft, setAnnouncementDraft] = useState<AnnouncementBarConfig>(
    () => publishedBannerConfig,
  );

  useEffect(() => {
    setAnnouncementDraft(publishedBannerConfig);
  }, [publishedBannerConfig]);

  const hasUnpublishedBanner = useMemo(
    () => JSON.stringify(announcementDraft) !== JSON.stringify(publishedBannerConfig),
    [announcementDraft, publishedBannerConfig],
  );

  const [activeTab, setActiveTab] = useState<EditorTab>('presets');
  const [viewport, setViewport] = useState<PreviewViewport>('desktop');
  const [rawHexInputs, setRawHexInputs] = useState<Partial<Record<keyof ThemeColors, string>>>({});
  const [hexErrors, setHexErrors] = useState<Partial<Record<keyof ThemeColors, string>>>({});
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [showCssInspector, setShowCssInspector] = useState(false);

  const draft = workspace.draftTheme;

  const contrastChecks = useMemo(() => {
    const c = draft.colors;
    return [
      {
        id: 'body-bg',
        label: 'Body Text on Background',
        fgKey: 'bodyText' as const,
        bgKey: 'background' as const,
        ratio: getContrastRatio(c.bodyText, c.background),
      },
      {
        id: 'heading-surface',
        label: 'Heading on Surface',
        fgKey: 'headingText' as const,
        bgKey: 'surface' as const,
        ratio: getContrastRatio(c.headingText, c.surface),
      },
      {
        id: 'button',
        label: 'Button Text on Button Fill',
        fgKey: 'buttonText' as const,
        bgKey: 'buttonBackground' as const,
        ratio: getContrastRatio(c.buttonText, c.buttonBackground),
      },
      {
        id: 'nav',
        label: 'Nav Text on Nav Bar',
        fgKey: 'navText' as const,
        bgKey: 'navBackground' as const,
        ratio: getContrastRatio(c.navText, c.navBackground),
      },
      {
        id: 'footer',
        label: 'Footer Text on Footer',
        fgKey: 'footerText' as const,
        bgKey: 'footerBackground' as const,
        ratio: getContrastRatio(c.footerText, c.footerBackground),
      },
    ];
  }, [draft.colors]);

  const lowContrastCount = contrastChecks.filter((chk) => chk.ratio < 4.5).length;

  const generatedCssSnippet = useMemo(() => {
    const vars = themeToCssVarMap(draft);
    const lines = Object.entries(vars)
      .slice(0, 20)
      .map(([k, v]) => `  ${k}: ${v};`);
    return `:root {\n${lines.join('\n')}\n}`;
  }, [draft]);

  if (!can('theme:manage')) {
    return <AccessDeniedPanel requiredRole="Admin or Content Manager" />;
  }

  const handleColorPickerChange = (key: keyof ThemeColors, value: string) => {
    const normalized = normalizeHex(value);
    setRawHexInputs((prev) => ({ ...prev, [key]: normalized }));
    setHexErrors((prev) => ({ ...prev, [key]: undefined }));
    updateDraftTheme((curr) => ({
      ...curr,
      colors: { ...curr.colors, [key]: normalized },
    }));
  };

  const handleHexInputChange = (key: keyof ThemeColors, input: string) => {
    const formatted = input.startsWith('#') ? input : `#${input}`;
    setRawHexInputs((prev) => ({ ...prev, [key]: formatted }));
    if (isValidHex(formatted)) {
      const normalized = normalizeHex(formatted);
      setHexErrors((prev) => ({ ...prev, [key]: undefined }));
      updateDraftTheme((curr) => ({
        ...curr,
        colors: { ...curr.colors, [key]: normalized },
      }));
    } else {
      setHexErrors((prev) => ({
        ...prev,
        [key]: 'Use valid 3 or 6-digit HEX (e.g. #171717)',
      }));
    }
  };

  const handleAutoFixContrast = () => {
    updateDraftTheme((curr) => {
      const next = { ...curr.colors };
      if (getContrastRatio(next.bodyText, next.background) < 4.5) {
        next.bodyText = pickReadableTextFor(next.background);
      }
      if (getContrastRatio(next.headingText, next.surface) < 4.5) {
        next.headingText = pickReadableTextFor(next.surface);
      }
      if (getContrastRatio(next.buttonText, next.buttonBackground) < 4.5) {
        next.buttonText = pickReadableTextFor(next.buttonBackground);
      }
      if (getContrastRatio(next.navText, next.navBackground) < 4.5) {
        next.navText = pickReadableTextFor(next.navBackground);
      }
      if (getContrastRatio(next.footerText, next.footerBackground) < 4.5) {
        next.footerText = pickReadableTextFor(next.footerBackground);
      }
      return { ...curr, colors: next };
    });
    setRawHexInputs({});
    setHexErrors({});
  };

  const handleSwitchPreset = (themeId: string) => {
    switchPreset(themeId);
    setRawHexInputs({});
    setHexErrors({});
  };

  const handleOpenLiveSitePreview = () => {
    setLiveDraftPreview(true);
    navigate('/');
  };

  const hasInvalidHex = Object.values(hexErrors).some(Boolean);

  return (
    <div>
      <AdminPageHeader
        eyebrow="WEBSITE MANAGEMENT"
        title="Global Theme Customizer"
        description="Control colors, typography, radii, shadows, and card styling for the entire customer-facing ENCRIPTED storefront. The Admin Panel stays visually independent."
        actions={
          <>
            <button
              type="button"
              onClick={() => saveDraftTheme(currentUser?.name)}
              disabled={hasInvalidHex}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#FFFFFF] border border-[#E8E6E1] text-[11px] font-medium tracking-[0.16em] uppercase text-[#191919] hover:border-[#191919] disabled:opacity-40 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Draft</span>
            </button>

            <button
              type="button"
              onClick={handleOpenLiveSitePreview}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#FFFFFF] border border-[#E8E6E1] text-[11px] font-medium tracking-[0.16em] uppercase text-[#191919] hover:border-[#191919] cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Preview Full Site</span>
            </button>

            <button
              type="button"
              onClick={() => {
                publishTheme(currentUser?.name);
                if (hasUnpublishedBanner) {
                  publishAnnouncementBar(announcementDraft, currentUser?.name);
                }
              }}
              disabled={hasInvalidHex}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#191919] text-[#F5F4F0] text-[11px] font-medium tracking-[0.18em] uppercase hover:bg-[#333333] disabled:opacity-40 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#A99B89]" />
              <span>{hasUnpublishedTheme ? 'Publish Theme*' : 'Publish Theme'}</span>
            </button>
          </>
        }
      />

      {/* Status & Lifecycle Bar */}
      <AdminCard className="px-5 py-3.5 mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 text-[12px]">
          <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#85817A]">
            EDITING:
          </span>
          <span className="font-semibold text-[#191919]">{draft.name}</span>
          <StatusBadge status={hasUnpublishedTheme ? 'Draft' : 'Published'} />
          <span className="text-[#E8E6E1]">|</span>
          <span className="text-[11px] text-[#85817A]">
            Live Storefront:{' '}
            <strong className="text-[#191919]">{workspace.publishedTheme.name}</strong>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => duplicateTheme(draft.id, undefined, currentUser?.name)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#E8E6E1] text-[10px] font-medium tracking-[0.15em] uppercase text-[#191919] hover:border-[#191919] cursor-pointer"
          >
            <Copy className="w-3 h-3" />
            <span>Duplicate</span>
          </button>

          {hasUnpublishedTheme && (
            <button
              type="button"
              onClick={() => {
                discardDraftChanges();
                setRawHexInputs({});
                setHexErrors({});
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#E8E6E1] text-[10px] font-medium tracking-[0.15em] uppercase text-[#85817A] hover:text-[#191919] hover:border-[#191919] cursor-pointer"
            >
              <span>Discard Draft</span>
            </button>
          )}

          {workspace.previousPublishedThemes.length > 0 && (
            <button
              type="button"
              onClick={() => {
                restorePreviousPublished(0, currentUser?.name);
                setRawHexInputs({});
                setHexErrors({});
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#A99B89] bg-[#FAF9F6] text-[10px] font-medium tracking-[0.15em] uppercase text-[#191919] hover:bg-[#EFECE5] cursor-pointer"
              title={`Restore "${workspace.previousPublishedThemes[0].name}"`}
            >
              <History className="w-3 h-3 text-[#A99B89]" />
              <span>Restore Previous ({workspace.previousPublishedThemes[0].name})</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setResetConfirmOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#E8E6E1] text-[10px] font-medium tracking-[0.15em] uppercase text-[#85817A] hover:text-[#8A2C2C] hover:border-[#8A2C2C] cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset Default</span>
          </button>
        </div>
      </AdminCard>

      {/* Main Split Workspace: Left Controls (5 cols) | Right Live Preview (7 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* LEFT: Theme Editor Controls */}
        <div className="xl:col-span-5 space-y-5">
          {/* Category Tabs */}
          <div className="grid grid-cols-5 border border-[#E8E6E1] bg-[#FFFFFF]">
            {(
              [
                { id: 'presets', label: 'Presets', icon: Sparkles },
                { id: 'colors', label: 'Colors', icon: Palette },
                { id: 'typography', label: 'Type', icon: Type },
                { id: 'components', label: 'UI Style', icon: Sliders },
                { id: 'banner', label: 'Banner', icon: Megaphone },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative py-3 px-1.5 flex flex-col sm:flex-row items-center justify-center gap-1 text-[9.5px] font-semibold tracking-[0.14em] uppercase border-r last:border-r-0 border-[#E8E6E1] transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#171717] text-[#F5F4F0]'
                      : 'bg-[#FFFFFF] text-[#85817A] hover:text-[#191919]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{tab.label}</span>
                  {tab.id === 'banner' && hasUnpublishedBanner && (
                    <span
                      className="w-1.5 h-1.5 rounded-full bg-[#A99B89] shrink-0"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* TAB 1: PRESETS & THEME MANAGEMENT */}
          {activeTab === 'presets' && (
            <div className="space-y-4">
              <AdminCard className="p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#85817A]">
                      CURATED &amp; CUSTOM THEMES
                    </p>
                    <h2 className="font-editorial text-xl text-[#191919] mt-0.5">
                      Select &amp; Customize a Theme
                    </h2>
                  </div>
                  <span className="text-[11px] text-[#85817A]">{workspace.themes.length} saved</span>
                </div>

                {/* Editable Name for Current Draft */}
                <div>
                  <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1.5">
                    Active Draft Theme Name
                  </label>
                  <input
                    type="text"
                    value={draft.name}
                    onChange={(e) =>
                      updateDraftTheme((curr) => ({ ...curr, name: e.target.value }))
                    }
                    className="w-full px-3 py-2 bg-[#F5F4F0] border border-[#E8E6E1] text-[13px] text-[#191919] focus:outline-none focus:border-[#191919]"
                  />
                </div>

                {/* Preset & Custom Theme Cards */}
                <div className="space-y-3 pt-1">
                  {workspace.themes.map((t) => {
                    const isEditing = draft.id === t.id;
                    const isPublished = workspace.publishedTheme.id === t.id;
                    const swatches = [
                      t.colors.background,
                      t.colors.surface,
                      t.colors.accent,
                      t.colors.secondary,
                      t.colors.primary,
                      t.colors.tertiary ?? '#B8A18B',
                    ];

                    return (
                      <div
                        key={t.id}
                        className={`p-4 border transition-colors ${
                          isEditing
                            ? 'border-[#191919] bg-[#FAF9F6]'
                            : 'border-[#E8E6E1] bg-[#FFFFFF] hover:border-[#A99B89]'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="text-[13px] font-semibold text-[#191919]">{t.name}</p>
                              {t.isPreset && (
                                <span className="text-[9px] tracking-[0.16em] uppercase px-1.5 py-0.5 bg-[#EFECE5] text-[#85817A]">
                                  Preset
                                </span>
                              )}
                              {isPublished && <StatusBadge status="Published" />}
                              {isEditing && !isPublished && <StatusBadge status="Draft" />}
                            </div>
                            <p className="text-[11px] text-[#85817A] mt-1 leading-relaxed">
                              {t.description}
                            </p>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            {!isEditing && (
                              <button
                                type="button"
                                onClick={() => handleSwitchPreset(t.id)}
                                className="px-2.5 py-1.5 border border-[#191919] text-[#191919] text-[10px] font-medium tracking-[0.14em] uppercase hover:bg-[#F5F4F0] cursor-pointer"
                              >
                                Preview
                              </button>
                            )}
                            {(!isPublished || (isEditing && hasUnpublishedTheme)) && (
                              <button
                                type="button"
                                onClick={() => {
                                  if (isEditing) {
                                    publishTheme(currentUser?.name);
                                  } else {
                                    publishPreset(t.id, currentUser?.name);
                                    setRawHexInputs({});
                                    setHexErrors({});
                                  }
                                }}
                                disabled={isEditing && hasInvalidHex}
                                className="px-3 py-1.5 bg-[#191919] text-[#F5F4F0] text-[10px] font-medium tracking-[0.14em] uppercase hover:bg-[#333333] disabled:opacity-40 cursor-pointer"
                              >
                                Apply Live
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => duplicateTheme(t.id, undefined, currentUser?.name)}
                              title="Duplicate theme"
                              className="p-1.5 border border-[#E8E6E1] text-[#85817A] hover:text-[#191919] hover:border-[#191919] cursor-pointer"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>
                            {!t.isPreset && (
                              <button
                                type="button"
                                onClick={() => deleteCustomTheme(t.id)}
                                title="Delete custom theme"
                                className="p-1.5 border border-[#E8E6E1] text-[#85817A] hover:text-[#8A2C2C] hover:border-[#8A2C2C] cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Palette Swatch Strip */}
                        <div className="mt-3 flex items-center justify-between gap-3">
                          <div className="flex items-center gap-1.5">
                            {swatches.map((hex, i) => (
                              <span
                                key={`${t.id}-sw-${i}`}
                                title={hex}
                                className="w-6 h-6 border border-[#191919]/15"
                                style={{ backgroundColor: hex }}
                              />
                            ))}
                          </div>
                          <span className="text-[10px] font-mono text-[#85817A]">
                            {t.typography.headingFont} / {t.typography.bodyFont}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </AdminCard>

              {/* Previously Published Rollback History */}
              {workspace.previousPublishedThemes.length > 0 && (
                <AdminCard className="p-5">
                  <div className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.22em] uppercase text-[#85817A] mb-3">
                    <History className="w-3.5 h-3.5 text-[#A99B89]" />
                    <span>PUBLISH HISTORY (1-CLICK RESTORE)</span>
                  </div>
                  <div className="divide-y divide-[#E8E6E1]">
                    {workspace.previousPublishedThemes.slice(0, 4).map((snap, idx) => (
                      <div
                        key={`${snap.id}-${idx}`}
                        className="py-2.5 flex items-center justify-between gap-3 text-[12px]"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className="w-4 h-4 border border-[#191919]/20 shrink-0"
                            style={{ backgroundColor: snap.colors.background }}
                          />
                          <div className="min-w-0">
                            <p className="font-medium text-[#191919] truncate">{snap.name}</p>
                            <p className="text-[10px] text-[#85817A]">{snap.updatedAt}</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => restorePreviousPublished(idx, currentUser?.name)}
                          className="px-2.5 py-1 border border-[#E8E6E1] text-[10px] tracking-[0.14em] uppercase text-[#191919] hover:border-[#191919] cursor-pointer"
                        >
                          Restore
                        </button>
                      </div>
                    ))}
                  </div>
                </AdminCard>
              )}
            </div>
          )}

          {/* TAB 2: CUSTOM COLOR EDITOR + CONTRAST GUARD */}
          {activeTab === 'colors' && (
            <div className="space-y-4">
              {/* WCAG Contrast Health Card */}
              <AdminCard className="p-4">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2">
                    {lowContrastCount > 0 ? (
                      <AlertTriangle className="w-4 h-4 text-[#8A2C2C]" />
                    ) : (
                      <Check className="w-4 h-4 text-[#191919]" />
                    )}
                    <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#191919]">
                      WCAG ACCESSIBILITY CONTRAST
                    </span>
                  </div>
                  {lowContrastCount > 0 && (
                    <button
                      type="button"
                      onClick={handleAutoFixContrast}
                      className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#191919] text-[#F5F4F0] text-[9px] tracking-[0.16em] uppercase cursor-pointer"
                    >
                      <Wand2 className="w-3 h-3" />
                      <span>Auto-Fix ({lowContrastCount})</span>
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {contrastChecks.map((chk) => {
                    const pass = chk.ratio >= 4.5;
                    return (
                      <div
                        key={chk.id}
                        className={`px-2.5 py-1.5 border text-[11px] flex items-center justify-between ${
                          pass
                            ? 'bg-[#FAF9F6] border-[#E8E6E1] text-[#191919]'
                            : 'bg-[#FBF2F2] border-[#E5C5C5] text-[#8A2C2C]'
                        }`}
                      >
                        <span className="truncate pr-2">{chk.label}</span>
                        <span className="font-mono text-[10px] font-semibold shrink-0">
                          {chk.ratio}:1 {chk.ratio >= 7 ? 'AAA' : pass ? 'AA' : 'LOW'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </AdminCard>

              {/* Color Groups (14 Tokens) */}
              {COLOR_GROUPS.map((group) => (
                <AdminCard key={group.title} className="p-5 space-y-3.5">
                  <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#85817A] border-b border-[#E8E6E1] pb-2">
                    {group.title}
                  </p>
                  <div className="space-y-3">
                    {group.fields.map((field) => {
                      const currentHex = draft.colors[field.key] ?? field.fallback;
                      const displayVal = rawHexInputs[field.key] ?? currentHex;
                      const err = hexErrors[field.key];
                      return (
                        <div key={field.key}>
                          <div className="flex items-center justify-between gap-3">
                            <div className="min-w-0">
                              <p className="text-[12px] font-medium text-[#191919]">{field.label}</p>
                              <p className="text-[10px] text-[#85817A] truncate">{field.hint}</p>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <input
                                type="color"
                                aria-label={`${field.label} color picker`}
                                value={isValidHex(currentHex) ? normalizeHex(currentHex) : field.fallback}
                                onChange={(e) => handleColorPickerChange(field.key, e.target.value)}
                                className="w-9 h-9 p-0.5 bg-[#FFFFFF] border border-[#E8E6E1] cursor-pointer"
                              />
                              <input
                                type="text"
                                aria-label={`${field.label} hex value`}
                                value={displayVal}
                                onChange={(e) => handleHexInputChange(field.key, e.target.value)}
                                maxLength={7}
                                className={`w-24 px-2.5 py-2 bg-[#F5F4F0] border font-mono text-[12px] uppercase text-[#191919] focus:outline-none ${
                                  err ? 'border-[#8A2C2C]' : 'border-[#E8E6E1] focus:border-[#191919]'
                                }`}
                              />
                            </div>
                          </div>
                          {err && <p className="text-[10px] text-[#8A2C2C] mt-1 text-right">{err}</p>}
                        </div>
                      );
                    })}
                  </div>
                </AdminCard>
              ))}
            </div>
          )}

          {/* TAB 3: TYPOGRAPHY SETTINGS */}
          {activeTab === 'typography' && (
            <AdminCard className="p-5 space-y-5">
              <div>
                <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#85817A]">
                  STOREFRONT TYPOGRAPHY
                </p>
                <h2 className="font-editorial text-xl text-[#191919] mt-0.5">
                  Fonts, Scale &amp; Tracking
                </h2>
              </div>

              <div>
                <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1.5">
                  Heading / Editorial Font
                </label>
                <select
                  value={draft.typography.headingFont}
                  onChange={(e) =>
                    updateDraftTheme((curr) => ({
                      ...curr,
                      typography: {
                        ...curr.typography,
                        headingFont: e.target.value as HeadingFontOption,
                      },
                    }))
                  }
                  className="w-full px-3 py-2.5 bg-[#F5F4F0] border border-[#E8E6E1] text-[13px] text-[#191919]"
                >
                  {HEADING_FONTS.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1.5">
                  Body &amp; UI Font
                </label>
                <select
                  value={draft.typography.bodyFont}
                  onChange={(e) =>
                    updateDraftTheme((curr) => ({
                      ...curr,
                      typography: {
                        ...curr.typography,
                        bodyFont: e.target.value as BodyFontOption,
                      },
                    }))
                  }
                  className="w-full px-3 py-2.5 bg-[#F5F4F0] border border-[#E8E6E1] text-[13px] text-[#191919]"
                >
                  {BODY_FONTS.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A]">
                    Font Size Scale
                  </label>
                  <span className="font-mono text-[11px] text-[#191919]">
                    {Math.round(draft.typography.fontSizeScale * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0.9}
                  max={1.12}
                  step={0.02}
                  value={draft.typography.fontSizeScale}
                  onChange={(e) =>
                    updateDraftTheme((curr) => ({
                      ...curr,
                      typography: {
                        ...curr.typography,
                        fontSizeScale: Number(e.target.value),
                      },
                    }))
                  }
                  className="w-full accent-[#191919] cursor-pointer"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-2">
                  Heading Font Weight
                </label>
                <div className="grid grid-cols-5 gap-1.5">
                  {HEADING_WEIGHTS.map((w) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() =>
                        updateDraftTheme((curr) => ({
                          ...curr,
                          typography: { ...curr.typography, headingWeight: w },
                        }))
                      }
                      className={`py-2 text-[11px] border cursor-pointer ${
                        draft.typography.headingWeight === w
                          ? 'bg-[#191919] text-[#F5F4F0] border-[#191919]'
                          : 'bg-[#FFFFFF] text-[#85817A] border-[#E8E6E1] hover:border-[#191919]'
                      }`}
                    >
                      {w}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-2">
                  Body Font Weight
                </label>
                <div className="grid grid-cols-4 gap-1.5">
                  {BODY_WEIGHTS.map((w) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() =>
                        updateDraftTheme((curr) => ({
                          ...curr,
                          typography: { ...curr.typography, bodyWeight: w },
                        }))
                      }
                      className={`py-2 text-[11px] border cursor-pointer ${
                        draft.typography.bodyWeight === w
                          ? 'bg-[#191919] text-[#F5F4F0] border-[#191919]'
                          : 'bg-[#FFFFFF] text-[#85817A] border-[#E8E6E1] hover:border-[#191919]'
                      }`}
                    >
                      {w}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-2">
                  Letter Spacing
                </label>
                <div className="grid grid-cols-4 gap-1.5">
                  {LETTER_SPACINGS.map((ls) => (
                    <button
                      key={ls.value}
                      type="button"
                      onClick={() =>
                        updateDraftTheme((curr) => ({
                          ...curr,
                          typography: { ...curr.typography, letterSpacing: ls.value },
                        }))
                      }
                      className={`py-2 text-[10px] tracking-[0.12em] uppercase border cursor-pointer ${
                        draft.typography.letterSpacing === ls.value
                          ? 'bg-[#191919] text-[#F5F4F0] border-[#191919]'
                          : 'bg-[#FFFFFF] text-[#85817A] border-[#E8E6E1] hover:border-[#191919]'
                      }`}
                    >
                      {ls.label}
                    </button>
                  ))}
                </div>
              </div>
            </AdminCard>
          )}

          {/* TAB 4: COMPONENT STYLING */}
          {activeTab === 'components' && (
            <AdminCard className="p-5 space-y-5">
              <div>
                <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#85817A]">
                  COMPONENT GEOMETRY &amp; SURFACE
                </p>
                <h2 className="font-editorial text-xl text-[#191919] mt-0.5">
                  Radii, Borders, Shadows &amp; Cards
                </h2>
              </div>

              {/* Radii Sliders */}
              {(
                [
                  { key: 'buttonRadius', label: 'Button Corner Radius', max: 24 },
                  { key: 'cardRadius', label: 'Card Corner Radius', max: 20 },
                  { key: 'inputRadius', label: 'Input Corner Radius', max: 16 },
                ] as const
              ).map((item) => (
                <div key={item.key}>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A]">
                      {item.label}
                    </label>
                    <span className="font-mono text-[11px] text-[#191919]">
                      {draft.components[item.key]}px
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={item.max}
                    step={1}
                    value={draft.components[item.key]}
                    onChange={(e) =>
                      updateDraftTheme((curr) => ({
                        ...curr,
                        components: { ...curr.components, [item.key]: Number(e.target.value) },
                      }))
                    }
                    className="w-full accent-[#191919] cursor-pointer"
                  />
                </div>
              ))}

              {/* Border Thickness */}
              <div>
                <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-2">
                  Border Thickness
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {([0, 1, 2] as const).map((px) => (
                    <button
                      key={px}
                      type="button"
                      onClick={() =>
                        updateDraftTheme((curr) => ({
                          ...curr,
                          components: { ...curr.components, borderThickness: px },
                        }))
                      }
                      className={`py-2 text-[11px] border cursor-pointer ${
                        draft.components.borderThickness === px
                          ? 'bg-[#191919] text-[#F5F4F0] border-[#191919]'
                          : 'bg-[#FFFFFF] text-[#85817A] border-[#E8E6E1] hover:border-[#191919]'
                      }`}
                    >
                      {px === 0 ? 'None (0px)' : `${px}px`}
                    </button>
                  ))}
                </div>
              </div>

              {/* Shadow Intensity */}
              <div>
                <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-2">
                  Shadow Intensity
                </label>
                <div className="grid grid-cols-4 gap-1.5">
                  {SHADOW_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() =>
                        updateDraftTheme((curr) => ({
                          ...curr,
                          components: { ...curr.components, shadowIntensity: opt.value },
                        }))
                      }
                      className={`py-2 text-[10px] tracking-[0.12em] uppercase border cursor-pointer ${
                        draft.components.shadowIntensity === opt.value
                          ? 'bg-[#191919] text-[#F5F4F0] border-[#191919]'
                          : 'bg-[#FFFFFF] text-[#85817A] border-[#E8E6E1] hover:border-[#191919]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Button Style */}
              <div>
                <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-2">
                  Primary Button Style
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {BUTTON_STYLES.map((st) => (
                    <button
                      key={st.value}
                      type="button"
                      onClick={() =>
                        updateDraftTheme((curr) => ({
                          ...curr,
                          components: { ...curr.components, buttonStyle: st.value },
                        }))
                      }
                      className={`p-2.5 text-left border cursor-pointer ${
                        draft.components.buttonStyle === st.value
                          ? 'bg-[#191919] text-[#F5F4F0] border-[#191919]'
                          : 'bg-[#FFFFFF] text-[#191919] border-[#E8E6E1] hover:border-[#191919]'
                      }`}
                    >
                      <p className="text-[11px] font-semibold tracking-[0.12em] uppercase">
                        {st.label}
                      </p>
                      <p
                        className={`text-[10px] mt-0.5 ${
                          draft.components.buttonStyle === st.value
                            ? 'text-[#A99B89]'
                            : 'text-[#85817A]'
                        }`}
                      >
                        {st.desc}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Product Card Appearance */}
              <div>
                <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-2">
                  Product Card Appearance
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {CARD_STYLES.map((cs) => (
                    <button
                      key={cs.value}
                      type="button"
                      onClick={() =>
                        updateDraftTheme((curr) => ({
                          ...curr,
                          components: { ...curr.components, productCardStyle: cs.value },
                        }))
                      }
                      className={`p-3 text-left border cursor-pointer ${
                        draft.components.productCardStyle === cs.value
                          ? 'bg-[#191919] text-[#F5F4F0] border-[#191919]'
                          : 'bg-[#FFFFFF] text-[#191919] border-[#E8E6E1] hover:border-[#191919]'
                      }`}
                    >
                      <p className="text-[11px] font-semibold tracking-[0.12em] uppercase">
                        {cs.label}
                      </p>
                      <p
                        className={`text-[10px] mt-0.5 ${
                          draft.components.productCardStyle === cs.value
                            ? 'text-[#A99B89]'
                            : 'text-[#85817A]'
                        }`}
                      >
                        {cs.desc}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            </AdminCard>
          )}

          {/* TAB 5: TOP ANNOUNCEMENT BANNER EDITOR (Live Synced with Right Preview) */}
          {activeTab === 'banner' && (
            <AdminCard className="p-5 space-y-4">
              <div className="pb-3 border-b border-[#E8E6E1] flex items-center justify-between gap-2">
                <div>
                  <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#85817A]">
                    TOP STOREFRONT STRIP
                  </p>
                  <h2 className="font-editorial text-xl text-[#191919] mt-0.5">
                    Announcement Banner Editor
                  </h2>
                </div>
                {hasUnpublishedBanner && <StatusBadge status="Draft" />}
              </div>

              <AnnouncementBannerEditor
                compact
                hideInlinePreview
                config={announcementDraft}
                onChange={setAnnouncementDraft}
                onPublishLive={() =>
                  publishAnnouncementBar(announcementDraft, currentUser?.name)
                }
              />
            </AdminCard>
          )}
        </div>

        {/* RIGHT: Real-Time Storefront Live Preview */}
        <div className="xl:col-span-7 xl:sticky xl:top-20 space-y-4">
          <AdminCard className="p-4">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#85817A]">
                  REAL-TIME STOREFRONT PREVIEW
                </p>
                <p className="text-[12px] text-[#191919] mt-0.5">
                  Updates instantly as you edit colors, typography, and component tokens.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <div className="inline-flex border border-[#E8E6E1] bg-[#F5F4F0]">
                  {(
                    [
                      { id: 'desktop', icon: Monitor, label: 'Desktop' },
                      { id: 'tablet', icon: Tablet, label: 'Tablet' },
                      { id: 'mobile', icon: Smartphone, label: 'Mobile' },
                    ] as const
                  ).map((vp) => {
                    const Icon = vp.icon;
                    const active = viewport === vp.id;
                    return (
                      <button
                        key={vp.id}
                        type="button"
                        onClick={() => setViewport(vp.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[10px] tracking-[0.14em] uppercase cursor-pointer ${
                          active
                            ? 'bg-[#191919] text-[#F5F4F0]'
                            : 'text-[#85817A] hover:text-[#191919]'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">{vp.label}</span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => setShowCssInspector((v) => !v)}
                  title="Inspect generated CSS variables"
                  className={`p-2 border cursor-pointer ${
                    showCssInspector
                      ? 'bg-[#191919] text-[#F5F4F0] border-[#191919]'
                      : 'bg-[#FFFFFF] text-[#85817A] border-[#E8E6E1] hover:text-[#191919]'
                  }`}
                >
                  <Code2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {showCssInspector && (
              <pre className="mb-4 p-4 bg-[#171717] text-[#EAE7E0] text-[11px] font-mono overflow-x-auto leading-relaxed">
                {generatedCssSnippet}
              </pre>
            )}

            <ThemeLivePreview
              theme={draft}
              viewport={viewport}
              announcementConfig={announcementDraft}
              highlightBanner={activeTab === 'banner'}
              onClickBanner={() => setActiveTab('banner')}
            />
          </AdminCard>
        </div>
      </div>

      {/* Sticky Bottom Bar When Draft Theme or Banner Changes Are Not Yet Published Live */}
      {(hasUnpublishedTheme || hasUnpublishedBanner) && (
        <div className="sticky bottom-4 z-30 mt-6 bg-[#171717] text-[#F5F4F0] border border-[#A99B89]/50 px-5 py-3.5 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 text-[12px]">
            <span className="px-2 py-0.5 bg-[#A99B89] text-[#171717] text-[9px] font-semibold tracking-[0.18em] uppercase shrink-0">
              UNPUBLISHED DRAFT
            </span>
            <span>
              {hasUnpublishedTheme && hasUnpublishedBanner ? (
                <>
                  Unsaved changes in <strong>{draft.name}</strong> theme &amp;{' '}
                  <strong>Top Announcement Banner</strong> are ready to publish live.
                </>
              ) : hasUnpublishedBanner ? (
                <>
                  <strong>Top Announcement Banner</strong> edits are in live preview — click publish to apply on the main storefront.
                </>
              ) : (
                <>
                  <strong>{draft.name}</strong> is only in preview —{' '}
                  <span className="text-[#A99B89]">{workspace.publishedTheme.name}</span> is still
                  live on the main storefront.
                </>
              )}
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleOpenLiveSitePreview}
              className="px-3.5 py-2 border border-white/25 text-[10px] font-medium tracking-[0.16em] uppercase text-[#F5F4F0] hover:border-white cursor-pointer"
            >
              Preview Site
            </button>
            <button
              type="button"
              onClick={() => {
                if (hasUnpublishedTheme) publishTheme(currentUser?.name);
                if (hasUnpublishedBanner) publishAnnouncementBar(announcementDraft, currentUser?.name);
              }}
              disabled={hasUnpublishedTheme && hasInvalidHex}
              className="inline-flex items-center gap-1.5 px-5 py-2 bg-[#F5F4F0] text-[#171717] text-[10px] font-semibold tracking-[0.18em] uppercase hover:bg-[#EAE7E0] disabled:opacity-40 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Publish to Main Storefront</span>
            </button>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={resetConfirmOpen}
        title="Reset Draft to Warm Luxury?"
        description="This restores the default Warm Luxury ENCRIPTED palette (#EAE1D5, #F5F0E8, #B96B4D, #817A62, #473A32), typography, and component geometry in your draft editor. Click Publish afterward to update the live storefront."
        confirmLabel="Reset to Default"
        onCancel={() => setResetConfirmOpen(false)}
        onConfirm={() => {
          resetToDefault(currentUser?.name);
          setRawHexInputs({});
          setHexErrors({});
          setResetConfirmOpen(false);
        }}
      />
    </div>
  );
};
