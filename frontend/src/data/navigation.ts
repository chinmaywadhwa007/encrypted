import type { DepartmentSlug, MegaMenuData } from '../types/store';

export const MEGA_MENUS: Record<DepartmentSlug, MegaMenuData> = {
  men: {
    slug: 'men',
    label: 'MEN',
    tagline: 'WINTER 2026 — ARCHITECTURAL MONOCHROME TAILORING.',
    columns: [
      {
        heading: 'COATS & OUTERWEAR',
        links: [
          { label: 'Oversized Wool Coats', to: '/shop/men?collection=outerwear-edit' },
          { label: 'Minimal Winter Jackets', to: '/shop/men?collection=outerwear-edit' },
          { label: 'Essential Down Puffers', to: '/shop/men?collection=outerwear-edit' },
          { label: 'Heavyweight Overshirts', to: '/shop/men?collection=everyday-layers' },
          { label: 'Shop All Men', to: '/shop/men' },
        ],
      },
      {
        heading: 'COLLECTIONS',
        links: [
          { label: 'The Outerwear Edit', to: '/collection/outerwear-edit' },
          { label: 'Knitwear Essentials', to: '/collection/knitwear-essentials' },
          { label: 'Everyday Layers', to: '/collection/everyday-layers' },
          { label: 'New Arrivals', to: '/shop/men' },
          { label: 'Best Sellers', to: '/shop' },
        ],
      },
      {
        heading: 'EDITORIAL',
        links: [
          { label: 'Winter 2026 Lookbook', to: '/lookbook' },
          { label: 'Charcoal & Obsidian Palette', to: '/shop/men' },
          { label: 'Seasonal Offers', to: '/shop?sale=true' },
          { label: 'The Art of Layering', to: '/lookbook' },
          { label: 'Discover All', to: '/shop' },
        ],
      },
    ],
    featured: {
      title: 'THE WINTER EDIT',
      subtitle: 'Double-faced wool coats & matte technical warmth.',
      image: '/images/cat-men.jpg',
      to: '/shop/men?collection=outerwear-edit',
    },
  },
  women: {
    slug: 'women',
    label: 'WOMEN',
    tagline: 'WINTER 2026 — EFFORTLESS MONOCHROME ELEGANCE.',
    columns: [
      {
        heading: 'COATS & KNITWEAR',
        links: [
          { label: 'Cashmere Wrap Coats', to: '/shop/women?collection=outerwear-edit' },
          { label: 'Fine Merino Turtlenecks', to: '/shop/women?collection=knitwear-essentials' },
          { label: 'Textured Bouclé Cardigans', to: '/shop/women?collection=knitwear-essentials' },
          { label: 'Wool Jackets', to: '/shop/women?collection=outerwear-edit' },
          { label: 'Shop All Women', to: '/shop/women' },
        ],
      },
      {
        heading: 'COLLECTIONS',
        links: [
          { label: 'The Outerwear Edit', to: '/collection/outerwear-edit' },
          { label: 'Knitwear Essentials', to: '/collection/knitwear-essentials' },
          { label: 'Winter Accessories', to: '/collection/winter-accessories' },
          { label: 'New Arrivals', to: '/shop/women' },
          { label: 'Best Sellers', to: '/shop' },
        ],
      },
      {
        heading: 'EDITORIAL',
        links: [
          { label: 'Winter 2026 Lookbook', to: '/lookbook' },
          { label: 'Ivory & Taupe Palette', to: '/shop/women' },
          { label: 'Seasonal Offers', to: '/shop?sale=true' },
          { label: 'Style Inspiration', to: '/lookbook' },
          { label: 'Discover All', to: '/shop' },
        ],
      },
    ],
    featured: {
      title: 'THE WINTER EDIT',
      subtitle: 'Draped cashmere coats & tactile winter knits.',
      image: '/images/cat-women.jpg',
      to: '/shop/women',
    },
  },
  kids: {
    slug: 'kids',
    label: 'KIDS',
    tagline: 'WINTER 2026 — CONSIDERED COMFORT FOR EVERY DAY.',
    columns: [
      {
        heading: 'COATS & KNITWEAR',
        links: [
          { label: 'Tailored Wool Coats', to: '/shop/kids' },
          { label: 'Cable-Knit Wool Sweaters', to: '/shop/kids' },
          { label: 'Soft Merino Layers', to: '/shop/kids' },
          { label: 'Everyday Hoodies', to: '/shop/kids' },
          { label: 'Shop All Kids', to: '/shop/kids' },
        ],
      },
      {
        heading: 'COLLECTIONS',
        links: [
          { label: 'The Outerwear Edit', to: '/collection/outerwear-edit' },
          { label: 'Knitwear Essentials', to: '/collection/knitwear-essentials' },
          { label: 'Winter Accessories', to: '/collection/winter-accessories' },
          { label: 'Ages 4 – 7 Years', to: '/shop/kids' },
          { label: 'Ages 8 – 11 Years', to: '/shop/kids' },
        ],
      },
      {
        heading: 'EDITORIAL',
        links: [
          { label: 'Winter 2026 Lookbook', to: '/lookbook' },
          { label: 'Warm Taupe Palette', to: '/shop/kids' },
          { label: 'Seasonal Offers', to: '/shop?sale=true' },
          { label: 'Junior Style Notes', to: '/lookbook' },
          { label: 'Discover All', to: '/shop' },
        ],
      },
    ],
    featured: {
      title: 'THE WINTER EDIT',
      subtitle: 'Soft brushed wool designed for freedom of movement.',
      image: '/images/cat-kids.jpg',
      to: '/shop/kids',
    },
  },
  accessories: {
    slug: 'accessories',
    label: 'ACCESSORIES',
    tagline: 'WINTER 2026 — FINISHING TOUCHES IN CASHMERE & MERINO.',
    columns: [
      {
        heading: 'COLD WEATHER',
        links: [
          { label: 'Brushed Cashmere Scarves', to: '/shop/accessories' },
          { label: 'Ribbed Merino Beanies', to: '/shop/accessories' },
          { label: 'Minimalist Leather Gloves', to: '/shop/accessories' },
          { label: 'Woven Winter Wraps', to: '/shop/accessories' },
          { label: 'Shop All Accessories', to: '/shop/accessories' },
        ],
      },
      {
        heading: 'COLLECTIONS',
        links: [
          { label: 'Winter Accessories', to: '/collection/winter-accessories' },
          { label: '100% Grade-A Cashmere', to: '/shop/accessories' },
          { label: 'Extra-Fine Merino Wool', to: '/shop/accessories' },
          { label: 'New Arrivals', to: '/shop/accessories' },
          { label: 'Best Sellers', to: '/shop' },
        ],
      },
      {
        heading: 'EDITORIAL',
        links: [
          { label: 'The Winter Gift Edit', to: '/collection/winter-accessories' },
          { label: 'Archive Linen Packaging', to: '/shop/accessories' },
          { label: 'Seasonal Offers', to: '/shop?sale=true' },
          { label: 'Garment Care Guide', to: '/help' },
          { label: 'Discover All', to: '/shop' },
        ],
      },
    ],
    featured: {
      title: 'THE WINTER EDIT',
      subtitle: 'Tactile warmth woven from brushed cashmere & merino.',
      image: '/images/col-accessories.jpg',
      to: '/shop/accessories',
    },
  },
};

export const NAV_DEPARTMENTS: { slug: DepartmentSlug; label: string }[] = [
  { slug: 'men', label: 'MEN' },
  { slug: 'women', label: 'WOMEN' },
  { slug: 'kids', label: 'KIDS' },
  { slug: 'accessories', label: 'ACCESSORIES' },
];
