import { useState } from 'react';
import { ArrowDown, ArrowUpRight, Pencil } from 'lucide-react';
import type { Product } from '../types/catalog';
import { formatBRL } from '../utils/format';

interface HeroProps {
  imageUrl: string;
  title: string;
  subtitle: string;
  companionProduct?: Product | null;
  isAdmin?: boolean;
  onExploreClick: () => void;
  onSelectProduct?: (product: Product) => void;
  onEditHeroClick?: () => void;
}

export function Hero({
  imageUrl,
  title,
  subtitle,
  companionProduct = null,
  isAdmin = false,
  onExploreClick,
  onSelectProduct,
  onEditHeroClick,
}: HeroProps) {
  const [failedImageUrl, setFailedImageUrl] = useState<string | null>(null);
  const [failedCompanionUrl, setFailedCompanionUrl] = useState<string | null>(
    null
  );

  const showImage = Boolean(imageUrl) && failedImageUrl !== imageUrl;
  const companionImage =
    companionProduct?.images[0] || companionProduct?.image || '';
  const showCompanion =
    Boolean(companionProduct) &&
    Boolean(companionImage) &&
    failedCompanionUrl !== companionImage;

  return (
    <section
      aria-label="Destaque da coleção Maria Moleca"
      className="relative w-full overflow-hidden bg-[#FAF9F7] border-b border-[#E6E0D6]/85"
    >
      {/* =====================================================================
          MOBILE (< md): Clean full-bleed 3:4 vertical portrait + light Zara editorial strip
          ===================================================================== */}
      <div className="md:hidden">
        <div className="relative w-full aspect-[3/4] overflow-hidden bg-[#F3EFEA]">
          {showImage ? (
            <img
              src={imageUrl}
              alt="Editorial Maria Moleca — Moda feminina do casual ao elegante"
              fetchPriority="high"
              onError={() => setFailedImageUrl(imageUrl)}
              className="w-full h-full object-cover object-top animate-hero-zoom"
            />
          ) : (
            <div
              aria-hidden="true"
              className="w-full h-full bg-[#F3EFEA]"
            />
          )}

          {/* Subtle top micro-badge (leaves entire photo radiant & un-muddied) */}
          <div className="absolute inset-x-0 top-0 p-3.5 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 bg-[#FAF9F7]/86 backdrop-blur-md text-[#141414] border border-[#E6E0D6]/80 px-3 py-1 text-[9.5px] font-medium uppercase tracking-[0.26em]">
              <span
                aria-hidden="true"
                className="w-1.5 h-1.5 rounded-full bg-[#C6A15B]"
              />
              Nova Coleção
            </span>

            {isAdmin && onEditHeroClick ? (
              <button
                type="button"
                onClick={onEditHeroClick}
                className="inline-flex items-center gap-1.5 bg-[#141414]/84 hover:bg-[#141414] backdrop-blur-md text-[#FAF9F7] border border-[#C6A15B]/50 px-3 py-1.5 text-[10.5px] font-medium uppercase tracking-[0.14em] transition-colors cursor-pointer"
              >
                <Pencil className="w-3 h-3 text-[#C6A15B]" strokeWidth={1.8} />
                <span>Editar capa</span>
              </button>
            ) : null}
          </div>
        </div>

        {/* Clean off-white Zara typography band below the 3:4 photo */}
        <div className="px-5 pt-5 pb-6 bg-[#FAF9F7]">
          <div className="flex items-center justify-between gap-3">
            <p className="text-[10px] uppercase tracking-[0.28em] text-[#B8934A] font-medium">
              Maria Moleca · Editorial
            </p>
            <span className="text-[10px] uppercase tracking-[0.24em] text-[#8C857B]">
              Niterói
            </span>
          </div>

          <h1
            style={{ fontFamily: 'var(--font-serif)' }}
            className="mt-2 text-[31px] font-normal leading-[1.06] text-[#141414] tracking-[-0.02em]"
          >
            {title}
          </h1>

          <p className="mt-2 text-[13.5px] text-[#5C574F] font-normal leading-relaxed">
            {subtitle}
          </p>

          <div className="mt-4">
            <button
              type="button"
              onClick={onExploreClick}
              className="group w-full inline-flex items-center justify-center gap-2.5 bg-[#141414] hover:bg-[#262626] active:scale-[0.99] text-[#FAF9F7] text-[11px] font-medium tracking-[0.26em] uppercase px-6 py-3.5 rounded-none transition-all cursor-pointer"
            >
              <span>Ver coleção</span>
              <ArrowDown
                className="w-3.5 h-3.5 text-[#C6A15B] transition-transform duration-300 group-hover:translate-y-0.5"
                strokeWidth={1.8}
              />
            </button>
          </div>
        </div>
      </div>

      {/* =====================================================================
          DESKTOP / TABLET (>= md): Bright Zara Editorial Lookbook Spread (3:4 vertical)
          ===================================================================== */}
      <div className="hidden md:block bg-gradient-to-b from-[#F5F2EC] to-[#FAF9F7]">
        <div
          className={`max-w-[1320px] mx-auto px-6 lg:px-10 py-8 lg:py-11 grid items-center gap-8 lg:gap-12 ${
            showCompanion
              ? 'md:grid-cols-[minmax(0,340px)_1fr] lg:grid-cols-[minmax(0,400px)_1fr]'
              : 'md:grid-cols-[1fr_minmax(0,400px)] lg:grid-cols-[1fr_minmax(0,440px)]'
          }`}
        >
          {/* Left Editorial Typography Column */}
          <div className="flex flex-col justify-between self-stretch py-2 lg:py-4">
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="h-[1px] w-7 bg-[#C6A15B]"
              />
              <span className="text-[10.5px] font-medium uppercase tracking-[0.3em] text-[#7A7368]">
                Nova Coleção · 26
              </span>
            </div>

            <div className="my-auto py-8">
              <p className="text-[10.5px] uppercase tracking-[0.3em] text-[#B8934A] font-medium mb-3.5">
                Maria Moleca · Editorial
              </p>

              <h1
                style={{ fontFamily: 'var(--font-serif)' }}
                className="text-[44px] lg:text-[58px] font-normal leading-[0.98] text-[#141414] tracking-[-0.025em]"
              >
                {title}
              </h1>

              <p className="mt-4 lg:mt-5 text-[14.5px] lg:text-[15.5px] text-[#5C574F] font-light leading-relaxed max-w-[350px]">
                {subtitle}
              </p>

              <div className="mt-7 lg:mt-9 flex items-center gap-5">
                <button
                  type="button"
                  onClick={onExploreClick}
                  className="group inline-flex items-center gap-3 bg-[#141414] hover:bg-[#2A2825] active:scale-[0.99] text-[#FAF9F7] text-[11px] font-medium tracking-[0.26em] uppercase px-8 py-4 rounded-none transition-all duration-300 cursor-pointer"
                >
                  <span>Ver coleção</span>
                  <ArrowDown
                    className="w-3.5 h-3.5 text-[#C6A15B] transition-transform duration-300 group-hover:translate-y-0.5"
                    strokeWidth={1.8}
                  />
                </button>
              </div>
            </div>

            <div className="pt-4 border-t border-[#E6E0D6] flex items-center justify-between text-[10px] uppercase tracking-[0.26em] text-[#8C857B]">
              <span>Niterói · RJ</span>
              <span>@mariamolecaoficial</span>
            </div>
          </div>

          {/* Right Native 3:4 Vertical Editorial Lookbook */}
          <div
            className={
              showCompanion
                ? 'grid grid-cols-2 gap-3.5 lg:gap-5 items-start'
                : 'w-full'
            }
          >
            {/* Primary 3:4 Cover Photo */}
            <div className="flex flex-col">
              <div className="relative w-full aspect-[3/4] overflow-hidden bg-[#ECE7DF]">
                {showImage ? (
                  <img
                    src={imageUrl}
                    alt="Editorial Maria Moleca — Moda feminina do casual ao elegante"
                    fetchPriority="high"
                    onError={() => setFailedImageUrl(imageUrl)}
                    className="w-full h-full object-cover object-top animate-hero-zoom"
                  />
                ) : (
                  <div
                    aria-hidden="true"
                    className="w-full h-full bg-[#ECE7DF]"
                  />
                )}

                {isAdmin && onEditHeroClick ? (
                  <button
                    type="button"
                    onClick={onEditHeroClick}
                    className="absolute top-3 right-3 z-20 inline-flex items-center gap-1.5 bg-[#141414]/82 hover:bg-[#141414] backdrop-blur-md text-[#FAF9F7] border border-[#C6A15B]/50 px-3 py-1.5 text-[10.5px] font-medium uppercase tracking-[0.14em] transition-colors cursor-pointer"
                  >
                    <Pencil
                      className="w-3 h-3 text-[#C6A15B]"
                      strokeWidth={1.8}
                    />
                    <span>Editar capa</span>
                  </button>
                ) : null}
              </div>

              <div className="mt-2.5 flex items-center justify-between text-[10px] uppercase tracking-[0.22em] text-[#8C857B]">
                <span>01 · Capa</span>
                <span>Coleção Atual</span>
              </div>
            </div>

            {/* Companion 3:4 Lookbook Frame (Zara 2-up editorial spread) */}
            {showCompanion && companionProduct ? (
              <div className="flex flex-col">
                <button
                  type="button"
                  onClick={() => onSelectProduct?.(companionProduct)}
                  aria-label={`Ver destaque ${companionProduct.name}`}
                  className="group relative w-full aspect-[3/4] overflow-hidden bg-[#ECE7DF] text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A15B]"
                >
                  <img
                    src={companionImage}
                    alt={companionProduct.name}
                    onError={() => setFailedCompanionUrl(companionImage)}
                    className="w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />

                  <span className="absolute bottom-3 left-3 right-3 bg-[#FAF9F7]/92 backdrop-blur-sm border border-[#E6E0D6]/80 px-3.5 py-2.5 flex items-center justify-between gap-2 transition-colors group-hover:bg-[#141414] group-hover:border-[#141414]">
                    <span className="min-w-0">
                      <span className="block text-[12px] font-medium text-[#141414] group-hover:text-[#FAF9F7] truncate transition-colors">
                        {companionProduct.name}
                      </span>
                      <span className="block text-[11.5px] font-semibold text-[#5C574F] group-hover:text-[#DEC38D] tabular-nums transition-colors">
                        {formatBRL(companionProduct.price)}
                      </span>
                    </span>
                    <ArrowUpRight
                      className="w-4 h-4 text-[#141414] group-hover:text-[#C6A15B] shrink-0 transition-colors"
                      strokeWidth={1.7}
                    />
                  </span>
                </button>

                <div className="mt-2.5 flex items-center justify-between text-[10px] uppercase tracking-[0.22em] text-[#8C857B]">
                  <span>02 · Destaque</span>
                  <span>Ver peça</span>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
