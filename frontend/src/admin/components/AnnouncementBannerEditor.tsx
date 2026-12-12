import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Megaphone,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { useTheme } from '../../context/ThemeContext';
import type { AnnouncementBannerMessage, AnnouncementBarConfig } from '../types/admin';
import { DEFAULT_ANNOUNCEMENT_BAR_CONFIG } from '../utils/announcementUtils';
import { formatINR } from '../../utils/format';

interface AnnouncementBannerEditorProps {
  config: AnnouncementBarConfig;
  onChange: (next: AnnouncementBarConfig) => void;
  onPublishLive?: () => void;
  compact?: boolean;
  hideInlinePreview?: boolean;
}

const BAR_PRESETS: { label: string; bg: string; text: string; accent: string }[] = [
  { label: 'Obsidian', bg: '#111111', text: '#F5F4F0', accent: '#A99B89' },
  { label: 'Dark Espresso', bg: '#2B221B', text: '#F5EDE3', accent: '#B5A38B' },
  { label: 'Warm Umber', bg: '#514235', text: '#F8F5F0', accent: '#D5C7B6' },
  { label: 'Soft Ivory', bg: '#EAE7E0', text: '#191919', accent: '#85817A' },
  { label: 'Charcoal Slate', bg: '#1E2226', text: '#F5F4F0', accent: '#A99B89' },
];

const LINK_PRESETS = [
  '/shop',
  '/shop?sale=true',
  '/shop/women',
  '/shop/men',
  '/shop/kids',
  '/shop/accessories',
  '/collection/outerwear-edit',
  '/collection/knitwear-essentials',
  '/lookbook',
  '/help',
];

export const AnnouncementBannerEditor: React.FC<AnnouncementBannerEditorProps> = ({
  config,
  onChange,
  onPublishLive,
  compact = false,
  hideInlinePreview = false,
}) => {
  const { state } = useCms();
  const { workspace } = useTheme();
  const [previewIdx, setPreviewIdx] = useState(0);

  const previewSlides = useMemo(() => {
    const list = config.messages
      .filter((m) => m.enabled && m.text.trim().length > 0)
      .map((m) => ({ id: m.id, text: m.text.trim(), url: m.url }));

    if (config.includeFreeShippingSlide) {
      list.push({
        id: 'preview-shipping',
        text: `COMPLIMENTARY EXPRESS DELIVERY ON ORDERS ABOVE ${formatINR(state.settings.freeShippingThreshold)}`,
        url: '/help',
      });
    }

    return list.length > 0
      ? list
      : [{ id: 'empty', text: 'ADD AN ANNOUNCEMENT MESSAGE BELOW', url: '/shop' }];
  }, [config.messages, config.includeFreeShippingSlide, state.settings.freeShippingThreshold]);

  const safeIdx = previewIdx % previewSlides.length;
  const currentPreview = previewSlides[safeIdx];

  const storeThemeColors = workspace.publishedTheme.colors;
  const previewBg = config.useThemeColors ? storeThemeColors.footerBackground : config.backgroundColor;
  const previewText = config.useThemeColors ? storeThemeColors.footerText : config.textColor;
  const previewAccent = config.useThemeColors ? storeThemeColors.accent : config.accentColor;

  const update = (patch: Partial<AnnouncementBarConfig>) => {
    onChange({ ...config, ...patch });
  };

  const updateMessage = (id: string, patch: Partial<AnnouncementBannerMessage>) => {
    update({
      messages: config.messages.map((m) => (m.id === id ? { ...m, ...patch } : m)),
    });
  };

  const moveMessage = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= config.messages.length) return;
    const copy = [...config.messages];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    update({ messages: copy });
  };

  const addMessage = () => {
    const nextMsg: AnnouncementBannerMessage = {
      id: `ann-${Date.now().toString(36)}`,
      text: 'NEW SEASON ARRIVALS — EXPLORE WINTER 2026',
      url: '/shop',
      enabled: true,
    };
    update({ messages: [...config.messages, nextMsg] });
    setPreviewIdx(config.messages.length);
  };

  const removeMessage = (id: string) => {
    if (config.messages.length <= 1) return;
    update({ messages: config.messages.filter((m) => m.id !== id) });
  };

  return (
    <div className="space-y-5">
      {hideInlinePreview ? (
        <div className="p-3 bg-[#F5F4F0] border border-[#E8E6E1] flex items-center justify-between gap-3">
          <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#191919] inline-flex items-center gap-1.5">
            <Megaphone className="w-3.5 h-3.5 text-[#A99B89]" />
            <span>Show Top Announcement Banner</span>
          </span>
          <label className="inline-flex items-center gap-2 text-[10px] font-medium tracking-[0.16em] uppercase text-[#191919] cursor-pointer">
            <span>{config.enabled ? 'Visible' : 'Hidden'}</span>
            <input
              type="checkbox"
              checked={config.enabled}
              onChange={(e) => update({ enabled: e.target.checked })}
              className="accent-[#191919] w-4 h-4"
            />
          </label>
        </div>
      ) : (
        /* Live Interactive Top Banner Preview */
        <div className="border border-[#E8E6E1] overflow-hidden bg-[#FFFFFF]">
          <div className="px-3.5 py-2 bg-[#F5F4F0] border-b border-[#E8E6E1] flex flex-wrap items-center justify-between gap-2">
            <span className="text-[9.5px] font-semibold tracking-[0.2em] uppercase text-[#191919] inline-flex items-center gap-1.5">
              <Megaphone className="w-3.5 h-3.5 text-[#A99B89]" />
              <span>Live Storefront Banner Preview</span>
            </span>
            <label className="inline-flex items-center gap-2 text-[10px] font-medium tracking-[0.16em] uppercase text-[#191919] cursor-pointer">
              <span>{config.enabled ? 'Visible' : 'Hidden'}</span>
              <input
                type="checkbox"
                checked={config.enabled}
                onChange={(e) => update({ enabled: e.target.checked })}
                className="accent-[#191919] w-3.5 h-3.5"
              />
            </label>
          </div>

          {/* Simulated Storefront Announcement Bar + Brand Wordmark Strip */}
          <div>
            {config.enabled ? (
              <div
                style={{ backgroundColor: previewBg, color: previewText }}
                className="w-full px-3 sm:px-5 h-9 flex items-center justify-between gap-2 text-[9.5px] sm:text-[10.5px] tracking-[0.18em] uppercase transition-colors"
              >
                {config.showSlideCounter ? (
                  <div
                    style={{ color: previewAccent }}
                    className="hidden sm:flex items-center gap-1.5 w-24 text-[8.5px] tracking-[0.2em]"
                  >
                    <span>{String(safeIdx + 1).padStart(2, '0')}</span>
                    <span className="w-3.5 h-[1px] bg-current opacity-35" />
                    <span>{String(previewSlides.length).padStart(2, '0')}</span>
                  </div>
                ) : (
                  <div className="hidden sm:block w-24" />
                )}

                <div className="flex-1 flex items-center justify-center gap-2 min-w-0">
                  {config.showArrows && previewSlides.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setPreviewIdx(
                          (prev) => (prev - 1 + previewSlides.length) % previewSlides.length,
                        )
                      }
                      aria-label="Preview previous slide"
                      style={{ color: previewAccent }}
                      className="p-0.5 hover:opacity-100 opacity-80 cursor-pointer shrink-0"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <span className="truncate text-center">{currentPreview.text}</span>
                  {config.showArrows && previewSlides.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setPreviewIdx((prev) => (prev + 1) % previewSlides.length)}
                      aria-label="Preview next slide"
                      style={{ color: previewAccent }}
                      className="p-0.5 hover:opacity-100 opacity-80 cursor-pointer shrink-0"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {config.showUtilityLinks && !compact ? (
                  <div className="hidden md:flex items-center justify-end gap-2.5 text-[8.5px] tracking-[0.14em] opacity-75 shrink-0">
                    <span>Download App</span>
                    <span className="opacity-40">|</span>
                    <span>Track Order</span>
                    <span className="opacity-40">|</span>
                    <span>Help</span>
                  </div>
                ) : (
                  <div className="hidden sm:block w-24" />
                )}
              </div>
            ) : (
              <div className="h-9 px-4 bg-[#F5F4F0] text-[#85817A] text-[10px] tracking-[0.18em] uppercase flex items-center justify-center italic">
                Announcement bar is currently disabled on the storefront
              </div>
            )}

            {/* Simulated Navbar context bar right below */}
            <div
              style={{
                backgroundColor: storeThemeColors.navBackground,
                color: storeThemeColors.navText,
                borderTopColor: storeThemeColors.border,
              }}
              className="h-11 px-4 border-t flex items-center justify-center text-[15px] font-extrabold tracking-[0.28em] uppercase select-none"
            >
              {state.settings.logoText || 'ENCRIPTED'}
            </div>
          </div>
        </div>
      )}

      {/* Rotating Announcement Messages List */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#191919]">
              Rotating Announcement Messages ({config.messages.filter((m) => m.enabled).length} Active)
            </p>
            <p className="text-[11px] text-[#85817A] mt-0.5">
              Edit copy, customize click destination URLs, toggle slides, or reorder.
            </p>
          </div>
          <button
            type="button"
            onClick={addMessage}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#191919] text-[10px] font-medium tracking-[0.16em] uppercase text-[#191919] hover:bg-[#191919] hover:text-[#F5F4F0] transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Slide</span>
          </button>
        </div>

        <datalist id="announcement-link-presets">
          {LINK_PRESETS.map((url) => (
            <option key={url} value={url} />
          ))}
        </datalist>

        <div className="space-y-2.5">
          {config.messages.map((msg, idx) => (
            <div
              key={msg.id}
              className={`p-3 border border-[#E8E6E1] space-y-2 transition-opacity ${
                msg.enabled ? 'bg-[#F5F4F0]' : 'bg-[#F5F4F0]/50 opacity-65'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[9.5px] font-semibold tracking-[0.2em] uppercase text-[#85817A]">
                  Slide #{idx + 1}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveMessage(idx, -1)}
                    title="Move up"
                    className="p-1 bg-[#FFFFFF] border border-[#E8E6E1] disabled:opacity-35 cursor-pointer"
                  >
                    <ArrowUp className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === config.messages.length - 1}
                    onClick={() => moveMessage(idx, 1)}
                    title="Move down"
                    className="p-1 bg-[#FFFFFF] border border-[#E8E6E1] disabled:opacity-35 cursor-pointer"
                  >
                    <ArrowDown className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => updateMessage(msg.id, { enabled: !msg.enabled })}
                    title={msg.enabled ? 'Hide slide' : 'Show slide'}
                    className="p-1 bg-[#FFFFFF] border border-[#E8E6E1] text-[#191919] cursor-pointer"
                  >
                    {msg.enabled ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                  </button>
                  {config.messages.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeMessage(msg.id)}
                      title="Delete slide"
                      className="p-1 bg-[#FFFFFF] border border-[#E8E6E1] text-[#8A2C2C] cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>

              <input
                type="text"
                value={msg.text}
                onChange={(e) => updateMessage(msg.id, { text: e.target.value })}
                placeholder="e.g. PRIVATE ACCESS — USE CODE WINTER2026 FOR AN EXTRA 10% OFF"
                className="w-full bg-[#FFFFFF] border border-[#E8E6E1] px-3 py-2 text-[12px] text-[#191919] focus:outline-none focus:border-[#191919]"
              />

              <div className="flex items-center gap-2">
                <span className="text-[9.5px] font-medium tracking-[0.16em] uppercase text-[#85817A] shrink-0">
                  Link URL:
                </span>
                <input
                  type="text"
                  list="announcement-link-presets"
                  value={msg.url}
                  onChange={(e) => updateMessage(msg.id, { url: e.target.value })}
                  placeholder="/shop?sale=true"
                  className="flex-1 bg-[#FFFFFF] border border-[#E8E6E1] px-2.5 py-1.5 text-[11px] font-mono text-[#191919] focus:outline-none focus:border-[#191919]"
                />
              </div>
            </div>
          ))}
        </div>

        {/* Auto Free-Shipping Threshold Slide */}
        <label className="flex items-center justify-between gap-3 p-3 bg-[#FFFFFF] border border-[#E8E6E1] text-[12px] cursor-pointer">
          <div>
            <p className="font-medium text-[#191919]">Include Automatic Free-Shipping Slide</p>
            <p className="text-[11px] text-[#85817A]">
              Displays &ldquo;COMPLIMENTARY EXPRESS DELIVERY ON ORDERS ABOVE{' '}
              {formatINR(state.settings.freeShippingThreshold)}&rdquo;
            </p>
          </div>
          <input
            type="checkbox"
            checked={config.includeFreeShippingSlide}
            onChange={(e) => update({ includeFreeShippingSlide: e.target.checked })}
            className="accent-[#191919] w-4 h-4 shrink-0"
          />
        </label>
      </div>

      {/* Rotation & Display Controls */}
      <div className="pt-4 border-t border-[#E8E6E1] space-y-3">
        <p className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#191919]">
          Rotation &amp; Display Elements
        </p>

        <div className={`grid gap-2.5 ${compact ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'}`}>
          <label className="flex items-center justify-between p-2.5 bg-[#F5F4F0] border border-[#E8E6E1] text-[12px] cursor-pointer">
            <span>Auto-Rotate Slides</span>
            <input
              type="checkbox"
              checked={config.autoRotate}
              onChange={(e) => update({ autoRotate: e.target.checked })}
              className="accent-[#191919] w-4 h-4"
            />
          </label>

          <div className="flex items-center justify-between gap-3 p-2.5 bg-[#F5F4F0] border border-[#E8E6E1] text-[12px]">
            <span>Interval ({config.rotationIntervalSec.toFixed(1)}s)</span>
            <input
              type="range"
              min={2}
              max={12}
              step={0.5}
              disabled={!config.autoRotate}
              value={config.rotationIntervalSec}
              onChange={(e) => update({ rotationIntervalSec: Number(e.target.value) })}
              className="w-28 accent-[#191919] cursor-pointer disabled:opacity-40"
            />
          </div>

          <label className="flex items-center justify-between p-2.5 bg-[#F5F4F0] border border-[#E8E6E1] text-[12px] cursor-pointer">
            <span>Show Left / Right Arrows</span>
            <input
              type="checkbox"
              checked={config.showArrows}
              onChange={(e) => update({ showArrows: e.target.checked })}
              className="accent-[#191919] w-4 h-4"
            />
          </label>

          <label className="flex items-center justify-between p-2.5 bg-[#F5F4F0] border border-[#E8E6E1] text-[12px] cursor-pointer">
            <span>Show Slide Counter (01 — 04)</span>
            <input
              type="checkbox"
              checked={config.showSlideCounter}
              onChange={(e) => update({ showSlideCounter: e.target.checked })}
              className="accent-[#191919] w-4 h-4"
            />
          </label>

          <label className="flex items-center justify-between p-2.5 bg-[#F5F4F0] border border-[#E8E6E1] text-[12px] cursor-pointer sm:col-span-2">
            <span>Show Right Utility Links (Download App · Track Order · Help)</span>
            <input
              type="checkbox"
              checked={config.showUtilityLinks}
              onChange={(e) => update({ showUtilityLinks: e.target.checked })}
              className="accent-[#191919] w-4 h-4"
            />
          </label>
        </div>
      </div>

      {/* Color & Theme Styling */}
      <div className="pt-4 border-t border-[#E8E6E1] space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#191919]">
              Banner Colors
            </p>
            <p className="text-[11px] text-[#85817A]">
              Follow active storefront theme or override with custom brand colors.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 text-[11px] font-medium cursor-pointer shrink-0">
            <input
              type="checkbox"
              checked={config.useThemeColors}
              onChange={(e) => update({ useThemeColors: e.target.checked })}
              className="accent-[#191919] w-4 h-4"
            />
            <span>Follow Theme</span>
          </label>
        </div>

        {!config.useThemeColors && (
          <div className="space-y-3 p-3.5 bg-[#F5F4F0] border border-[#E8E6E1]">
            <div className="flex flex-wrap items-center gap-2">
              {BAR_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() =>
                    update({
                      backgroundColor: preset.bg,
                      textColor: preset.text,
                      accentColor: preset.accent,
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#FFFFFF] border border-[#E8E6E1] hover:border-[#191919] text-[10px] tracking-[0.12em] uppercase cursor-pointer"
                >
                  <span
                    className="w-3 h-3 border border-black/20"
                    style={{ backgroundColor: preset.bg }}
                  />
                  <span>{preset.label}</span>
                </button>
              ))}
            </div>

            <div className={`grid gap-3 ${compact ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-3'}`}>
              {(
                [
                  { key: 'backgroundColor', label: 'Background' },
                  { key: 'textColor', label: 'Text Color' },
                  { key: 'accentColor', label: 'Accent / Arrows' },
                ] as const
              ).map((field) => (
                <div key={field.key} className="space-y-1">
                  <label className="block text-[9.5px] font-semibold tracking-[0.16em] uppercase text-[#85817A]">
                    {field.label}
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="color"
                      value={
                        /^#[0-9A-Fa-f]{6}$/.test(config[field.key]) ? config[field.key] : '#111111'
                      }
                      onChange={(e) => update({ [field.key]: e.target.value })}
                      className="w-8 h-8 p-0.5 bg-[#FFFFFF] border border-[#E8E6E1] cursor-pointer shrink-0"
                    />
                    <input
                      type="text"
                      value={config[field.key]}
                      onChange={(e) => update({ [field.key]: e.target.value })}
                      className="flex-1 min-w-0 bg-[#FFFFFF] border border-[#E8E6E1] px-2.5 py-1.5 text-[11px] font-mono uppercase"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Footer Actions (Optional Direct Publish CTA for Banners & Campaigns Page) */}
      <div className="pt-3 border-t border-[#E8E6E1] flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => onChange(structuredClone(DEFAULT_ANNOUNCEMENT_BAR_CONFIG))}
          className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#E8E6E1] bg-[#FFFFFF] text-[10px] tracking-[0.16em] uppercase text-[#85817A] hover:text-[#191919] cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Reset Defaults</span>
        </button>

        {onPublishLive && (
          <button
            type="button"
            onClick={onPublishLive}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#191919] text-[#F5F4F0] text-[10px] font-semibold tracking-[0.2em] uppercase hover:bg-[#333333] cursor-pointer"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Save &amp; Publish Banner Live</span>
          </button>
        )}
      </div>
    </div>
  );
};
