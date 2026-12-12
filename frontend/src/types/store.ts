export type DepartmentSlug = 'men' | 'women' | 'kids' | 'accessories';

export type CollectionSlug =
  | 'outerwear-edit'
  | 'knitwear-essentials'
  | 'everyday-layers'
  | 'winter-accessories';

export interface ProductColor {
  name: string;
  hex: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  department: DepartmentSlug | (string & {});
  collection: CollectionSlug;
  price: number;
  originalPrice?: number;
  image: string;
  gallery: string[];
  colors: ProductColor[];
  sizes: string[];
  badge?: string;
  featured?: boolean;
  rating: number;
  reviewCount: number;
  description: string;
  details: string[];
  composition: string;
  care: string;
  fitNote: string;
}

export interface CartItem {
  key: string;
  product: Product;
  size: string;
  color: ProductColor;
  quantity: number;
}

export interface CategoryTile {
  slug: DepartmentSlug;
  title: string;
  description: string;
  image: string;
  hoverImage: string;
  featuredProductId: string;
  cta: string;
}

export interface CollectionTile {
  slug: CollectionSlug;
  number: string;
  title: string;
  subtitle: string;
  image: string;
  hoverImage: string;
  featuredProductId: string;
  cta: string;
}

export interface MegaMenuColumn {
  heading: string;
  links: { label: string; to: string }[];
}

export interface MegaMenuData {
  slug: DepartmentSlug;
  label: string;
  tagline: string;
  columns: MegaMenuColumn[];
  featured: {
    title: string;
    subtitle: string;
    image: string;
    to: string;
  };
}

export interface LookbookEntry {
  id: string;
  number: string;
  title: string;
  caption: string;
  image: string;
  productIds: string[];
}
