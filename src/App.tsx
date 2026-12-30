import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AdminAuthModal } from './components/AdminAuthModal';
import { AdminPanel, type AdminTab } from './components/AdminPanel';
import { CartDrawer } from './components/CartDrawer';
import { CategoryFilter } from './components/CategoryFilter';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { ProductCard } from './components/ProductCard';
import { ProductModal } from './components/ProductModal';
import { Toast } from './components/Toast';
import { ALL_SIZES, CATEGORIES } from './config/store';
import { PRODUCTS as FALLBACK_PRODUCTS } from './data/products';
import { supabase } from './lib/supabase';
import type {
  AdminUser,
  CartItem,
  CategoryId,
  Product,
  ProductColor,
  ProductRow,
  Size,
  StoreSettings,
  StoreSettingsRow,
} from './types/catalog';
import {
  getDefaultStoreSettings,
  getVariantStock,
  productToRow,
  rowToProduct,
  serializeColorsForDb,
} from './utils/catalog';

const CART_STORAGE_KEY = 'maria-moleca:sacola:v1';

interface ToastState {
  message: string;
  showCartAction: boolean;
}

function loadInitialCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed;
  } catch {
    return [];
  }
}

export function App() {
  const [products, setProducts] = useState<Product[]>(() =>
    supabase ? [] : [...FALLBACK_PRODUCTS]
  );
  const [isLoadingCatalog, setIsLoadingCatalog] = useState<boolean>(
    Boolean(supabase)
  );
  const [settings, setSettings] = useState<StoreSettings>(
    getDefaultStoreSettings
  );
  const [isOnlineSynced, setIsOnlineSynced] = useState(false);

  const [activeCategory, setActiveCategory] = useState<CategoryId>('todos');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedColorIndex, setSelectedColorIndex] = useState<number | null>(
    null
  );
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState<CartItem[]>(loadInitialCart);
  const [toast, setToast] = useState<ToastState | null>(null);

  // Admin state
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
  const [isAdminAuthOpen, setIsAdminAuthOpen] = useState(false);
  const [isAdminPanelOpen, setIsAdminPanelOpen] = useState(false);
  const [adminInitialTab, setAdminInitialTab] = useState<AdminTab>('catalog');

  const catalogRef = useRef<HTMLElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const lastSyncAtRef = useRef<number>(0);
  const isOnlineSyncedRef = useRef<boolean>(false);
  const busyStockKeysRef = useRef<Set<string>>(new Set());
  const productsRef = useRef<Product[]>(products);
  const cartItemsRef = useRef<CartItem[]>(cartItems);
  const pendingAdminTabRef = useRef<AdminTab>('catalog');

  useEffect(() => {
    productsRef.current = products;
  }, [products]);

  useEffect(() => {
    cartItemsRef.current = cartItems;
  }, [cartItems]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage quota or private mode restrictions
    }
  }, [cartItems]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = useCallback((message: string, showCartAction = true) => {
    setToast({ message, showCartAction });
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 3600);
  }, []);

  const syncCartWithCatalog = useCallback((liveProducts: readonly Product[]) => {
    setCartItems((prev) => {
      let changed = false;
      const next = prev.map((item) => {
        const prod = liveProducts.find((p) => p.id === item.productId);
        if (!prod) return item;
        const cover = prod.images[0] || prod.image;
        if (
          item.name !== prod.name ||
          item.price !== prod.price ||
          item.image !== cover
        ) {
          changed = true;
          return {
            ...item,
            name: prod.name,
            price: prod.price,
            image: cover,
          };
        }
        return item;
      });
      return changed ? next : prev;
    });
  }, []);

  const fetchLiveCatalog = useCallback(async () => {
    if (!supabase) return false;

    try {
      const [productsRes, settingsRes] = await Promise.all([
        supabase
          .from('products')
          .select('*')
          .order('sort_order', { ascending: true })
          .order('created_at', { ascending: false }),
        supabase
          .from('store_settings')
          .select('*')
          .eq('id', 1)
          .maybeSingle(),
      ]);

      if (productsRes.error) {
        console.warn(
          'Supabase products fetch fallback:',
          productsRes.error.message
        );
        if (!isOnlineSyncedRef.current) {
          setProducts([...FALLBACK_PRODUCTS]);
        }
        setIsLoadingCatalog(false);
        return false;
      }

      const liveProducts = Array.isArray(productsRes.data)
        ? (productsRes.data as ProductRow[]).map(rowToProduct)
        : [];
      setProducts(liveProducts);
      syncCartWithCatalog(liveProducts);

      if (!settingsRes.error && settingsRes.data) {
        const row = settingsRes.data as StoreSettingsRow;
        setSettings((prev) => ({
          whatsappNumber: row.whatsapp_number || prev.whatsappNumber,
          heroTitle: row.hero_title || prev.heroTitle,
          heroSubtitle: row.hero_subtitle || prev.heroSubtitle,
          heroImage: row.hero_image || prev.heroImage,
        }));
      }

      isOnlineSyncedRef.current = true;
      lastSyncAtRef.current = Date.now();
      setIsOnlineSynced(true);
      setIsLoadingCatalog(false);
      return true;
    } catch {
      if (!isOnlineSyncedRef.current) {
        setProducts([...FALLBACK_PRODUCTS]);
      }
      setIsLoadingCatalog(false);
      return false;
    }
  }, [syncCartWithCatalog]);

  const verifyAdminSession = useCallback(async (): Promise<AdminUser | null> => {
    if (!supabase) return null;

    try {
      const { data: sessionData, error: sessionError } =
        await supabase.auth.getSession();

      if (sessionError || !sessionData?.session?.user) {
        setAdminUser(null);
        return null;
      }

      const user = sessionData.session.user;
      const { data: adminRow, error: adminError } = await supabase
        .from('store_admins')
        .select('user_id, email')
        .eq('user_id', user.id)
        .maybeSingle();

      if (adminError || !adminRow) {
        setAdminUser(null);
        return null;
      }

      const verified: AdminUser = {
        id: user.id,
        email: adminRow.email || user.email || '',
      };
      setAdminUser(verified);
      return verified;
    } catch {
      setAdminUser(null);
      return null;
    }
  }, []);

  const requestAdminAccess = useCallback(
    async (tab: AdminTab = 'catalog') => {
      pendingAdminTabRef.current = tab;

      if (supabase) {
        const verified = await verifyAdminSession();
        if (verified) {
          setAdminInitialTab(tab);
          setIsAdminPanelOpen(true);
          return;
        }
      }

      setIsAdminAuthOpen(true);
    },
    [verifyAdminSession]
  );

  // Initial catalog & admin session check + visibility refresh + #admin hash shortcut
  useEffect(() => {
    void fetchLiveCatalog();
    void verifyAdminSession();

    const handleVisibilityChange = () => {
      if (
        document.visibilityState === 'visible' &&
        Date.now() - lastSyncAtRef.current > 20000
      ) {
        void fetchLiveCatalog();
      }
    };

    const handleHashChange = () => {
      if (window.location.hash === '#admin') {
        void requestAdminAccess('catalog');
      }
    };

    if (window.location.hash === '#admin') {
      void requestAdminAccess('catalog');
    }

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('hashchange', handleHashChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, [fetchLiveCatalog, verifyAdminSession, requestAdminAccess]);

  const handleCloseAdminPanel = useCallback(() => {
    setIsAdminPanelOpen(false);
    if (window.location.hash === '#admin') {
      window.history.replaceState(
        null,
        '',
        window.location.pathname + window.location.search
      );
    }
  }, []);

  const handleAdminAuthenticated = useCallback(
    async (user: AdminUser) => {
      setAdminUser(user);
      setIsAdminAuthOpen(false);
      await fetchLiveCatalog();
      setAdminInitialTab(pendingAdminTabRef.current);
      setIsAdminPanelOpen(true);
    },
    [fetchLiveCatalog]
  );

  const handleAdminSignOut = useCallback(async () => {
    if (supabase) {
      try {
        await supabase.auth.signOut();
      } catch {
        // Ignore network errors on sign out
      }
    }
    setAdminUser(null);
    handleCloseAdminPanel();
    showToast('Sessão administrativa encerrada', false);
  }, [handleCloseAdminPanel, showToast]);

  /* ------------------------------------------------------------------------
     Ações administrativas (Supabase)
     ------------------------------------------------------------------------ */

  const handleAdjustVariantStock = useCallback(
    async (
      productId: string,
      colorIndex: number,
      size: Size,
      delta: number
    ) => {
      if (!supabase || !adminUser) {
        showToast(
          'Faça autenticação administrativa para alterar estoques',
          false
        );
        return;
      }

      const busyKey = `${productId}:${colorIndex}:${size}`;
      if (busyStockKeysRef.current.has(busyKey)) return;

      const currentProduct = productsRef.current.find(
        (p) => p.id === productId
      );
      if (!currentProduct) return;

      const targetColor = currentProduct.colors[colorIndex];
      if (!targetColor) return;

      const prevQty = Number(targetColor.stock[size]) || 0;
      const nextQty = Math.max(0, prevQty + delta);
      if (nextQty === prevQty) return;

      const prevColorsSnapshot = currentProduct.colors.map((c) => ({
        ...c,
        stock: { ...c.stock },
        availableSizes: [...c.availableSizes],
      }));

      const nextColors = prevColorsSnapshot.map((c, idx) => {
        if (idx !== colorIndex) return c;
        const nextStock = { ...c.stock, [size]: nextQty };
        return {
          ...c,
          stock: nextStock,
          availableSizes: ALL_SIZES.filter((s) => nextStock[s] > 0),
        };
      });

      busyStockKeysRef.current.add(busyKey);

      // Optimistic UI update
      setProducts((prev) =>
        prev.map((p) =>
          p.id === productId ? { ...p, colors: nextColors } : p
        )
      );

      try {
        const { data, error } = await supabase
          .from('products')
          .update({ colors: serializeColorsForDb(nextColors) })
          .eq('id', productId)
          .select('*')
          .single();

        if (error || !data) {
          throw new Error(error ? error.message : 'Permissão negada');
        }

        const syncedProduct = rowToProduct(data as ProductRow);
        setProducts((prev) =>
          prev.map((p) => (p.id === productId ? syncedProduct : p))
        );
      } catch (err) {
        // Rollback on failure
        setProducts((prev) =>
          prev.map((p) =>
            p.id === productId ? { ...p, colors: prevColorsSnapshot } : p
          )
        );
        const msg =
          err instanceof Error ? err.message : 'Erro ao atualizar estoque';
        showToast(`Erro ao salvar estoque: ${msg}`, false);
      } finally {
        busyStockKeysRef.current.delete(busyKey);
      }
    },
    [adminUser, showToast]
  );

  const handleSaveProduct = useCallback(
    async (product: Product, isEditing: boolean) => {
      if (!supabase || !adminUser) {
        throw new Error('Sessão administrativa necessária para salvar.');
      }

      const dbRow = productToRow(product);
      const { data, error } = await supabase
        .from('products')
        .upsert(dbRow, { onConflict: 'id' })
        .select('*')
        .single();

      if (error || !data) {
        throw new Error(error ? error.message : 'Erro ao gravar no banco.');
      }

      const saved = rowToProduct(data as ProductRow);
      setProducts((prev) => {
        const exists = prev.some((p) => p.id === saved.id);
        const nextList = exists
          ? prev.map((p) => (p.id === saved.id ? saved : p))
          : [saved, ...prev];
        syncCartWithCatalog(nextList);
        return nextList;
      });

      showToast(
        isEditing
          ? 'Peça atualizada para todas as clientes'
          : 'Nova peça publicada no catálogo',
        false
      );
    },
    [adminUser, showToast, syncCartWithCatalog]
  );

  const handleDeleteProduct = useCallback(
    async (productId: string) => {
      if (!supabase || !adminUser) return;

      try {
        const { error } = await supabase
          .from('products')
          .delete()
          .eq('id', productId);

        if (error) {
          throw new Error(error.message);
        }

        setProducts((prev) => prev.filter((p) => p.id !== productId));
        showToast('Peça removida do catálogo', false);
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : 'Erro ao excluir peça';
        showToast(`Erro ao excluir peça: ${msg}`, false);
      }
    },
    [adminUser, showToast]
  );

  const handleSaveSettings = useCallback(
    async (nextSettings: StoreSettings) => {
      if (!supabase || !adminUser) {
        throw new Error('Sessão administrativa necessária.');
      }

      const payload = {
        id: 1,
        whatsapp_number: nextSettings.whatsappNumber,
        hero_title: nextSettings.heroTitle,
        hero_subtitle: nextSettings.heroSubtitle,
        hero_image: nextSettings.heroImage,
      };

      const { data, error } = await supabase
        .from('store_settings')
        .upsert(payload, { onConflict: 'id' })
        .select('*')
        .single();

      if (error || !data) {
        throw new Error(
          error ? error.message : 'Erro ao salvar configurações.'
        );
      }

      const row = data as StoreSettingsRow;
      setSettings({
        whatsappNumber: row.whatsapp_number,
        heroTitle: row.hero_title,
        heroSubtitle: row.hero_subtitle,
        heroImage: row.hero_image,
      });
    },
    [adminUser]
  );

  /* ------------------------------------------------------------------------
     Vitrine & Sacola
     ------------------------------------------------------------------------ */

  const filteredProducts = useMemo(() => {
    if (activeCategory === 'todos') return products;
    return products.filter((product) =>
      product.categories.includes(activeCategory)
    );
  }, [activeCategory, products]);

  const activeCategoryLabel =
    CATEGORIES.find((cat) => cat.id === activeCategory)?.label ?? 'Todos';

  const heroCompanionProduct = useMemo(() => {
    if (products.length === 0) return null;
    const heroClean = settings.heroImage.trim();
    return (
      products.find((product) => {
        const cover = (product.images[0] || product.image || '').trim();
        return cover.length > 0 && cover !== heroClean;
      }) ?? null
    );
  }, [products, settings.heroImage]);

  const totalCartItems = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const handleExploreClick = useCallback(() => {
    catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handleSelectCategory = useCallback((category: CategoryId) => {
    setActiveCategory(category);
  }, []);

  const handleSelectProduct = useCallback(
    (product: Product, colorIndex?: number | null) => {
      setSelectedColorIndex(
        typeof colorIndex === 'number' ? colorIndex : null
      );
      setSelectedProduct(product);
    },
    []
  );

  const handleAddToCart = useCallback(
    (product: Product, color: ProductColor, size: Size) => {
      const key = `${product.id}__${color.name}__${size}`;

      setCartItems((prev) => {
        const existingIndex = prev.findIndex((item) => item.key === key);
        if (existingIndex >= 0) {
          return prev.map((item, idx) =>
            idx === existingIndex
              ? { ...item, quantity: item.quantity + 1 }
              : item
          );
        }

        const nextItem: CartItem = {
          key,
          productId: product.id,
          name: product.name,
          price: product.price,
          image: color.image ?? product.images[0] ?? product.image,
          colorName: color.name,
          colorHex: color.hex,
          size,
          quantity: 1,
        };
        return [...prev, nextItem];
      });

      showToast(`${product.name} (${color.name} / ${size}) adicionada`, true);
    },
    [showToast]
  );

  const handleUpdateQuantity = useCallback(
    (key: string, delta: number) => {
      const currentCart = cartItemsRef.current;
      const target = currentCart.find((item) => item.key === key);
      if (!target) return;

      if (delta > 0) {
        const availableStock = getVariantStock(
          productsRef.current,
          target.productId,
          target.colorName,
          target.size
        );
        const inBagForVariant = currentCart
          .filter(
            (item) =>
              item.productId === target.productId &&
              item.colorName === target.colorName &&
              item.size === target.size
          )
          .reduce((sum, item) => sum + item.quantity, 0);

        if (availableStock !== null && inBagForVariant >= availableStock) {
          showToast(
            `Limite de estoque para ${target.name} (${target.colorName} / ${target.size}): ${availableStock} un.`,
            false
          );
          return;
        }
      }

      setCartItems((prev) =>
        prev
          .map((item) =>
            item.key === key
              ? { ...item, quantity: item.quantity + delta }
              : item
          )
          .filter((item) => item.quantity > 0)
      );
    },
    [showToast]
  );

  const handleRemoveItem = useCallback((key: string) => {
    setCartItems((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const handleOpenCartFromToast = useCallback(() => {
    setToast(null);
    setIsCartOpen(true);
  }, []);

  return (
    <div className="min-h-dvh w-full max-w-full flex flex-col bg-[#FAF9F7] text-[#141414]">
      <Header
        itemCount={totalCartItems}
        onOpenCart={() => setIsCartOpen(true)}
      />

      <main className="flex-1 w-full min-w-0">
        <Hero
          imageUrl={settings.heroImage}
          title={settings.heroTitle}
          subtitle={settings.heroSubtitle}
          companionProduct={heroCompanionProduct}
          isAdmin={Boolean(adminUser)}
          onExploreClick={handleExploreClick}
          onSelectProduct={(product) => handleSelectProduct(product, null)}
          onEditHeroClick={() => void requestAdminAccess('settings')}
        />

        <CategoryFilter
          activeCategory={activeCategory}
          onSelectCategory={handleSelectCategory}
        />

        <section
          id="catalogo"
          ref={catalogRef}
          aria-labelledby="catalog-heading"
          className="scroll-mt-[136px] max-w-6xl mx-auto px-4 sm:px-6 pt-7 sm:pt-10"
        >
          {/* Section Title */}
          <div className="flex items-end justify-between gap-4 pb-5 sm:pb-7 border-b border-[#E6E0D6]/80">
            <div>
              <p className="text-[10.5px] uppercase tracking-[0.22em] text-[#B8934A] font-medium">
                Catálogo Maria Moleca
              </p>
              <h2
                id="catalog-heading"
                style={{ fontFamily: 'var(--font-serif)' }}
                className="mt-1 text-[23px] sm:text-[28px] font-medium text-[#141414] leading-tight"
              >
                {activeCategory === 'todos'
                  ? 'Nossa Coleção'
                  : activeCategoryLabel}
              </h2>
            </div>

            {!isLoadingCatalog ? (
              <span className="text-[12.5px] text-[#7A7368] pb-0.5 shrink-0">
                {filteredProducts.length}{' '}
                {filteredProducts.length === 1 ? 'peça' : 'peças'}
              </span>
            ) : null}
          </div>

          {/* Product Grid: Loading Skeletons / Empty State / Products */}
          {isLoadingCatalog ? (
            <div
              aria-hidden="true"
              className="mt-6 sm:mt-8 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-3.5 gap-y-7 sm:gap-x-5 sm:gap-y-9"
            >
              {[0, 1, 2, 3].map((idx) => (
                <div key={idx} className="flex flex-col gap-2.5">
                  <div className="aspect-[3/4] w-full rounded-[6px] skeleton-shimmer" />
                  <div className="h-3.5 w-3/4 rounded-[4px] skeleton-shimmer" />
                  <div className="h-3.5 w-2/5 rounded-[4px] skeleton-shimmer" />
                </div>
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="mt-8 rounded-[8px] border border-[#E6E0D6] bg-[#F3EFEA]/65 px-6 py-12 text-center">
              <p
                style={{ fontFamily: 'var(--font-serif)' }}
                className="text-[19px] text-[#141414]"
              >
                {products.length === 0
                  ? 'Novas peças chegando em breve'
                  : 'Nenhuma peça disponível nesta categoria no momento.'}
              </p>
              <p className="mt-1.5 text-[13.5px] text-[#6B645B]">
                {products.length === 0
                  ? 'Nosso catálogo está sendo atualizado com a nova coleção.'
                  : 'Explore outra categoria para conferir nossas peças disponíveis.'}
              </p>
              {adminUser && products.length === 0 ? (
                <button
                  type="button"
                  onClick={() => void requestAdminAccess('catalog')}
                  className="mt-5 inline-flex items-center gap-2 rounded-[6px] bg-[#141414] hover:bg-[#262626] text-[#FAF9F7] px-5 py-2.5 text-[12.5px] font-medium uppercase tracking-[0.06em] transition-colors cursor-pointer"
                >
                  Cadastrar primeira peça
                </button>
              ) : null}
            </div>
          ) : (
            <div className="mt-6 sm:mt-8 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-3.5 gap-y-7 sm:gap-x-5 sm:gap-y-9">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onSelect={handleSelectProduct}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      <Footer onOpenAdmin={() => void requestAdminAccess('catalog')} />

      <ProductModal
        product={selectedProduct}
        initialColorIndex={selectedColorIndex}
        cartItems={cartItems}
        onClose={() => {
          setSelectedProduct(null);
          setSelectedColorIndex(null);
        }}
        onAddToCart={handleAddToCart}
      />

      <CartDrawer
        isOpen={isCartOpen}
        items={cartItems}
        whatsappNumber={settings.whatsappNumber}
        onClose={() => setIsCartOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
      />

      <AdminAuthModal
        isOpen={isAdminAuthOpen}
        onClose={() => setIsAdminAuthOpen(false)}
        onAuthenticated={(user) => void handleAdminAuthenticated(user)}
      />

      <AdminPanel
        isOpen={isAdminPanelOpen}
        initialTab={adminInitialTab}
        adminUser={adminUser}
        isOnlineSynced={isOnlineSynced}
        products={products}
        settings={settings}
        onClose={handleCloseAdminPanel}
        onSignOut={() => void handleAdminSignOut()}
        onAdjustVariantStock={handleAdjustVariantStock}
        onSaveProduct={handleSaveProduct}
        onDeleteProduct={handleDeleteProduct}
        onSaveSettings={handleSaveSettings}
        onShowToast={showToast}
      />

      <Toast
        message={
          !isCartOpen || toast?.showCartAction === false
            ? (toast?.message ?? null)
            : null
        }
        showCartAction={toast?.showCartAction ?? true}
        onOpenCart={handleOpenCartFromToast}
      />
    </div>
  );
}

export default App;
