import type { CategoryTile, CollectionTile, LookbookEntry } from '../types/store';

export const CATEGORY_SHOWCASE: CategoryTile[] = [
  {
    slug: 'men',
    title: 'MEN',
    description: 'Elevated winter essentials.',
    image: '/images/cat-men.jpg',
    hoverImage: '/images/campaign-banner.jpg',
    featuredProductId: 'enc-01',
    cta: 'SHOP NOW',
  },
  {
    slug: 'women',
    title: 'WOMEN',
    description: 'Effortless elegance, all season.',
    image: '/images/cat-women.jpg',
    hoverImage: '/images/lookbook-duo.jpg',
    featuredProductId: 'enc-09',
    cta: 'SHOP NOW',
  },
  {
    slug: 'kids',
    title: 'KIDS',
    description: 'Comfort meets everyday style.',
    image: '/images/cat-kids.jpg',
    hoverImage: '/images/cat-kids-hover.jpg',
    featuredProductId: 'enc-10',
    cta: 'SHOP NOW',
  },
];

export const SHOP_BY_COLLECTION: CollectionTile[] = [
  {
    slug: 'outerwear-edit',
    number: '01',
    title: 'THE OUTERWEAR EDIT',
    subtitle: 'Wool coats, jackets, puffers.',
    image: '/images/col-outerwear.jpg',
    hoverImage: '/images/prod-wool-coat.jpg',
    featuredProductId: 'enc-01',
    cta: 'SHOP OUTERWEAR',
  },
  {
    slug: 'knitwear-essentials',
    number: '02',
    title: 'KNITWEAR ESSENTIALS',
    subtitle: 'Sweaters, cardigans, turtlenecks.',
    image: '/images/col-knitwear.jpg',
    hoverImage: '/images/prod-cardigan.jpg',
    featuredProductId: 'enc-02',
    cta: 'SHOP KNITWEAR',
  },
  {
    slug: 'everyday-layers',
    number: '03',
    title: 'EVERYDAY LAYERS',
    subtitle: 'Hoodies, sweatshirts, overshirts.',
    image: '/images/col-layers.jpg',
    hoverImage: '/images/prod-relaxed-hoodie.jpg',
    featuredProductId: 'enc-04',
    cta: 'SHOP LAYERS',
  },
  {
    slug: 'winter-accessories',
    number: '04',
    title: 'WINTER ACCESSORIES',
    subtitle: 'Scarves, beanies, gloves.',
    image: '/images/col-accessories.jpg',
    hoverImage: '/images/prod-merino-beanie.jpg',
    featuredProductId: 'enc-11',
    cta: 'SHOP ACCESSORIES',
  },
];

export const LOOKBOOK_ENTRIES: LookbookEntry[] = [
  {
    id: 'look-01',
    number: 'LOOK 01',
    title: 'The Art of Layering',
    caption:
      'Architectural double-faced wool worn over fine-gauge merino and relaxed dark tailoring. Precision proportions designed for winter stillness.',
    image: '/images/hero-model.jpg',
    productIds: ['enc-01', 'enc-05', 'enc-08'],
  },
  {
    id: 'look-02',
    number: 'LOOK 02',
    title: 'Monochrome Tailoring',
    caption:
      'Deep matte-black outerwear paired with warm travertine minimalism. Heavyweight structure softened by fluid everyday drape.',
    image: '/images/campaign-banner.jpg',
    productIds: ['enc-07', 'enc-05', 'enc-11'],
  },
  {
    id: 'look-03',
    number: 'LOOK 03',
    title: 'Shared Winter Silhouettes',
    caption:
      'Tonal studies in obsidian wool and warm ivory cashmere. Timeless garments made to move effortlessly from dawn frost to evening air.',
    image: '/images/lookbook-duo.jpg',
    productIds: ['enc-09', 'enc-01', 'enc-06'],
  },
  {
    id: 'look-04',
    number: 'LOOK 04',
    title: 'Tactile Warmth',
    caption:
      'Chunky ribbed merino, brushed cashmere fringes, and matte insulated silhouettes crafted for enduring comfort.',
    image: '/images/col-knitwear.jpg',
    productIds: ['enc-02', 'enc-11', 'enc-12'],
  },
];
