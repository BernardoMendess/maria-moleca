export type CategoryId =
  | 'todos'
  | 'colecao-festa'
  | 'conjuntos'
  | 'vestidos'
  | 'blusas'
  | 'calcas-shorts'
  | 'essencia';

export type ProductCategoryId = Exclude<CategoryId, 'todos'>;

export type Size = 'P' | 'M' | 'G' | 'GG';

export type StockBySize = Record<Size, number>;

export type PaymentMethod = 'Cartão de crédito' | 'Cartão de débito' | 'Pix';

export interface CategoryOption {
  id: CategoryId;
  label: string;
}

export interface ProductColor {
  name: string;
  hex: string;
  isLight?: boolean;
  stock: StockBySize;
  availableSizes: readonly Size[];
  image?: string;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  primaryCategory: ProductCategoryId;
  categories: readonly ProductCategoryId[];
  categoryLabel: string;
  tag?: string | null;
  description: string;
  details: string;
  image: string;
  images: readonly string[];
  colors: readonly ProductColor[];
  sortOrder: number;
}

export interface StoreSettings {
  whatsappNumber: string;
  heroTitle: string;
  heroSubtitle: string;
  heroImage: string;
}

export interface AdminUser {
  id: string;
  email: string;
}

export interface CartItem {
  key: string;
  productId: string;
  name: string;
  price: number;
  image: string;
  colorName: string;
  colorHex: string;
  size: Size;
  quantity: number;
}

export interface ProductRow {
  id: string;
  name: string;
  price: number | string;
  categories: string[];
  tag: string | null;
  description: string;
  details: string;
  image_url: string;
  images: string[];
  colors: unknown;
  stock_p: number;
  stock_m: number;
  stock_g: number;
  stock_gg: number;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
}

export interface StoreSettingsRow {
  id: number;
  whatsapp_number: string;
  hero_title: string;
  hero_subtitle: string;
  hero_image: string;
  updated_at?: string;
}
