import type {
  AnnouncementBannerMessage,
  AnnouncementBarConfig,
  HomepageSection,
} from '../types/admin';

export const DEFAULT_ANNOUNCEMENT_MESSAGES: AnnouncementBannerMessage[] = [
  {
    id: 'ann-sale',
    text: 'WINTER SALE — UP TO 40% OFF SELECTED STYLES',
    url: '/shop?sale=true',
    enabled: true,
  },
  {
    id: 'ann-edit',
    text: 'WINTER 2026 — THE WINTER EDIT NOW LIVE',
    url: '/shop',
    enabled: true,
  },
  {
    id: 'ann-private',
    text: 'PRIVATE ACCESS — USE CODE WINTER2026 FOR AN EXTRA 10% OFF',
    url: '/shop',
    enabled: true,
  },
];

export const DEFAULT_ANNOUNCEMENT_BAR_CONFIG: AnnouncementBarConfig = {
  enabled: true,
  messages: DEFAULT_ANNOUNCEMENT_MESSAGES,
  includeFreeShippingSlide: true,
  autoRotate: true,
  rotationIntervalSec: 3.8,
  showArrows: true,
  showSlideCounter: true,
  showUtilityLinks: true,
  useThemeColors: true,
  backgroundColor: '#302923',
  textColor: '#EAE1D5',
  accentColor: '#B96B4D',
};

/**
 * Safely resolves an AnnouncementBarConfig from any saved HomepageSection,
 * automatically migrating legacy localStorage sections that predate `announcementConfig`.
 */
export function resolveAnnouncementBarConfig(
  section?: HomepageSection,
): AnnouncementBarConfig {
  if (!section) {
    return structuredClone(DEFAULT_ANNOUNCEMENT_BAR_CONFIG);
  }

  if (section.announcementConfig) {
    const cfg = section.announcementConfig;
    return {
      ...DEFAULT_ANNOUNCEMENT_BAR_CONFIG,
      ...cfg,
      enabled: section.enabled,
      messages:
        Array.isArray(cfg.messages) && cfg.messages.length > 0
          ? cfg.messages
          : structuredClone(DEFAULT_ANNOUNCEMENT_MESSAGES),
      rotationIntervalSec: Math.min(12, Math.max(2, Number(cfg.rotationIntervalSec) || 3.8)),
    };
  }

  // Legacy migration from heading/subtitle/description fields
  const migrated: AnnouncementBannerMessage[] = [];
  if (section.heading?.trim()) {
    migrated.push({
      id: 'ann-1',
      text: section.heading.trim(),
      url: section.ctaUrl || '/shop?sale=true',
      enabled: true,
    });
  }
  if (section.subtitle?.trim()) {
    migrated.push({
      id: 'ann-2',
      text: section.subtitle.trim(),
      url: '/shop',
      enabled: true,
    });
  }
  if (section.description?.trim()) {
    migrated.push({
      id: 'ann-3',
      text: section.description.trim(),
      url: '/shop',
      enabled: true,
    });
  }

  const hasCustomLegacyBg =
    Boolean(section.backgroundColor) &&
    section.backgroundColor.toLowerCase() !== '#111111' &&
    section.backgroundColor.toLowerCase() !== '#302923';

  return {
    ...DEFAULT_ANNOUNCEMENT_BAR_CONFIG,
    enabled: section.enabled,
    messages:
      migrated.length > 0 ? migrated : structuredClone(DEFAULT_ANNOUNCEMENT_MESSAGES),
    useThemeColors: !hasCustomLegacyBg,
    backgroundColor: section.backgroundColor || '#302923',
  };
}

/**
 * Syncs structured AnnouncementBarConfig back onto the HomepageSection record
 * while keeping legacy heading/subtitle/description/backgroundColor fields in sync.
 */
export function applyAnnouncementConfigToSection(
  section: HomepageSection,
  config: AnnouncementBarConfig,
): HomepageSection {
  const activeMessages = config.messages.filter((m) => m.enabled && m.text.trim());
  const first = activeMessages[0] ?? config.messages[0];
  const second = activeMessages[1] ?? config.messages[1];
  const third = activeMessages[2] ?? config.messages[2];

  return {
    ...section,
    enabled: config.enabled,
    heading: first?.text ?? section.heading,
    ctaUrl: first?.url || section.ctaUrl || '/shop',
    subtitle: second?.text ?? '',
    description: third?.text ?? '',
    backgroundColor: config.useThemeColors ? '#302923' : config.backgroundColor,
    announcementConfig: {
      ...config,
      rotationIntervalSec: Math.min(12, Math.max(2, Number(config.rotationIntervalSec) || 3.8)),
    },
  };
}
