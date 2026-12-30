import { useState, type KeyboardEvent } from 'react';
import { Plus } from 'lucide-react';
import type { Product } from '../types/catalog';
import { getColorTotalStock, getProductTotalStock } from '../utils/catalog';
import { formatBRL } from '../utils/format';

interface ProductCardProps {
  product: Product;
  onSelect: (product: Product, colorIndex?: number | null) => void;
}

export function ProductCard({ product, onSelect }: ProductCardProps) {
  const coverImage = product.images[0] || product.image || '';
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const allSoldOut = getProductTotalStock(product) <= 0;

  const handleCardKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onSelect(product, null);
    }
  };

  return (
    <article
      role="button"
      tabIndex={0}
      onClick={() => onSelect(product, null)}
      onKeyDown={handleCardKeyDown}
      aria-label={`Ver detalhes de ${product.name} — ${formatBRL(product.price)}${allSoldOut ? ' (Esgotado)' : ''}`}
      className="group flex flex-col min-w-0 h-full w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A15B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF9F7] rounded-[6px] cursor-pointer"
    >
      {/* Vertical 3:4 photograph */}
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[6px] bg-[#F3EFEA] border border-[#E6E0D6]/70">
        {coverImage && failedSrc !== coverImage ? (
          <img
            src={coverImage}
            alt={product.name}
            loading="lazy"
            decoding="async"
            onError={() => setFailedSrc(coverImage)}
            className={`w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.04] ${
              allSoldOut ? 'opacity-75 grayscale-[15%]' : ''
            }`}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-[11px] uppercase tracking-[0.14em] text-[#9C948A]">
            Sem foto
          </div>
        )}

        {allSoldOut ? (
          <span className="absolute top-2.5 left-2.5 bg-[#8F3D2E]/92 backdrop-blur-xs text-[#FAF9F7] text-[10px] font-medium uppercase tracking-[0.14em] px-2.5 py-1 rounded-[4px]">
            Esgotado
          </span>
        ) : product.tag ? (
          <span className="absolute top-2.5 left-2.5 bg-[#141414]/82 backdrop-blur-xs text-[#DEC38D] text-[10px] font-medium uppercase tracking-[0.14em] px-2.5 py-1 rounded-[4px]">
            {product.tag}
          </span>
        ) : null}

        <span
          aria-hidden="true"
          className="absolute bottom-2.5 right-2.5 w-8 h-8 rounded-full bg-[#FAF9F7]/92 backdrop-blur-xs text-[#141414] border border-[#E6E0D6] shadow-xs inline-flex items-center justify-center transition-all duration-200 group-hover:bg-[#141414] group-hover:text-[#FAF9F7] group-hover:border-[#141414]"
        >
          <Plus className="w-4 h-4" strokeWidth={1.8} />
        </span>
      </div>

      {/* Product metadata with clean spacing */}
      <div className="pt-3 px-0.5 flex flex-col flex-1">
        <h3 className="text-[13.5px] sm:text-[14.5px] font-normal text-[#141414] leading-snug line-clamp-2 group-hover:text-[#8E6F32] transition-colors">
          {product.name}
        </h3>

        <p className="mt-1 text-[14.5px] sm:text-[15.5px] font-semibold text-[#141414] tracking-[-0.01em] tabular-nums">
          {formatBRL(product.price)}
        </p>

        {/* Available color swatches (clicking opens modal on that color) */}
        <div
          className="mt-2 flex flex-wrap items-center gap-1.5"
          aria-label={`Cores disponíveis: ${product.colors.map((c) => c.name).join(', ')}`}
        >
          {product.colors.map((color, index) => {
            const colorSoldOut = getColorTotalStock(color) <= 0;
            return (
              <span
                key={`${color.name}-${index}`}
                title={`${color.name}${colorSoldOut ? ' (esgotada)' : ''}`}
                onClick={(event) => {
                  event.stopPropagation();
                  onSelect(product, index);
                }}
                style={{ backgroundColor: color.hex }}
                className={`relative w-3.5 h-3.5 rounded-full shrink-0 transition-transform hover:scale-125 ${
                  color.isLight
                    ? 'ring-1 ring-[#CFC6B8]'
                    : 'ring-1 ring-black/15'
                } ${colorSoldOut ? 'opacity-45 swatch-sold-out' : ''}`}
              />
            );
          })}
        </div>
      </div>
    </article>
  );
}
