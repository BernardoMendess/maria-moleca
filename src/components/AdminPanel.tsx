import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import {
  ArrowLeft,
  Download,
  ImagePlus,
  LogOut,
  Plus,
  Search,
  Upload,
  X,
} from 'lucide-react';
import { ALL_SIZES, CATEGORIES } from '../config/store';
import { uploadCatalogImage } from '../lib/supabase';
import type {
  AdminUser,
  Product,
  ProductCategoryId,
  Size,
  StockBySize,
  StoreSettings,
} from '../types/catalog';
import {
  MAX_PRODUCT_IMAGES,
  PRODUCT_TAG_OPTIONS,
  getColorTotalStock,
  getProductTotalStock,
  isLightHexColor,
  normalizeImages,
  normalizeProduct,
  parsePriceInput,
  slugify,
} from '../utils/catalog';
import { formatBRL } from '../utils/format';

export type AdminTab = 'catalog' | 'settings';
type AdminView = 'catalog' | 'editor' | 'settings';

interface EditorColorDraft {
  key: string;
  name: string;
  hex: string;
  image?: string;
  stock: StockBySize;
}

interface AdminPanelProps {
  isOpen: boolean;
  initialTab: AdminTab;
  adminUser: AdminUser | null;
  isOnlineSynced: boolean;
  products: readonly Product[];
  settings: StoreSettings;
  onClose: () => void;
  onSignOut: () => void;
  onAdjustVariantStock: (
    productId: string,
    colorIndex: number,
    size: Size,
    delta: number
  ) => Promise<void>;
  onSaveProduct: (product: Product, isEditing: boolean) => Promise<void>;
  onDeleteProduct: (productId: string) => Promise<void>;
  onSaveSettings: (nextSettings: StoreSettings) => Promise<void>;
  onShowToast: (message: string, showCartAction?: boolean) => void;
}

const SELECTABLE_CATEGORIES = CATEGORIES.filter(
  (cat): cat is { id: ProductCategoryId; label: string } => cat.id !== 'todos'
);

let draftKeySeq = 1;
function nextDraftKey(): string {
  draftKeySeq += 1;
  return `color-draft-${draftKeySeq}`;
}

export function AdminPanel({
  isOpen,
  initialTab,
  adminUser,
  isOnlineSynced,
  products,
  settings,
  onClose,
  onSignOut,
  onAdjustVariantStock,
  onSaveProduct,
  onDeleteProduct,
  onSaveSettings,
  onShowToast,
}: AdminPanelProps) {
  const [activeView, setActiveView] = useState<AdminView>(initialTab);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedColorByProduct, setSelectedColorByProduct] = useState<
    Record<string, number>
  >({});
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  // Product Editor state
  const [editingId, setEditingId] = useState<string>('');
  const [editName, setEditName] = useState('');
  const [editPrice, setEditPrice] = useState('');
  const [editImages, setEditImages] = useState<string[]>([]);
  const [editImageUrlInput, setEditImageUrlInput] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editDetails, setEditDetails] = useState('');
  const [editCategories, setEditCategories] = useState<ProductCategoryId[]>([
    'essencia',
  ]);
  const [editTag, setEditTag] = useState('');
  const [editColors, setEditColors] = useState<EditorColorDraft[]>([]);
  const [editorError, setEditorError] = useState('');
  const [isSavingProduct, setIsSavingProduct] = useState(false);
  const [uploadProgressLabel, setUploadProgressLabel] = useState<string | null>(
    null
  );

  // Store & Hero Settings state
  const [settingHeroImage, setSettingHeroImage] = useState(settings.heroImage);
  const [settingHeroTitle, setSettingHeroTitle] = useState(settings.heroTitle);
  const [settingHeroSubtitle, setSettingHeroSubtitle] = useState(
    settings.heroSubtitle
  );
  const [settingWhatsapp, setSettingWhatsapp] = useState(
    settings.whatsappNumber
  );
  const [heroPreviewFailed, setHeroPreviewFailed] = useState(false);
  const [isUploadingHero, setIsUploadingHero] = useState(false);
  const [isSavingSettings, setIsSavingSettings] = useState(false);

  const bodyRef = useRef<HTMLDivElement | null>(null);
  const productFileInputRef = useRef<HTMLInputElement | null>(null);
  const heroFileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setActiveView(initialTab);
    setPendingDeleteId(null);
    setSettingHeroImage(settings.heroImage);
    setSettingHeroTitle(settings.heroTitle);
    setSettingHeroSubtitle(settings.heroSubtitle);
    setSettingWhatsapp(settings.whatsappNumber);
    setHeroPreviewFailed(false);
  }, [isOpen, initialTab, settings]);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent | globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return products;
    return products.filter((product) => {
      const catLabels = product.categories
        .map((id) => CATEGORIES.find((c) => c.id === id)?.label ?? id)
        .join(' ')
        .toLowerCase();
      return (
        product.name.toLowerCase().includes(query) ||
        catLabels.includes(query) ||
        product.colors.some((color) =>
          color.name.toLowerCase().includes(query)
        )
      );
    });
  }, [products, searchQuery]);

  if (!isOpen) return null;

  const scrollBodyTop = () => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = 0;
    }
  };

  const switchTab = (tab: AdminTab) => {
    setPendingDeleteId(null);
    setActiveView(tab);
    scrollBodyTop();
  };

  /* ------------------------------------------------------------------------
     Editor de Peça
     ------------------------------------------------------------------------ */

  const openEditor = (product: Product | null) => {
    setEditorError('');
    setEditImageUrlInput('');
    setUploadProgressLabel(null);
    if (productFileInputRef.current) {
      productFileInputRef.current.value = '';
    }

    if (product) {
      setEditingId(product.id);
      setEditName(product.name);
      setEditPrice(product.price.toFixed(2).replace('.', ','));
      setEditImages(normalizeImages(product.images, product.image));
      setEditDescription(product.description);
      setEditDetails(product.details);
      setEditCategories([...product.categories]);
      setEditTag(product.tag || '');
      setEditColors(
        product.colors.map((color) => ({
          key: nextDraftKey(),
          name: color.name,
          hex: color.hex,
          image: color.image,
          stock: { ...color.stock },
        }))
      );
    } else {
      setEditingId('');
      setEditName('');
      setEditPrice('');
      setEditImages([]);
      setEditDescription('');
      setEditDetails('');
      setEditCategories(['essencia']);
      setEditTag('Novo');
      setEditColors([
        {
          key: nextDraftKey(),
          name: 'Off-White',
          hex: '#F3EFE6',
          stock: { P: 3, M: 4, G: 3, GG: 2 },
        },
      ]);
    }

    setActiveView('editor');
    scrollBodyTop();
  };

  const handleToggleCategory = (catId: ProductCategoryId) => {
    setEditCategories((prev) =>
      prev.includes(catId)
        ? prev.filter((item) => item !== catId)
        : [...prev, catId]
    );
  };

  const handleAddImageUrl = () => {
    setEditorError('');
    const url = editImageUrlInput.trim();
    if (!url) return;

    if (editImages.length >= MAX_PRODUCT_IMAGES) {
      setEditorError(`Limite máximo de ${MAX_PRODUCT_IMAGES} fotos por peça.`);
      return;
    }

    if (!editImages.includes(url)) {
      setEditImages((prev) => [...prev, url]);
    }
    setEditImageUrlInput('');
  };

  const handleImageUrlKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      handleAddImageUrl();
    }
  };

  const handlePromoteImage = (index: number) => {
    setEditImages((prev) => {
      if (index <= 0 || index >= prev.length) return prev;
      const copy = [...prev];
      const [picked] = copy.splice(index, 1);
      copy.unshift(picked);
      return copy;
    });
  };

  const handleRemoveImage = (index: number) => {
    setEditImages((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleMultiImageUpload = async (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(event.target.files ?? []);
    if (files.length === 0) return;

    setEditorError('');
    const remaining = MAX_PRODUCT_IMAGES - editImages.length;
    if (remaining <= 0) {
      setEditorError(`Limite máximo de ${MAX_PRODUCT_IMAGES} fotos atingido.`);
      event.target.value = '';
      return;
    }

    const toUpload = files.slice(0, remaining);
    const trimmed = files.length > remaining;
    let uploadedCount = 0;

    try {
      for (let i = 0; i < toUpload.length; i += 1) {
        setUploadProgressLabel(
          `Enviando foto ${i + 1} de ${toUpload.length}...`
        );
        const publicUrl = await uploadCatalogImage(toUpload[i], 'products');
        setEditImages((prev) =>
          prev.length < MAX_PRODUCT_IMAGES ? [...prev, publicUrl] : prev
        );
        uploadedCount += 1;
      }

      if (trimmed) {
        onShowToast(
          `Limite de ${MAX_PRODUCT_IMAGES} fotos — enviadas ${uploadedCount} foto(s)`,
          false
        );
      } else {
        onShowToast(
          uploadedCount === 1
            ? 'Foto enviada com sucesso'
            : `${uploadedCount} fotos enviadas com sucesso`,
          false
        );
      }
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Falha no envio das fotos.';
      setEditorError(msg);
    } finally {
      setUploadProgressLabel(null);
      event.target.value = '';
    }
  };

  const handleAddColorDraft = () => {
    setEditColors((prev) => [
      ...prev,
      {
        key: nextDraftKey(),
        name: '',
        hex: '#D8C8B4',
        stock: { P: 2, M: 3, G: 2, GG: 0 },
      },
    ]);
  };

  const handleUpdateColorDraft = (
    key: string,
    patch: Partial<Pick<EditorColorDraft, 'name' | 'hex'>>
  ) => {
    setEditColors((prev) =>
      prev.map((color) => (color.key === key ? { ...color, ...patch } : color))
    );
  };

  const handleUpdateColorStock = (key: string, size: Size, rawValue: string) => {
    const qty = Math.max(0, Math.min(999, Number.parseInt(rawValue, 10) || 0));
    setEditColors((prev) =>
      prev.map((color) =>
        color.key === key
          ? { ...color, stock: { ...color.stock, [size]: qty } }
          : color
      )
    );
  };

  const handleRemoveColorDraft = (key: string) => {
    setEditColors((prev) => {
      if (prev.length <= 1) return prev;
      return prev.filter((color) => color.key !== key);
    });
  };

  const handleSubmitProduct = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setEditorError('');

    const finalImages = [...editImages];
    const pendingUrl = editImageUrlInput.trim();
    if (
      pendingUrl &&
      finalImages.length < MAX_PRODUCT_IMAGES &&
      !finalImages.includes(pendingUrl)
    ) {
      finalImages.push(pendingUrl);
      setEditImages(finalImages);
      setEditImageUrlInput('');
    }

    const name = editName.trim();
    const price = parsePriceInput(editPrice);

    if (!name) {
      setEditorError('Informe o nome da peça.');
      return;
    }

    if (Number.isNaN(price) || price <= 0) {
      setEditorError('Informe um preço válido (ex.: 189,90).');
      return;
    }

    if (finalImages.length === 0) {
      setEditorError(
        `Adicione pelo menos 1 foto da peça (até ${MAX_PRODUCT_IMAGES} fotos).`
      );
      return;
    }

    if (editCategories.length === 0) {
      setEditorError('Selecione pelo menos uma categoria.');
      return;
    }

    const validColors = editColors
      .map((color) => ({
        name: color.name.trim(),
        hex: color.hex,
        isLight: isLightHexColor(color.hex),
        ...(color.image ? { image: color.image } : {}),
        stock: { ...color.stock },
      }))
      .filter((color) => color.name.length > 0);

    if (validColors.length === 0) {
      setEditorError('Adicione pelo menos uma cor com nome.');
      return;
    }

    const existing = editingId
      ? products.find((p) => p.id === editingId)
      : undefined;

    const minOrder = products.reduce(
      (min, p) => Math.min(min, p.sortOrder || 0),
      10
    );

    const productPayload = normalizeProduct({
      id:
        editingId ||
        `${slugify(name) || 'peca'}-${Date.now().toString(36)}`,
      name,
      price: Math.round(price * 100) / 100,
      categories: editCategories,
      primaryCategory: editCategories[0],
      tag: editTag.trim() || null,
      description:
        editDescription.trim() ||
        'Peça selecionada Maria Moleca com caimento pensado para valorizar seu corpo.',
      details: editDetails.trim(),
      image: finalImages[0],
      images: finalImages.slice(0, MAX_PRODUCT_IMAGES),
      colors: validColors,
      sortOrder: existing ? existing.sortOrder : minOrder - 10,
    });

    setIsSavingProduct(true);
    try {
      await onSaveProduct(productPayload, Boolean(editingId));
      setActiveView('catalog');
      scrollBodyTop();
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Erro ao gravar no banco.';
      setEditorError(`Não foi possível salvar: ${msg}`);
    } finally {
      setIsSavingProduct(false);
    }
  };

  /* ------------------------------------------------------------------------
     Configurações da Loja & Capa
     ------------------------------------------------------------------------ */

  const handleHeroFileUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploadingHero(true);
    try {
      const publicUrl = await uploadCatalogImage(file, 'hero');
      setSettingHeroImage(publicUrl);
      setHeroPreviewFailed(false);

      await onSaveSettings({
        whatsappNumber:
          settingWhatsapp.replace(/\D/g, '') || settings.whatsappNumber,
        heroTitle: settingHeroTitle.trim() || settings.heroTitle,
        heroSubtitle: settingHeroSubtitle.trim() || settings.heroSubtitle,
        heroImage: publicUrl,
      });

      onShowToast('Imagem da capa atualizada!', false);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Erro ao enviar imagem.';
      onShowToast(`Erro ao trocar imagem da capa: ${msg}`, false);
    } finally {
      setIsUploadingHero(false);
      event.target.value = '';
    }
  };

  const handleSubmitSettings = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSavingSettings(true);

    try {
      await onSaveSettings({
        whatsappNumber:
          settingWhatsapp.replace(/\D/g, '') || settings.whatsappNumber,
        heroTitle: settingHeroTitle.trim() || settings.heroTitle,
        heroSubtitle: settingHeroSubtitle.trim() || settings.heroSubtitle,
        heroImage: settingHeroImage.trim() || settings.heroImage,
      });
      onShowToast('Configurações salvas para todas as clientes', false);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Erro ao salvar configurações.';
      onShowToast(`Erro ao salvar: ${msg}`, false);
    } finally {
      setIsSavingSettings(false);
    }
  };

  const handleExportBackup = () => {
    const exportPayload = {
      exportedAt: new Date().toISOString(),
      storeConfig: {
        whatsappNumber: settings.whatsappNumber,
        heroTitle: settings.heroTitle,
        heroSubtitle: settings.heroSubtitle,
        heroImage: settings.heroImage,
      },
      categories: CATEGORIES,
      products: products.map((p) => ({
        id: p.id,
        name: p.name,
        price: p.price,
        categories: p.categories,
        tag: p.tag ?? null,
        description: p.description,
        details: p.details,
        image: p.images[0] || p.image,
        images: p.images,
        colors: p.colors.map((c) => ({
          name: c.name,
          hex: c.hex,
          isLight: Boolean(c.isLight),
          ...(c.image ? { image: c.image } : {}),
          stock: c.stock,
        })),
        sortOrder: p.sortOrder,
      })),
    };

    const blob = new Blob([JSON.stringify(exportPayload, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'backup-catalogo-maria-moleca.json';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);

    onShowToast('Backup do catálogo baixado', false);
  };

  const isGalleryFull = editImages.length >= MAX_PRODUCT_IMAGES;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-panel-title"
      className="fixed inset-0 z-50 flex justify-end"
    >
      {/* Backdrop */}
      <div
        onClick={onClose}
        aria-hidden="true"
        className="fixed inset-0 bg-[#141414]/65 backdrop-blur-[2px] animate-fade-in"
      />

      {/* Wide Slide-over Admin Panel */}
      <aside className="relative z-10 w-full max-w-[600px] h-full bg-[#FAF9F7] shadow-2xl flex flex-col animate-drawer-in">
        {/* Panel Header */}
        <div className="shrink-0 bg-[#141414] text-[#FAF9F7] px-5 py-4 flex items-center justify-between gap-3 border-b border-[#C6A15B]/25">
          <div className="min-w-0">
            <span className="block text-[9.5px] uppercase tracking-[0.22em] text-[#C6A15B] font-medium truncate">
              {adminUser
                ? `MARIA MOLECA · ${adminUser.email}`
                : 'MARIA MOLECA · GESTÃO'}
            </span>
            <h2
              id="admin-panel-title"
              style={{ fontFamily: 'var(--font-serif)' }}
              className="text-[20px] font-medium leading-tight text-[#FAF9F7]"
            >
              Painel administrativo
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-1.5 rounded-[5px] border border-[#C6A15B]/35 bg-white/5 hover:bg-white/10 text-[#DEC38D] px-3 py-1.5 text-[12px] font-medium transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" strokeWidth={1.8} />
              <span>Sair</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar painel administrativo"
              className="w-9 h-9 rounded-full text-[#D5CDC2] hover:text-[#FAF9F7] hover:bg-white/10 inline-flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" strokeWidth={1.75} />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav
          aria-label="Seções administrativas"
          className="shrink-0 flex items-center gap-2 px-5 py-2.5 bg-[#F3EFEA] border-b border-[#E6E0D6]"
        >
          <button
            type="button"
            onClick={() => switchTab('catalog')}
            className={`px-4 py-1.5 rounded-full text-[13px] font-medium transition-colors cursor-pointer ${
              activeView === 'catalog' || activeView === 'editor'
                ? 'bg-[#141414] text-[#FAF9F7]'
                : 'text-[#5C574F] hover:text-[#141414]'
            }`}
          >
            Peças &amp; Estoque
          </button>

          <button
            type="button"
            onClick={() => switchTab('settings')}
            className={`px-4 py-1.5 rounded-full text-[13px] font-medium transition-colors cursor-pointer ${
              activeView === 'settings'
                ? 'bg-[#141414] text-[#FAF9F7]'
                : 'text-[#5C574F] hover:text-[#141414]'
            }`}
          >
            Loja &amp; Capa
          </button>
        </nav>

        {/* Scrollable Body */}
        <div
          ref={bodyRef}
          className="flex-1 overflow-y-auto px-5 pt-4 pb-[max(1.75rem,env(safe-area-inset-bottom))]"
        >
          {/* ==============================================================
              ABA 1: PEÇAS & ESTOQUE
             ============================================================== */}
          {activeView === 'catalog' ? (
            <section className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="relative flex-1 min-w-0">
                  <Search
                    className="w-4 h-4 text-[#8C857B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    strokeWidth={1.8}
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    placeholder="Buscar peça..."
                    aria-label="Buscar peça no painel administrativo"
                    className="w-full rounded-[6px] bg-white border border-[#E6E0D6] focus:border-[#141414] focus:outline-none pl-9 pr-3 py-2.5 text-[13.5px] text-[#141414] placeholder:text-[#9C948A]"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => openEditor(null)}
                  className="shrink-0 inline-flex items-center gap-1.5 rounded-[6px] bg-[#141414] hover:bg-[#262626] text-[#FAF9F7] px-4 py-2.5 text-[13px] font-medium transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4 text-[#C6A15B]" strokeWidth={2} />
                  <span>Nova peça</span>
                </button>
              </div>

              {filteredProducts.length === 0 ? (
                <div className="rounded-[8px] border border-dashed border-[#D6CEC2] bg-[#F3EFEA]/65 px-5 py-10 text-center text-[13.5px] text-[#6B645B]">
                  {products.length === 0
                    ? 'Nenhuma peça cadastrada ainda. Clique em + Nova peça para começar.'
                    : 'Nenhuma peça encontrada para esta busca.'}
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredProducts.map((product) => {
                    const savedIdx = selectedColorByProduct[product.id] ?? 0;
                    const activeColorIdx = product.colors[savedIdx]
                      ? savedIdx
                      : 0;
                    const activeColor = product.colors[activeColorIdx];
                    const isConfirmingDelete = pendingDeleteId === product.id;
                    const photosCount = product.images.length;
                    const cover = product.images[0] || product.image || '';

                    return (
                      <div
                        key={product.id}
                        className="rounded-[8px] bg-[#F3EFEA] border border-[#E6E0D6] p-3.5 space-y-3"
                      >
                        {/* Product Head */}
                        <div className="grid grid-cols-[54px_minmax(0,1fr)_auto] gap-3 items-start">
                          <div className="w-[54px] aspect-[3/4] rounded-[5px] bg-[#E8E2D9] overflow-hidden border border-[#E6E0D6]">
                            {cover ? (
                              <img
                                src={cover}
                                alt={product.name}
                                className="w-full h-full object-cover object-top"
                              />
                            ) : null}
                          </div>

                          <div className="min-w-0">
                            <h3 className="text-[14.5px] font-medium text-[#141414] leading-snug truncate">
                              {product.name}
                            </h3>
                            <p className="mt-0.5 text-[12.5px] text-[#6B645B] tabular-nums">
                              {formatBRL(product.price)} · {photosCount}{' '}
                              {photosCount === 1 ? 'foto' : 'fotos'} ·{' '}
                              {product.colors.length}{' '}
                              {product.colors.length === 1 ? 'cor' : 'cores'} ·{' '}
                              {getProductTotalStock(product)} un.
                            </p>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => openEditor(product)}
                              className="h-8 px-2.5 rounded-[5px] border border-[#D8D0C4] bg-white hover:bg-[#FAF9F7] text-[12px] font-medium text-[#141414] transition-colors cursor-pointer"
                            >
                              Editar
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                if (isConfirmingDelete) {
                                  setPendingDeleteId(null);
                                  void onDeleteProduct(product.id);
                                } else {
                                  setPendingDeleteId(product.id);
                                }
                              }}
                              className={`h-8 px-2.5 rounded-[5px] border text-[12px] font-medium transition-colors cursor-pointer ${
                                isConfirmingDelete
                                  ? 'border-[#A84A32] bg-[#A84A32] text-white'
                                  : 'border-[#A84A32]/30 bg-white hover:bg-[#FDF1EE] text-[#A84A32]'
                              }`}
                            >
                              {isConfirmingDelete ? 'Confirmar?' : 'Excluir'}
                            </button>
                          </div>
                        </div>

                        {/* Color Tabs */}
                        <div
                          role="group"
                          aria-label="Selecionar cor para ajustar estoque"
                          className="flex flex-wrap gap-1.5"
                        >
                          {product.colors.map((color, idx) => {
                            const total = getColorTotalStock(color);
                            const isActive = idx === activeColorIdx;
                            const isZero = total <= 0;

                            return (
                              <button
                                key={`${color.name}-${idx}`}
                                type="button"
                                aria-pressed={isActive}
                                onClick={() =>
                                  setSelectedColorByProduct((prev) => ({
                                    ...prev,
                                    [product.id]: idx,
                                  }))
                                }
                                className={`inline-flex items-center gap-1.5 h-7 px-2.5 rounded-full border text-[12px] font-medium transition-colors cursor-pointer ${
                                  isActive
                                    ? 'bg-[#141414] border-[#141414] text-[#FAF9F7]'
                                    : isZero
                                      ? 'bg-[#FDF1EE] border-[#A84A32]/25 text-[#A84A32]'
                                      : 'bg-white border-[#E6E0D6] text-[#5C574F] hover:border-[#C6A15B]'
                                }`}
                              >
                                <span
                                  style={{ backgroundColor: color.hex }}
                                  className={`w-2.5 h-2.5 rounded-full shrink-0 border ${
                                    isActive
                                      ? 'border-white/60'
                                      : 'border-black/20'
                                  }`}
                                />
                                <span>{color.name}</span>
                                <span className="opacity-75 tabular-nums">
                                  {total}
                                </span>
                              </button>
                            );
                          })}
                        </div>

                        {/* Stock Chips (P, M, G, GG) */}
                        {activeColor ? (
                          <div className="grid grid-cols-4 gap-1.5">
                            {ALL_SIZES.map((size) => {
                              const qty = Number(activeColor.stock[size]) || 0;
                              const isZero = qty <= 0;

                              return (
                                <div
                                  key={size}
                                  className={`rounded-[6px] border px-1 py-1.5 flex flex-col items-center gap-1 ${
                                    isZero
                                      ? 'bg-[#FDF1EE]/75 border-[#A84A32]/25'
                                      : 'bg-white border-[#E6E0D6]'
                                  }`}
                                >
                                  <span className="text-[11px] font-semibold tracking-[0.06em] text-[#5C574F]">
                                    {size}
                                  </span>

                                  <div className="inline-flex items-center gap-1">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        void onAdjustVariantStock(
                                          product.id,
                                          activeColorIdx,
                                          size,
                                          -1
                                        )
                                      }
                                      aria-label={`Diminuir estoque ${activeColor.name} ${size} de ${product.name}`}
                                      className="w-6 h-6 rounded-[4px] border border-[#E6E0D6] bg-[#FAF9F7] hover:bg-[#EAE3D9] text-[#141414] text-[14px] leading-none inline-flex items-center justify-center cursor-pointer"
                                    >
                                      −
                                    </button>
                                    <span
                                      className={`min-w-[20px] text-center text-[13px] font-semibold tabular-nums ${
                                        isZero
                                          ? 'text-[#A84A32]'
                                          : 'text-[#141414]'
                                      }`}
                                    >
                                      {qty}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        void onAdjustVariantStock(
                                          product.id,
                                          activeColorIdx,
                                          size,
                                          1
                                        )
                                      }
                                      aria-label={`Aumentar estoque ${activeColor.name} ${size} de ${product.name}`}
                                      className="w-6 h-6 rounded-[4px] border border-[#E6E0D6] bg-[#FAF9F7] hover:bg-[#EAE3D9] text-[#141414] text-[14px] leading-none inline-flex items-center justify-center cursor-pointer"
                                    >
                                      +
                                    </button>
                                  </div>

                                  <span
                                    className={`text-[9.5px] uppercase tracking-[0.04em] ${
                                      isZero
                                        ? 'text-[#A84A32] font-medium'
                                        : 'text-[#8C857B]'
                                    }`}
                                  >
                                    {isZero ? 'Esgotado' : 'Disponível'}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          ) : null}

          {/* ==============================================================
              SUBVIEW: EDITOR DE PEÇA (NOVA / EDITAR)
             ============================================================== */}
          {activeView === 'editor' ? (
            <section>
              <div className="flex items-center justify-between gap-3 mb-4">
                <button
                  type="button"
                  onClick={() => switchTab('catalog')}
                  className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#5C574F] hover:text-[#141414] transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" strokeWidth={1.8} />
                  <span>Voltar às peças</span>
                </button>

                <h3
                  style={{ fontFamily: 'var(--font-serif)' }}
                  className="text-[20px] font-medium text-[#141414]"
                >
                  {editingId ? 'Editar peça' : 'Nova peça'}
                </h3>
              </div>

              <form
                onSubmit={handleSubmitProduct}
                noValidate
                className="space-y-4"
              >
                {/* Name & Price */}
                <div className="grid grid-cols-1 sm:grid-cols-[1.4fr_1fr] gap-3">
                  <div>
                    <label
                      htmlFor="edit-product-name"
                      className="block text-[11.5px] uppercase tracking-[0.1em] text-[#5C574F] font-semibold mb-1.5"
                    >
                      Nome da peça *
                    </label>
                    <input
                      id="edit-product-name"
                      type="text"
                      value={editName}
                      onChange={(event) => setEditName(event.target.value)}
                      placeholder="Ex.: Vestido Longo Alfaiataria"
                      required
                      className="w-full rounded-[6px] bg-white border border-[#E6E0D6] focus:border-[#141414] focus:outline-none px-3 py-2.5 text-[13.5px] text-[#141414]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="edit-product-price"
                      className="block text-[11.5px] uppercase tracking-[0.1em] text-[#5C574F] font-semibold mb-1.5"
                    >
                      Preço (R$) *
                    </label>
                    <input
                      id="edit-product-price"
                      type="text"
                      inputMode="decimal"
                      value={editPrice}
                      onChange={(event) => setEditPrice(event.target.value)}
                      placeholder="189,90"
                      required
                      className="w-full rounded-[6px] bg-white border border-[#E6E0D6] focus:border-[#141414] focus:outline-none px-3 py-2.5 text-[13.5px] text-[#141414] tabular-nums"
                    />
                  </div>
                </div>

                {/* Product Photos (up to 5) */}
                <div className="space-y-2.5">
                  <div className="flex items-baseline justify-between">
                    <span className="text-[11.5px] uppercase tracking-[0.1em] text-[#5C574F] font-semibold">
                      Fotos da peça *
                    </span>
                    <span className="text-[12px] text-[#8C857B] tabular-nums">
                      {editImages.length} / {MAX_PRODUCT_IMAGES} fotos
                    </span>
                  </div>

                  {editImages.length === 0 ? (
                    <div className="rounded-[6px] border border-dashed border-[#D2C9BC] bg-[#F3EFEA]/70 px-4 py-5 text-center text-[12.5px] text-[#7A7368]">
                      Adicione de 1 a {MAX_PRODUCT_IMAGES} fotos desta peça (a
                      primeira será a capa).
                    </div>
                  ) : (
                    <div className="grid grid-cols-3 gap-2">
                      {editImages.map((url, index) => (
                        <div
                          key={`${url}-${index}`}
                          className="relative aspect-[3/4] rounded-[6px] overflow-hidden bg-[#F3EFEA] border border-[#E6E0D6]"
                        >
                          <img
                            src={url}
                            alt={`Foto ${index + 1}`}
                            className="w-full h-full object-cover object-top"
                          />
                          {index === 0 ? (
                            <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-[3px] bg-[#141414]/85 text-[#DEC38D] text-[10px] font-medium uppercase tracking-[0.06em]">
                              Capa
                            </span>
                          ) : null}

                          <div className="absolute left-1.5 right-1.5 bottom-1.5 flex items-center justify-between gap-1">
                            {index > 0 ? (
                              <button
                                type="button"
                                onClick={() => handlePromoteImage(index)}
                                title="Definir como capa"
                                className="h-6 px-2 rounded-[4px] bg-[#FAF9F7]/95 text-[#141414] text-[10.5px] font-semibold shadow-xs cursor-pointer"
                              >
                                Capa
                              </button>
                            ) : (
                              <span />
                            )}
                            <button
                              type="button"
                              onClick={() => handleRemoveImage(index)}
                              aria-label={`Remover foto ${index + 1}`}
                              className="w-6 h-6 rounded-[4px] bg-[#FAF9F7]/95 text-[#A84A32] text-[13px] font-bold inline-flex items-center justify-center shadow-xs cursor-pointer"
                            >
                              ×
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="space-y-2">
                    <label
                      className={`inline-flex items-center gap-2 rounded-[6px] border border-dashed border-[#C9BFB1] bg-[#F3EFEA] hover:border-[#141414] px-3.5 py-2 text-[12.5px] font-medium text-[#5C574F] hover:text-[#141414] transition-colors ${
                        isGalleryFull || uploadProgressLabel
                          ? 'opacity-50 pointer-events-none'
                          : 'cursor-pointer'
                      }`}
                    >
                      <input
                        ref={productFileInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        multiple
                        disabled={isGalleryFull || Boolean(uploadProgressLabel)}
                        onChange={handleMultiImageUpload}
                        className="hidden"
                      />
                      <ImagePlus className="w-4 h-4 text-[#B8934A]" strokeWidth={1.8} />
                      <span>
                        {uploadProgressLabel ??
                          `+ Enviar fotos do dispositivo (até ${MAX_PRODUCT_IMAGES})`}
                      </span>
                    </label>

                    <div className="grid grid-cols-[1fr_auto] gap-2">
                      <input
                        type="url"
                        value={editImageUrlInput}
                        onChange={(event) =>
                          setEditImageUrlInput(event.target.value)
                        }
                        onKeyDown={handleImageUrlKeyDown}
                        disabled={isGalleryFull}
                        placeholder="Ou cole a URL de uma foto..."
                        aria-label="URL de foto adicional"
                        className="w-full rounded-[6px] bg-white border border-[#E6E0D6] focus:border-[#141414] focus:outline-none px-3 py-2 text-[13px] text-[#141414] disabled:opacity-50"
                      />
                      <button
                        type="button"
                        disabled={isGalleryFull}
                        onClick={handleAddImageUrl}
                        className="rounded-[6px] border border-[#D8D0C4] bg-white hover:bg-[#F3EFEA] disabled:opacity-50 px-3.5 py-2 text-[12.5px] font-medium text-[#141414] transition-colors cursor-pointer disabled:cursor-not-allowed"
                      >
                        Adicionar
                      </button>
                    </div>
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label
                    htmlFor="edit-product-description"
                    className="block text-[11.5px] uppercase tracking-[0.1em] text-[#5C574F] font-semibold mb-1.5"
                  >
                    Descrição curta
                  </label>
                  <textarea
                    id="edit-product-description"
                    rows={3}
                    value={editDescription}
                    onChange={(event) => setEditDescription(event.target.value)}
                    placeholder="Tecido, caimento e ocasiões de uso..."
                    className="w-full rounded-[6px] bg-white border border-[#E6E0D6] focus:border-[#141414] focus:outline-none px-3 py-2 text-[13.5px] text-[#141414] resize-y"
                  />
                </div>

                {/* Fabric / Details */}
                <div>
                  <label
                    htmlFor="edit-product-details"
                    className="block text-[11.5px] uppercase tracking-[0.1em] text-[#5C574F] font-semibold mb-1.5"
                  >
                    Detalhes do tecido / caimento{' '}
                    <span className="normal-case tracking-normal font-normal text-[#8C857B]">
                      (opcional)
                    </span>
                  </label>
                  <input
                    id="edit-product-details"
                    type="text"
                    value={editDetails}
                    onChange={(event) => setEditDetails(event.target.value)}
                    placeholder="Ex.: Crepe fluido com forro completo · Cintura estruturada"
                    className="w-full rounded-[6px] bg-white border border-[#E6E0D6] focus:border-[#141414] focus:outline-none px-3 py-2 text-[13.5px] text-[#141414]"
                  />
                </div>

                {/* Categories */}
                <div>
                  <span className="block text-[11.5px] uppercase tracking-[0.1em] text-[#5C574F] font-semibold mb-2">
                    Categorias *
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {SELECTABLE_CATEGORIES.map((cat) => {
                      const checked = editCategories.includes(cat.id);
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => handleToggleCategory(cat.id)}
                          aria-pressed={checked}
                          className={`px-3 py-1.5 rounded-full border text-[12.5px] font-medium transition-colors cursor-pointer ${
                            checked
                              ? 'bg-[#141414] border-[#141414] text-[#FAF9F7]'
                              : 'bg-white border-[#E6E0D6] text-[#5C574F] hover:border-[#C6A15B]'
                          }`}
                        >
                          {cat.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Badge / Tag */}
                <div>
                  <label
                    htmlFor="edit-product-tag"
                    className="block text-[11.5px] uppercase tracking-[0.1em] text-[#5C574F] font-semibold mb-1.5"
                  >
                    Selo discreto
                  </label>
                  <select
                    id="edit-product-tag"
                    value={editTag}
                    onChange={(event) => setEditTag(event.target.value)}
                    className="w-full rounded-[6px] bg-white border border-[#E6E0D6] focus:border-[#141414] focus:outline-none px-3 py-2.5 text-[13.5px] text-[#141414]"
                  >
                    {PRODUCT_TAG_OPTIONS.map((opt) => (
                      <option key={opt.label} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Colors & Per-Size Stock */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11.5px] uppercase tracking-[0.1em] text-[#5C574F] font-semibold">
                      Cores e estoque *
                    </span>
                    <button
                      type="button"
                      onClick={handleAddColorDraft}
                      className="text-[12.5px] font-medium text-[#141414] hover:text-[#B8934A] underline underline-offset-4 cursor-pointer"
                    >
                      + Adicionar cor
                    </button>
                  </div>

                  <div className="space-y-2.5">
                    {editColors.map((color) => (
                      <div
                        key={color.key}
                        className="rounded-[8px] bg-[#F3EFEA] border border-[#E6E0D6] p-3 space-y-2.5"
                      >
                        <div className="grid grid-cols-[40px_1fr_34px] gap-2 items-center">
                          <input
                            type="color"
                            value={color.hex}
                            onChange={(event) =>
                              handleUpdateColorDraft(color.key, {
                                hex: event.target.value,
                              })
                            }
                            aria-label="Tom da cor"
                            className="w-10 h-9 p-0.5 rounded-[5px] border border-[#D8D0C4] bg-white cursor-pointer"
                          />
                          <input
                            type="text"
                            value={color.name}
                            onChange={(event) =>
                              handleUpdateColorDraft(color.key, {
                                name: event.target.value,
                              })
                            }
                            placeholder="Nome da cor (ex.: Off-White)"
                            className="w-full h-9 rounded-[5px] bg-white border border-[#E6E0D6] focus:border-[#141414] focus:outline-none px-3 text-[13px] text-[#141414]"
                          />
                          <button
                            type="button"
                            disabled={editColors.length <= 1}
                            onClick={() => handleRemoveColorDraft(color.key)}
                            aria-label="Remover cor"
                            className="h-9 rounded-[5px] border border-[#A84A32]/30 bg-white hover:bg-[#FDF1EE] disabled:opacity-40 text-[#A84A32] font-semibold cursor-pointer disabled:cursor-not-allowed"
                          >
                            ×
                          </button>
                        </div>

                        <div className="grid grid-cols-4 gap-2">
                          {ALL_SIZES.map((size) => (
                            <label
                              key={size}
                              className="flex flex-col items-center gap-1 text-[11.5px] font-semibold text-[#5C574F]"
                            >
                              <span>{size}</span>
                              <input
                                type="number"
                                min={0}
                                max={999}
                                value={color.stock[size]}
                                onChange={(event) =>
                                  handleUpdateColorStock(
                                    color.key,
                                    size,
                                    event.target.value
                                  )
                                }
                                className="w-full h-9 rounded-[5px] bg-white border border-[#E6E0D6] focus:border-[#141414] focus:outline-none text-center text-[13px] text-[#141414] tabular-nums"
                              />
                            </label>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {editorError ? (
                  <p
                    role="alert"
                    className="text-[12.5px] text-[#A84A32] font-medium"
                  >
                    {editorError}
                  </p>
                ) : null}

                <div className="grid grid-cols-[1fr_1.4fr] gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => switchTab('catalog')}
                    className="py-3 px-4 rounded-[6px] border border-[#D8D0C4] bg-white hover:bg-[#F3EFEA] text-[13px] font-medium text-[#141414] transition-colors cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={isSavingProduct}
                    className="py-3 px-4 rounded-[6px] bg-[#141414] hover:bg-[#262626] disabled:bg-[#8C857B] text-[#FAF9F7] text-[13px] font-medium uppercase tracking-[0.06em] transition-colors cursor-pointer disabled:cursor-not-allowed"
                  >
                    {isSavingProduct ? 'Salvando...' : 'Salvar peça'}
                  </button>
                </div>
              </form>
            </section>
          ) : null}

          {/* ==============================================================
              ABA 2: LOJA & CAPA
             ============================================================== */}
          {activeView === 'settings' ? (
            <section className="space-y-6">
              <form
                onSubmit={handleSubmitSettings}
                noValidate
                className="space-y-4"
              >
                {/* Hero Cover Box */}
                <div className="rounded-[8px] bg-[#F3EFEA] border border-[#E6E0D6] p-4 space-y-3">
                  <div className="flex items-baseline justify-between">
                    <span className="text-[11.5px] uppercase tracking-[0.1em] text-[#5C574F] font-semibold">
                      Capa da Coleção (3:4 vertical)
                    </span>
                    <span className="text-[11.5px] text-[#8C857B]">
                      Salva ao enviar
                    </span>
                  </div>

                  <div className="w-full max-w-[210px] mx-auto aspect-[3/4] rounded-[6px] overflow-hidden bg-[#141414] border border-[#E6E0D6]">
                    {settingHeroImage && !heroPreviewFailed ? (
                      <img
                        src={settingHeroImage}
                        alt="Prévia da imagem de capa"
                        onError={() => setHeroPreviewFailed(true)}
                        className="w-full h-full object-cover object-top"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[12px] text-[#9A9185]">
                        Prévia da capa indisponível
                      </div>
                    )}
                  </div>

                  <label
                    className={`w-full py-2.5 px-4 rounded-[6px] bg-[#141414] hover:bg-[#262626] text-[#FAF9F7] text-[12.5px] font-medium uppercase tracking-[0.06em] inline-flex items-center justify-center gap-2 transition-colors ${
                      isUploadingHero
                        ? 'opacity-60 pointer-events-none'
                        : 'cursor-pointer'
                    }`}
                  >
                    <input
                      ref={heroFileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      disabled={isUploadingHero}
                      onChange={handleHeroFileUpload}
                      className="hidden"
                    />
                    <Upload className="w-4 h-4 text-[#C6A15B]" strokeWidth={1.9} />
                    <span>
                      {isUploadingHero
                        ? 'Enviando e salvando capa...'
                        : 'Trocar imagem da capa'}
                    </span>
                  </label>

                  <input
                    type="text"
                    value={settingHeroImage}
                    onChange={(event) => {
                      setSettingHeroImage(event.target.value);
                      setHeroPreviewFailed(false);
                    }}
                    placeholder="Ou cole a URL da imagem da capa..."
                    aria-label="URL da imagem da capa"
                    className="w-full rounded-[6px] bg-white border border-[#E6E0D6] focus:border-[#141414] focus:outline-none px-3 py-2 text-[13px] text-[#141414]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="setting-hero-title"
                    className="block text-[11.5px] uppercase tracking-[0.1em] text-[#5C574F] font-semibold mb-1.5"
                  >
                    Título da capa
                  </label>
                  <input
                    id="setting-hero-title"
                    type="text"
                    value={settingHeroTitle}
                    onChange={(event) => setSettingHeroTitle(event.target.value)}
                    placeholder="Do casual ao elegante"
                    className="w-full rounded-[6px] bg-white border border-[#E6E0D6] focus:border-[#141414] focus:outline-none px-3 py-2.5 text-[13.5px] text-[#141414]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="setting-hero-subtitle"
                    className="block text-[11.5px] uppercase tracking-[0.1em] text-[#5C574F] font-semibold mb-1.5"
                  >
                    Subtítulo / Slogan
                  </label>
                  <input
                    id="setting-hero-subtitle"
                    type="text"
                    value={settingHeroSubtitle}
                    onChange={(event) =>
                      setSettingHeroSubtitle(event.target.value)
                    }
                    placeholder="Moda feminina que valoriza seu corpo"
                    className="w-full rounded-[6px] bg-white border border-[#E6E0D6] focus:border-[#141414] focus:outline-none px-3 py-2.5 text-[13.5px] text-[#141414]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="setting-whatsapp"
                    className="block text-[11.5px] uppercase tracking-[0.1em] text-[#5C574F] font-semibold mb-1.5"
                  >
                    WhatsApp de pedidos (55 + DDD + número)
                  </label>
                  <input
                    id="setting-whatsapp"
                    type="tel"
                    value={settingWhatsapp}
                    onChange={(event) => setSettingWhatsapp(event.target.value)}
                    placeholder="5521964653147"
                    className="w-full rounded-[6px] bg-white border border-[#E6E0D6] focus:border-[#141414] focus:outline-none px-3 py-2.5 text-[13.5px] text-[#141414] tabular-nums"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSavingSettings}
                  className="w-full py-3 px-4 rounded-[6px] bg-[#141414] hover:bg-[#262626] disabled:bg-[#8C857B] text-[#FAF9F7] text-[13px] font-medium uppercase tracking-[0.06em] transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  {isSavingSettings ? 'Salvando...' : 'Salvar configurações'}
                </button>
              </form>

              {/* Sync & Backup Box */}
              <div className="rounded-[8px] bg-[#F3EFEA] border border-[#E6E0D6] p-4 space-y-3">
                <span className="inline-flex items-center rounded-full bg-[#141414] text-[#DEC38D] px-3 py-1 text-[11px] font-medium tracking-[0.02em]">
                  {isOnlineSynced
                    ? 'Conectado ao Supabase · Atualização imediata'
                    : 'Sincronizando com Supabase...'}
                </span>

                <h3
                  style={{ fontFamily: 'var(--font-serif)' }}
                  className="text-[19px] font-medium text-[#141414]"
                >
                  Sincronização &amp; Backup
                </h3>

                <p className="text-[13px] text-[#5C574F] leading-relaxed">
                  Todas as alterações de peças, fotos e estoques são salvas no
                  banco de dados em nuvem e já ficam visíveis para todas as
                  clientes na hora.
                </p>

                <button
                  type="button"
                  onClick={handleExportBackup}
                  className="w-full py-2.5 px-4 rounded-[6px] border border-[#D8D0C4] bg-white hover:bg-[#FAF9F7] text-[13px] font-medium text-[#141414] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4 text-[#B8934A]" strokeWidth={1.8} />
                  <span>Baixar backup do catálogo (.json)</span>
                </button>
              </div>
            </section>
          ) : null}
        </div>
      </aside>
    </div>
  );
}
