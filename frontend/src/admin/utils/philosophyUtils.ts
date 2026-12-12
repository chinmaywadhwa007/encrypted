import type { DesignPhilosophyCard, HomepageSection } from '../types/admin';

export const DEFAULT_DESIGN_PHILOSOPHY_CARDS: DesignPhilosophyCard[] = [
  {
    id: 'phil-01-discover',
    number: '01',
    tag: 'DISCOVER',
    codeLabel: '01.1 · IDENTITY',
    title: 'DISCOVER YOUR IDENTITY.',
    description: 'Explore contemporary fashion that reflects your individuality.',
    image: '/images/lookbook-duo.jpg',
    layout: 'rust-editorial',
    backgroundColor: '#B96B4D',
    textColor: '#F5F0E8',
    ctaLabel: 'DISCOVER MORE',
    ctaUrl: '/lookbook',
    enabled: true,
    rotationDeg: -3.2,
  },
  {
    id: 'phil-02-direction',
    number: '02',
    tag: 'DIRECTION',
    codeLabel: '02.4 · PROCESS',
    title: 'DEFINE YOUR DIRECTION.',
    description: 'Timeless silhouettes and carefully considered styling.',
    image: '/images/cat-men.jpg',
    layout: 'swiss-process',
    backgroundColor: '#473A32',
    textColor: '#F5F0E8',
    ctaLabel: 'DISCOVER MORE',
    ctaUrl: '/shop',
    enabled: true,
    rotationDeg: 2.6,
  },
  {
    id: 'phil-03-design',
    number: '03',
    tag: 'DESIGN',
    codeLabel: '03.2 · MOVEMENT',
    title: 'MADE TO MOVE WITH YOU.',
    description: 'Designed around comfort, movement and modern living.',
    image: '/images/col-outerwear.jpg',
    layout: 'ivory-gallery',
    backgroundColor: '#F5F0E8',
    textColor: '#302923',
    ctaLabel: 'DISCOVER MORE',
    ctaUrl: '/collection/outerwear-edit',
    enabled: true,
    rotationDeg: -2.0,
  },
  {
    id: 'phil-04-details',
    number: '04',
    tag: 'DETAILS',
    codeLabel: '04.1 · CRAFT',
    title: 'EVERY DETAIL MATTERS.',
    description: 'Textures, materials and details that make the difference.',
    image: '/images/prod-merino-beanie.jpg',
    layout: 'taupe-details',
    backgroundColor: '#B8A18B',
    textColor: '#302923',
    ctaLabel: 'EXPLORE BRAND STORY',
    ctaUrl: '/brand-story',
    enabled: true,
    rotationDeg: 2.8,
  },
];

export const DEFAULT_DESIGN_PHILOSOPHY_SECTION: HomepageSection = {
  id: 'sec-design-philosophy',
  type: 'design_philosophy',
  label: 'Design Philosophy',
  enabled: true,
  order: 5,
  heading: 'BEYOND THE ORDINARY.',
  subtitle: 'THE ENCRIPTED METHOD / EST. 2026',
  description:
    'More than clothing. A perspective on contemporary style, thoughtful design and individual expression.',
  image: '/images/lookbook-duo.jpg',
  mobileImage: '/images/lookbook-duo.jpg',
  ctaText: 'EXPLORE BRAND STORY',
  ctaUrl: '/brand-story',
  backgroundColor: '#EAE1D5',
  badgeText: 'FOUR PILLARS OF FORM',
  philosophyCards: structuredClone(DEFAULT_DESIGN_PHILOSOPHY_CARDS),
};

const LEGACY_CARD_COLOR_UPGRADE: Record<string, { bg: string; text: string }> = {
  '#9E442F': { bg: '#B96B4D', text: '#F5F0E8' },
  '#141414': { bg: '#473A32', text: '#F5F0E8' },
  '#F7F5F0': { bg: '#F5F0E8', text: '#302923' },
  '#C8B9A6': { bg: '#B8A18B', text: '#302923' },
};

export function resolvePhilosophyCards(section?: HomepageSection): DesignPhilosophyCard[] {
  if (section?.philosophyCards && section.philosophyCards.length > 0) {
    return section.philosophyCards.map((c) => {
      const upgraded = LEGACY_CARD_COLOR_UPGRADE[c.backgroundColor.toUpperCase()];
      return upgraded
        ? { ...c, backgroundColor: upgraded.bg, textColor: upgraded.text }
        : c;
    });
  }
  return structuredClone(DEFAULT_DESIGN_PHILOSOPHY_CARDS);
}

/**
 * Ensures saved localStorage homepage layouts automatically receive the
 * Design Philosophy section placed cleanly between Winter Campaign Banner
 * and Shop by Collection without overriding existing admin customizations.
 */
export function ensureDesignPhilosophyInSections(
  sections: HomepageSection[],
): HomepageSection[] {
  if (sections.some((s) => s.type === 'design_philosophy')) {
    return sections;
  }

  const copy = [...sections];
  const winterIdx = copy.findIndex((s) => s.type === 'winter_campaign_banner');
  const collectionIdx = copy.findIndex((s) => s.type === 'shop_by_collection');

  const insertAt =
    winterIdx >= 0
      ? winterIdx + 1
      : collectionIdx >= 0
        ? collectionIdx
        : copy.length;

  copy.splice(insertAt, 0, structuredClone(DEFAULT_DESIGN_PHILOSOPHY_SECTION));
  return copy.map((sec, idx) => ({ ...sec, order: idx + 1 }));
}
