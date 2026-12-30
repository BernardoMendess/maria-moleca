import { ALL_SIZES, CATEGORIES, STORE_INFO, WHATSAPP_NUMBER } from '../config/store';
import { HERO_IMAGE_URL } from '../data/products';
import type {
  Product,
  ProductCategoryId,
  ProductColor,
  ProductRow,
  Size,
  StockBySize,
  StoreSettings,
} from '../types/catalog';

export const MAX_PRODUCT_IMAGES = 5;

export const VALID_PRODUCT_CATEGORIES: readonly ProductCategoryId[] = CATEGORIES
  .filter((c): c is { id: ProductCategoryId; label: string } => c.id !== 'todos')
  .map((c) => c.id);

export const PRODUCT_TAG_OPTIONS = [
  { value: '', label: 'Sem selo' },
  { value: 'Novo', label: 'Novo' },
  { value: 'Destaque', label: 'Destaque' },
  { value: 'Festa', label: 'Festa' },
  { value: 'Essência', label: 'Essência' },
] as const;

export function getDefaultStoreSettings(): StoreSettings {
  return {
    whatsappNumber: WHATSAPP_NUMBER,
    heroTitle: STORE_INFO.taglinePrimary,
    heroSubtitle: STORE_INFO.taglineSecondary,
    heroImage: HERO_IMAGE_URL,
  };
}

export function slugify(text: string): string {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function parsePriceInput(raw: string): number {
  const cleaned = String(raw || '')
    .trim()
    .replace(/R\$/gi, '')
    .replace(/\s+/g, '');
  if (!cleaned) return Number.NaN;

  if (cleaned.includes(',')) {
    return Number(cleaned.replace(/\./g, '').replace(',', '.'));
  }
  return Number(cleaned);
}

export function isLightHexColor(hex: string): boolean {
  const clean = String(hex || '').replace('#', '').trim();
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.78;
}

export function getCategoryLabel(categoryId: ProductCategoryId): string {
  return CATEGORIES.find((cat) => cat.id === categoryId)?.label ?? 'Coleção';
}

export function normalizeImages(
  images?: readonly string[] | null,
  fallbackImage?: string | null
): string[] {
  const raw: string[] = [];
  if (Array.isArray(images)) {
    for (const item of images) {
      const clean = String(item || '').trim();
      if (clean && !raw.includes(clean)) {
        raw.push(clean);
      }
    }
  }
  const fb = String(fallbackImage || '').trim();
  if (raw.length === 0 && fb) {
    raw.push(fb);
  }
  return raw.slice(0, MAX_PRODUCT_IMAGES);
}

export function normalizeStockMap(
  stockObj?: Record<string, unknown> | null,
  fallbackMap?: Partial<StockBySize>
): StockBySize {
  const out: StockBySize = { P: 0, M: 0, G: 0, GG: 0 };

  for (const label of ALL_SIZES) {
    const rawVal = stockObj ? stockObj[label] : undefined;
    if (typeof rawVal === 'number' && !Number.isNaN(rawVal)) {
      out[label] = Math.max(0, Math.floor(rawVal));
    } else if (typeof rawVal === 'string' && rawVal.trim() !== '') {
      out[label] = Math.max(0, Number.parseInt(rawVal, 10) || 0);
    } else if (fallbackMap && typeof fallbackMap[label] === 'number') {
      out[label] = Math.max(0, Math.floor(fallbackMap[label]!));
    } else {
      out[label] = 0;
    }
  }

  return out;
}

function buildStockFromAvailableSizes(
  availableSizes?: readonly Size[]
): StockBySize {
  const set = new Set(availableSizes ?? ['P', 'M', 'G']);
  return {
    P: set.has('P') ? 3 : 0,
    M: set.has('M') ? 4 : 0,
    G: set.has('G') ? 3 : 0,
    GG: set.has('GG') ? 2 : 0,
  };
}

export function normalizeColor(
  rawColor: unknown,
  fallbackStock?: Partial<StockBySize>
): ProductColor {
  const c =
    rawColor && typeof rawColor === 'object'
      ? (rawColor as Record<string, unknown>)
      : {};

  const name = String(c.name || 'Preto').trim();
  const hex = String(c.hex || '#1A1A1A').trim();
  const isLight =
    typeof c.isLight === 'boolean' ? c.isLight : isLightHexColor(hex);

  const rawStock =
    c.stock && typeof c.stock === 'object'
      ? (c.stock as Record<string, unknown>)
      : null;

  const fallbackFromAvailable = Array.isArray(c.availableSizes)
    ? buildStockFromAvailableSizes(c.availableSizes as Size[])
    : fallbackStock;

  const stock = normalizeStockMap(rawStock, fallbackFromAvailable);
  const availableSizes = ALL_SIZES.filter((size) => stock[size] > 0);
  const image =
    typeof c.image === 'string' && c.image.trim() ? c.image.trim() : undefined;

  return {
    name,
    hex,
    isLight,
    stock,
    availableSizes,
    ...(image ? { image } : {}),
  };
}

export function getColorTotalStock(color: ProductColor): number {
  return ALL_SIZES.reduce((sum, size) => sum + (Number(color.stock[size]) || 0), 0);
}

export function getProductTotalStock(product: Product): number {
  return product.colors.reduce((sum, color) => sum + getColorTotalStock(color), 0);
}

export function getVariantStock(
  products: readonly Product[],
  productId: string,
  colorName: string,
  size: Size
): number | null {
  const product = products.find((p) => p.id === productId);
  if (!product) return null;
  const color = product.colors.find((c) => c.name === colorName);
  if (!color) return 0;
  return Number(color.stock[size]) || 0;
}

export function normalizeCategories(raw: unknown): ProductCategoryId[] {
  const validSet = new Set<string>(VALID_PRODUCT_CATEGORIES);
  const list: ProductCategoryId[] = [];
  if (Array.isArray(raw)) {
    for (const entry of raw) {
      const val = String(entry || '').trim();
      if (validSet.has(val) && !list.includes(val as ProductCategoryId)) {
        list.push(val as ProductCategoryId);
      }
    }
  }
  return list.length > 0 ? list : ['essencia'];
}

export function normalizeProduct(
  raw: {
    id?: string;
    name?: string;
    price?: number | string;
    categories?: readonly string[];
    primaryCategory?: ProductCategoryId;
    categoryLabel?: string;
    tag?: string | null;
    description?: string;
    details?: string;
    image?: string;
    images?: readonly string[];
    colors?: readonly unknown[];
    fallbackStock?: Partial<StockBySize>;
    sortOrder?: number;
  },
  fallbackOrder = 0
): Product {
  const categories = normalizeCategories(raw.categories);
  const primaryCategory =
    raw.primaryCategory && categories.includes(raw.primaryCategory)
      ? raw.primaryCategory
      : categories[0];

  const rawColors =
    Array.isArray(raw.colors) && raw.colors.length > 0
      ? raw.colors
      : [
          {
            name: 'Preto',
            hex: '#1A1A1A',
            stock: raw.fallbackStock ?? { P: 3, M: 4, G: 3, GG: 2 },
          },
        ];

  const colors = rawColors.map((color) =>
    normalizeColor(color, raw.fallbackStock)
  );
  const images = normalizeImages(raw.images, raw.image);
  const tagClean =
    typeof raw.tag === 'string' && raw.tag.trim() ? raw.tag.trim() : null;

  return {
    id: String(raw.id || `peca-${Date.now()}`),
    name: String(raw.name || 'Peça sem nome').trim(),
    price: Number(raw.price) || 0,
    primaryCategory,
    categories,
    categoryLabel: raw.categoryLabel || getCategoryLabel(primaryCategory),
    tag: tagClean,
    description: String(raw.description || '').trim(),
    details: String(raw.details || '').trim(),
    image: images[0] || '',
    images,
    colors,
    sortOrder: typeof raw.sortOrder === 'number' ? raw.sortOrder : fallbackOrder,
  };
}

export function rowToProduct(row: ProductRow): Product {
  const fallbackStock: StockBySize = {
    P: Number(row.stock_p) || 0,
    M: Number(row.stock_m) || 0,
    G: Number(row.stock_g) || 0,
    GG: Number(row.stock_gg) || 0,
  };

  return normalizeProduct(
    {
      id: row.id,
      name: row.name,
      price: Number(row.price),
      categories: Array.isArray(row.categories) ? row.categories : [],
      tag: row.tag,
      description: row.description || '',
      details: row.details || '',
      image: row.image_url || '',
      images: Array.isArray(row.images) ? row.images : [],
      colors: Array.isArray(row.colors) ? row.colors : [],
      fallbackStock,
      sortOrder: Number(row.sort_order) || 0,
    },
    Number(row.sort_order) || 0
  );
}

export function serializeColorsForDb(colors: readonly ProductColor[]) {
  return colors.map((color) => ({
    name: color.name,
    hex: color.hex,
    isLight: Boolean(color.isLight),
    ...(color.image ? { image: color.image } : {}),
    stock: {
      P: Math.max(0, Math.floor(Number(color.stock.P) || 0)),
      M: Math.max(0, Math.floor(Number(color.stock.M) || 0)),
      G: Math.max(0, Math.floor(Number(color.stock.G) || 0)),
      GG: Math.max(0, Math.floor(Number(color.stock.GG) || 0)),
    },
  }));
}

export function productToRow(
  product: Product
): Omit<ProductRow, 'created_at' | 'updated_at'> {
  const normalized = normalizeProduct(product, product.sortOrder);

  const sumSize = (size: Size) =>
    normalized.colors.reduce((sum, c) => sum + (Number(c.stock[size]) || 0), 0);

  return {
    id: normalized.id,
    name: normalized.name,
    price: normalized.price,
    categories: [...normalized.categories],
    tag: normalized.tag ?? null,
    description: normalized.description,
    details: normalized.details,
    image_url: normalized.images[0] || '',
    images: [...normalized.images],
    colors: serializeColorsForDb(normalized.colors),
    stock_p: sumSize('P'),
    stock_m: sumSize('M'),
    stock_g: sumSize('G'),
    stock_gg: sumSize('GG'),
    sort_order: normalized.sortOrder,
  };
}
