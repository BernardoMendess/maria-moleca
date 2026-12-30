import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, ShoppingBag, X } from 'lucide-react';
import { ALL_SIZES } from '../config/store';
import type { CartItem, Product, ProductColor, Size } from '../types/catalog';
import {
  getColorTotalStock,
  getProductTotalStock,
  normalizeImages,
} from '../utils/catalog';
import { formatBRL } from '../utils/format';

interface ProductModalProps {
  product: Product | null;
  initialColorIndex?: number | null;
  cartItems: readonly CartItem[];
  onClose: () => void;
  onAddToCart: (product: Product, color: ProductColor, size: Size) => void;
}

export function ProductModal({
  product,
  initialColorIndex = null,
  cartItems,
  onClose,
  onAddToCart,
}: ProductModalProps) {
  const [selectedColorIndex, setSelectedColorIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState<Size | null>(null);
  const [sizeHint, setSizeHint] = useState<string>('');
  const [sizeAttention, setSizeAttention] = useState(false);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);

  const trackRef = useRef<HTMLDivElement | null>(null);
  const scrollRafRef = useRef<number | null>(null);

  const galleryImages = useMemo(() => {
    if (!product) return [];
    const base = normalizeImages(product.images, product.image);
    return base.length > 0 ? base : [''];
  }, [product]);

  useEffect(() => {
    if (!product) return;

    let startColorIndex = 0;
    if (
      typeof initialColorIndex === 'number' &&
      product.colors[initialColorIndex]
    ) {
      startColorIndex = initialColorIndex;
    } else {
      const firstAvailable = product.colors.findIndex(
        (color) => getColorTotalStock(color) > 0
      );
      startColorIndex = firstAvailable !== -1 ? firstAvailable : 0;
    }

    setSelectedColorIndex(startColorIndex);
    setSelectedSize(null);
    setSizeHint('');
    setSizeAttention(false);
    setActiveSlideIndex(0);

    if (trackRef.current) {
      trackRef.current.scrollLeft = 0;
    }
  }, [product, initialColorIndex]);

  useEffect(() => {
    if (!product) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      if (scrollRafRef.current !== null) {
        window.cancelAnimationFrame(scrollRafRef.current);
      }
    };
  }, [product, onClose]);

  if (!product) return null;

  const activeColor = product.colors[selectedColorIndex] ?? product.colors[0];
  const allSoldOut = getProductTotalStock(product) <= 0;
  const colorSoldOut = activeColor ? getColorTotalStock(activeColor) <= 0 : true;
  const hasMultiplePhotos = galleryImages.length > 1;
  const hasSoldOutSizes = activeColor
    ? ALL_SIZES.some((size) => (activeColor.stock[size] || 0) <= 0)
    : true;

  const goToSlide = (index: number) => {
    const total = galleryImages.length;
    if (total <= 1) return;
    const target = Math.max(0, Math.min(total - 1, index));
    setActiveSlideIndex(target);
    if (trackRef.current) {
      trackRef.current.scrollTo({
        left: target * trackRef.current.clientWidth,
        behavior: 'smooth',
      });
    }
  };

  const handleTrackScroll = () => {
    if (scrollRafRef.current !== null) return;
    scrollRafRef.current = window.requestAnimationFrame(() => {
      scrollRafRef.current = null;
      const track = trackRef.current;
      if (!track || track.clientWidth <= 0) return;
      const nextIdx = Math.round(track.scrollLeft / track.clientWidth);
      const safeIdx = Math.max(0, Math.min(galleryImages.length - 1, nextIdx));
      setActiveSlideIndex((prev) => (prev === safeIdx ? prev : safeIdx));
    });
  };

  const handleSelectColor = (index: number) => {
    setSelectedColorIndex(index);
    const nextColor = product.colors[index];
    setSizeAttention(false);

    if (nextColor?.image) {
      const imgIdx = galleryImages.indexOf(nextColor.image);
      if (imgIdx !== -1) {
        goToSlide(imgIdx);
      }
    }

    if (selectedSize) {
      const nextQty = Number(nextColor?.stock[selectedSize]) || 0;
      if (nextQty <= 0) {
        setSelectedSize(null);
        setSizeHint('');
      } else if (nextQty <= 2) {
        setSizeHint(
          nextQty === 1 ? 'Última unidade' : `Últimas ${nextQty} unidades`
        );
      } else {
        setSizeHint('');
      }
    } else {
      setSizeHint('');
    }
  };

  const handleSelectSize = (size: Size) => {
    const qty = Number(activeColor?.stock[size]) || 0;
    if (qty <= 0) return;
    setSelectedSize(size);
    setSizeAttention(false);
    if (qty <= 2) {
      setSizeHint(qty === 1 ? 'Última unidade' : `Últimas ${qty} unidades`);
    } else {
      setSizeHint('');
    }
  };

  const handleAdd = () => {
    if (!activeColor || allSoldOut || colorSoldOut) return;

    if (!selectedSize) {
      setSizeHint('Selecione um tamanho');
      setSizeAttention(true);
      return;
    }

    const availableStock = Number(activeColor.stock[selectedSize]) || 0;
    const inBag = cartItems
      .filter(
        (item) =>
          item.productId === product.id &&
          item.colorName === activeColor.name &&
          item.size === selectedSize
      )
      .reduce((sum, item) => sum + item.quantity, 0);

    if (inBag >= availableStock) {
      setSizeHint(
        availableStock <= 0
          ? 'Tamanho esgotado nesta cor'
          : `Estoque máximo em ${activeColor.name} (${selectedSize}): ${availableStock} un.`
      );
      setSizeAttention(true);
      return;
    }

    onAddToCart(product, activeColor, selectedSize);
    onClose();
  };

  const ctaDisabled = allSoldOut || colorSoldOut;
  const ctaLabel = allSoldOut
    ? 'Peça esgotada'
    : colorSoldOut
      ? 'Cor esgotada'
      : 'Adicionar à sacola';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center"
    >
      {/* Backdrop */}
      <div
        onClick={onClose}
        aria-hidden="true"
        className="fixed inset-0 bg-[#141414]/65 backdrop-blur-[2px] animate-fade-in"
      />

      {/* Bottom sheet on mobile, centered 2-column modal on desktop */}
      <div className="relative z-10 w-full md:w-[820px] md:max-w-[92vw] max-h-[92dvh] md:max-h-[88dvh] bg-[#FAF9F7] rounded-t-[20px] md:rounded-[10px] shadow-2xl flex flex-col overflow-hidden animate-sheet-up">
        {/* Mobile grab handle */}
        <div className="md:hidden pt-2.5 pb-1 flex justify-center shrink-0">
          <span
            aria-hidden="true"
            className="w-10 h-1 rounded-full bg-[#D8D0C5]"
          />
        </div>

        {/* Floating Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar detalhes da peça"
          className="absolute top-3.5 right-3.5 z-20 w-9 h-9 rounded-full bg-[#FAF9F7]/92 hover:bg-[#141414] text-[#141414] hover:text-[#FAF9F7] border border-[#E6E0D6] inline-flex items-center justify-center transition-colors shadow-xs cursor-pointer"
        >
          <X className="w-4 h-4" strokeWidth={1.9} />
        </button>

        {/* Scrollable Content */}
        <div className="overflow-y-auto flex-1 md:grid md:grid-cols-[1fr_1.05fr]">
          {/* Product Gallery (up to 5 photos, 3:4 vertical) */}
          <div className="px-4 pt-1.5 pb-3 md:p-5 md:bg-[#F3EFEA]/65 flex flex-col items-center justify-start gap-2.5">
            <div className="relative w-full max-w-[260px] sm:max-w-[300px] md:max-w-none aspect-[3/4] overflow-hidden rounded-[6px] bg-[#F3EFEA] border border-[#E6E0D6]/80">
              <div
                ref={trackRef}
                onScroll={handleTrackScroll}
                className="flex w-full h-full overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar"
              >
                {galleryImages.map((src, index) => (
                  <div
                    key={`${src}-${index}`}
                    className="flex-[0_0_100%] w-full h-full snap-start snap-always bg-[#F3EFEA]"
                  >
                    {src ? (
                      <img
                        src={src}
                        alt={`${product.name} — foto ${index + 1}`}
                        className="w-full h-full object-cover object-top"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[11px] uppercase tracking-[0.14em] text-[#9C948A]">
                        Sem foto
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {allSoldOut ? (
                <span className="absolute top-3 left-3 z-10 bg-[#8F3D2E]/92 text-[#FAF9F7] text-[10px] font-medium uppercase tracking-[0.14em] px-2.5 py-1 rounded-[4px]">
                  Esgotado
                </span>
              ) : product.tag ? (
                <span className="absolute top-3 left-3 z-10 bg-[#141414]/84 text-[#DEC38D] text-[10px] font-medium uppercase tracking-[0.14em] px-2.5 py-1 rounded-[4px]">
                  {product.tag}
                </span>
              ) : null}

              {hasMultiplePhotos ? (
                <>
                  <button
                    type="button"
                    onClick={() => goToSlide(activeSlideIndex - 1)}
                    disabled={activeSlideIndex === 0}
                    aria-label="Foto anterior"
                    className="absolute left-2.5 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-[#FAF9F7]/90 hover:bg-[#FAF9F7] text-[#141414] border border-[#E6E0D6] shadow-xs inline-flex items-center justify-center transition-opacity disabled:opacity-35 cursor-pointer disabled:cursor-default"
                  >
                    <ChevronLeft className="w-4 h-4" strokeWidth={2} />
                  </button>

                  <button
                    type="button"
                    onClick={() => goToSlide(activeSlideIndex + 1)}
                    disabled={activeSlideIndex === galleryImages.length - 1}
                    aria-label="Próxima foto"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-[#FAF9F7]/90 hover:bg-[#FAF9F7] text-[#141414] border border-[#E6E0D6] shadow-xs inline-flex items-center justify-center transition-opacity disabled:opacity-35 cursor-pointer disabled:cursor-default"
                  >
                    <ChevronRight className="w-4 h-4" strokeWidth={2} />
                  </button>

                  <span className="absolute right-2.5 bottom-2.5 z-10 px-2.5 py-0.5 rounded-full bg-[#141414]/75 backdrop-blur-xs text-[#FAF9F7] text-[11px] font-medium tabular-nums">
                    {activeSlideIndex + 1} / {galleryImages.length}
                  </span>
                </>
              ) : null}
            </div>

            {hasMultiplePhotos ? (
              <div
                aria-label="Miniaturas das fotos"
                className="w-full max-w-[260px] sm:max-w-[300px] md:max-w-none grid grid-cols-5 gap-1.5"
              >
                {galleryImages.map((src, index) => {
                  const isActive = index === activeSlideIndex;
                  return (
                    <button
                      key={`thumb-${src}-${index}`}
                      type="button"
                      onClick={() => goToSlide(index)}
                      aria-label={`Ver foto ${index + 1}`}
                      className={`aspect-[3/4] w-full overflow-hidden rounded-[4px] border-2 bg-[#F3EFEA] transition-all cursor-pointer ${
                        isActive
                          ? 'border-[#141414] opacity-100'
                          : 'border-transparent opacity-60 hover:opacity-90'
                      }`}
                    >
                      <img
                        src={src}
                        alt=""
                        className="w-full h-full object-cover object-top"
                      />
                    </button>
                  );
                })}
              </div>
            ) : null}
          </div>

          {/* Product Details & Selectors */}
          <div className="px-5 pb-6 md:py-7 md:px-7 flex flex-col justify-between">
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#B8934A] font-medium">
                {product.categoryLabel}
              </p>

              <h2
                id="product-modal-title"
                style={{ fontFamily: 'var(--font-serif)' }}
                className="mt-1.5 text-[23px] sm:text-[26px] font-medium leading-[1.2] text-[#141414] pr-6"
              >
                {product.name}
              </h2>

              <p className="mt-2 text-[21px] font-semibold text-[#141414] tracking-[-0.015em] tabular-nums">
                {formatBRL(product.price)}
              </p>

              {product.description ? (
                <p className="mt-3.5 text-[14px] leading-relaxed text-[#5C574F]">
                  {product.description}
                </p>
              ) : null}

              {product.details ? (
                <div className="mt-3.5 rounded-[6px] bg-[#F3EFEA] border border-[#E6E0D6] px-3.5 py-2.5 text-[12.5px] text-[#5C574F] leading-snug">
                  {product.details}
                </div>
              ) : null}

              {/* Color Selector */}
              <div className="mt-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[12px] uppercase tracking-[0.14em] text-[#7A7368] font-medium">
                    Cor
                  </span>
                  <span className="text-[13px] font-medium text-[#141414]">
                    {activeColor
                      ? colorSoldOut
                        ? `${activeColor.name} · Esgotada`
                        : activeColor.name
                      : ''}
                  </span>
                </div>

                <div
                  className="mt-2.5 flex flex-wrap items-center gap-2.5"
                  role="radiogroup"
                  aria-label="Escolher cor"
                >
                  {product.colors.map((color, index) => {
                    const isSelected = index === selectedColorIndex;
                    const isColorSoldOut = getColorTotalStock(color) <= 0;
                    return (
                      <button
                        key={`${color.name}-${index}`}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        aria-label={`${color.name}${isColorSoldOut ? ' — esgotada' : ''}`}
                        title={
                          isColorSoldOut
                            ? `${color.name} (esgotada)`
                            : color.name
                        }
                        onClick={() => handleSelectColor(index)}
                        className={`inline-flex items-center gap-2 rounded-full pl-1.5 pr-3 py-1.5 border text-[12.5px] transition-all cursor-pointer ${
                          isSelected
                            ? 'border-[#141414] bg-[#F3EFEA] text-[#141414] font-medium shadow-2xs'
                            : 'border-[#E6E0D6] bg-white text-[#5C574F] hover:border-[#C6A15B]'
                        } ${isColorSoldOut ? 'opacity-65' : ''}`}
                      >
                        <span
                          style={{ backgroundColor: color.hex }}
                          className={`relative w-5 h-5 rounded-full inline-flex items-center justify-center shrink-0 ${
                            color.isLight
                              ? 'ring-1 ring-[#C9C0B3]'
                              : 'ring-1 ring-black/10'
                          } ${isColorSoldOut ? 'swatch-sold-out' : ''}`}
                        >
                          {isSelected && !isColorSoldOut ? (
                            <Check
                              className={`w-3 h-3 ${
                                color.isLight ? 'text-[#141414]' : 'text-white'
                              }`}
                              strokeWidth={2.6}
                            />
                          ) : null}
                        </span>
                        <span className={isColorSoldOut ? 'line-through' : ''}>
                          {color.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Size Selector (P, M, G, GG with per-color stock state) */}
              <div className="mt-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[12px] uppercase tracking-[0.14em] text-[#7A7368] font-medium">
                    Tamanho
                  </span>
                  <span
                    className={`text-[12.5px] font-medium text-right ${
                      sizeAttention || sizeHint.startsWith('Última')
                        ? 'text-[#A84A32]'
                        : selectedSize
                          ? 'text-[#141414]'
                          : 'text-[#8C857B]'
                    }`}
                  >
                    {sizeHint
                      ? sizeHint
                      : selectedSize
                        ? `Selecionado: ${selectedSize}`
                        : 'Escolha P, M, G ou GG'}
                  </span>
                </div>

                <div
                  className={`mt-2.5 grid grid-cols-4 gap-2 rounded-[6px] transition-all ${
                    sizeAttention ? 'ring-1 ring-[#A84A32]/50 p-1 -m-1' : ''
                  }`}
                  role="radiogroup"
                  aria-label="Escolher tamanho"
                >
                  {ALL_SIZES.map((size) => {
                    const stock = Number(activeColor?.stock[size]) || 0;
                    const isAvailable = stock > 0;
                    const isSelected = selectedSize === size && isAvailable;

                    return (
                      <button
                        key={size}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        disabled={!isAvailable}
                        aria-label={
                          isAvailable
                            ? `Tamanho ${size}`
                            : `Tamanho ${size} — esgotado`
                        }
                        onClick={() => handleSelectSize(size)}
                        className={`relative h-12 rounded-[6px] border flex flex-col items-center justify-center transition-all ${
                          !isAvailable
                            ? 'bg-[#F3EFEA]/80 border-[#E6E0D6] text-[#AFA79D] cursor-not-allowed size-sold-out-line'
                            : isSelected
                              ? 'bg-[#141414] border-[#141414] text-[#FAF9F7] shadow-xs cursor-pointer'
                              : 'bg-white border-[#E6E0D6] text-[#141414] hover:border-[#141414] cursor-pointer'
                        }`}
                      >
                        <span className="text-[14px] font-semibold leading-none">
                          {size}
                        </span>
                        {!isAvailable ? (
                          <span className="mt-1 text-[9px] uppercase tracking-[0.06em] leading-none text-[#9B9389]">
                            Esgotado
                          </span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>

                {hasSoldOutSizes ? (
                  <p className="mt-2 text-[11.5px] text-[#8C857B]">
                    Tamanhos marcados estão temporariamente esgotados nesta cor.
                  </p>
                ) : null}
              </div>
            </div>

            {/* Desktop inline CTA */}
            <div className="hidden md:block mt-6 pt-5 border-t border-[#E6E0D6]">
              <button
                type="button"
                disabled={ctaDisabled}
                onClick={handleAdd}
                className="w-full py-3.5 px-5 rounded-[6px] bg-[#141414] hover:bg-[#262626] active:scale-[0.99] disabled:bg-[#8C857B] disabled:cursor-not-allowed text-[#FAF9F7] text-[14px] font-medium tracking-[0.06em] uppercase inline-flex items-center justify-center gap-2.5 transition-all cursor-pointer"
              >
                <ShoppingBag
                  className="w-4 h-4 text-[#C6A15B]"
                  strokeWidth={1.85}
                />
                <span>{ctaLabel}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Mobile sticky CTA footer */}
        <div className="md:hidden shrink-0 px-5 py-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))] bg-[#FAF9F7] border-t border-[#E6E0D6]">
          <button
            type="button"
            disabled={ctaDisabled}
            onClick={handleAdd}
            className="w-full py-3.5 px-5 rounded-[6px] bg-[#141414] hover:bg-[#262626] active:scale-[0.99] disabled:bg-[#8C857B] disabled:cursor-not-allowed text-[#FAF9F7] text-[13.5px] font-medium tracking-[0.06em] uppercase inline-flex items-center justify-center gap-2.5 transition-all cursor-pointer"
          >
            <ShoppingBag
              className="w-4 h-4 text-[#C6A15B]"
              strokeWidth={1.85}
            />
            <span>
              {ctaDisabled
                ? ctaLabel
                : `${ctaLabel} · ${formatBRL(product.price)}`}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
