import { useState } from 'react';
import { ArrowDown, Pencil } from 'lucide-react';

interface HeroProps {
  imageUrl: string;
  title: string;
  subtitle: string;
  isAdmin?: boolean;
  onExploreClick: () => void;
  onEditHeroClick?: () => void;
}

export function Hero({
  imageUrl,
  title,
  subtitle,
  isAdmin = false,
  onExploreClick,
  onEditHeroClick,
}: HeroProps) {
  const [failedImageUrl, setFailedImageUrl] = useState<string | null>(null);
  const showImage = Boolean(imageUrl) && failedImageUrl !== imageUrl;

  return (
    <section
      aria-label="Destaque da coleção Maria Moleca"
      className="relative w-full overflow-hidden bg-[#121212]"
    >
      {/* MOBILE: Native full-bleed 3:4 vertical editorial poster */}
      <div className="md:hidden relative w-full aspect-[3/4] max-h-[82svh] flex flex-col justify-between overflow-hidden bg-[#121212]">
        {showImage ? (
          <img
            src={imageUrl}
            alt="Editorial Maria Moleca — Moda feminina do casual ao elegante"
            fetchPriority="high"
            onError={() => setFailedImageUrl(imageUrl)}
            className="absolute inset-0 w-full h-full object-cover object-top animate-hero-zoom"
          />
        ) : (
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_25%,_#2A2621_0%,_#141414_65%,_#0D0D0D_100%)]"
          />
        )}

        {/* Feather-soft top and bottom editorial scrims — preserves full 3:4 photo clarity */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#0D0D0D]/55 to-transparent"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-[56%] bg-gradient-to-t from-[#0D0D0D]/88 via-[#0D0D0D]/42 to-transparent"
        />

        {/* Top hairline metadata */}
        <div className="relative z-10 w-full px-5 pt-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="h-[1px] w-6 bg-[#C6A15B]/90"
            />
            <span className="text-[9.5px] font-medium uppercase tracking-[0.3em] text-[#FAF9F7]/90">
              Nova Coleção · 26
            </span>
          </div>

          {isAdmin && onEditHeroClick ? (
            <button
              type="button"
              onClick={onEditHeroClick}
              className="inline-flex items-center gap-1.5 bg-[#141414]/78 hover:bg-[#141414] backdrop-blur-md border border-[#C6A15B]/60 text-[#DEC38D] hover:text-[#FAF9F7] px-3 py-1.5 text-[10.5px] font-medium uppercase tracking-[0.14em] transition-colors cursor-pointer"
            >
              <Pencil className="w-3 h-3 text-[#C6A15B]" strokeWidth={1.8} />
              <span>Editar capa</span>
            </button>
          ) : (
            <span className="text-[9.5px] font-normal uppercase tracking-[0.3em] text-[#FAF9F7]/75">
              Niterói · RJ
            </span>
          )}
        </div>

        {/* Bottom Zara editorial block */}
        <div className="relative z-10 w-full px-5 pb-7">
          <p className="text-[9.5px] uppercase tracking-[0.32em] text-[#DEC38D] font-medium mb-2.5">
            Maria Moleca · Editorial
          </p>

          <h1
            style={{ fontFamily: 'var(--font-serif)' }}
            className="text-[36px] font-normal leading-[1.0] text-[#FAF9F7] tracking-[-0.02em]"
          >
            {title}
          </h1>

          <p className="mt-3 text-[13.5px] text-[#FAF9F7]/86 font-light tracking-[0.02em] leading-relaxed max-w-[310px]">
            {subtitle}
          </p>

          <div className="mt-5">
            <button
              type="button"
              onClick={onExploreClick}
              className="group inline-flex items-center gap-3 bg-[#FAF9F7] hover:bg-[#141414] text-[#141414] hover:text-[#FAF9F7] border border-[#FAF9F7] hover:border-[#C6A15B] active:scale-[0.99] text-[11px] font-medium tracking-[0.26em] uppercase px-6 py-3 rounded-none transition-all duration-300 cursor-pointer"
            >
              <span>Ver coleção</span>
              <ArrowDown
                className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-y-0.5"
                strokeWidth={1.7}
              />
            </button>
          </div>
        </div>
      </div>

      {/* DESKTOP / TABLET: Zara Studio Split Editorial Layout with uncropped 3:4 portrait */}
      <div className="hidden md:block relative w-full bg-[#121212]">
        <div className="max-w-6xl mx-auto px-6 lg:px-8 py-9 lg:py-12 grid md:grid-cols-[1fr_minmax(0,360px)] lg:grid-cols-[1fr_minmax(0,430px)] items-center gap-10 lg:gap-16">
          {/* Left architectural editorial column */}
          <div className="flex flex-col justify-between min-h-[460px] lg:min-h-[540px] py-2">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="h-[1px] w-8 bg-[#C6A15B]"
                />
                <span className="text-[10.5px] font-medium uppercase tracking-[0.32em] text-[#FAF9F7]/80">
                  Nova Coleção · 26
                </span>
              </div>
              <span className="text-[10px] uppercase tracking-[0.3em] text-[#FAF9F7]/50">
                Niterói · RJ
              </span>
            </div>

            <div className="my-auto py-8">
              <p className="text-[10.5px] uppercase tracking-[0.34em] text-[#DEC38D] font-medium mb-4">
                Maria Moleca · Editorial
              </p>

              <h1
                style={{ fontFamily: 'var(--font-serif)' }}
                className="text-[46px] lg:text-[62px] font-normal leading-[0.98] text-[#FAF9F7] tracking-[-0.02em]"
              >
                {title}
              </h1>

              <p className="mt-5 text-[15px] lg:text-[16px] text-[#FAF9F7]/78 font-light tracking-[0.025em] leading-relaxed max-w-[400px]">
                {subtitle}
              </p>

              <div className="mt-8 lg:mt-10 flex items-center gap-6">
                <button
                  type="button"
                  onClick={onExploreClick}
                  className="group inline-flex items-center gap-3 bg-[#FAF9F7] hover:bg-transparent text-[#141414] hover:text-[#FAF9F7] border border-[#FAF9F7] hover:border-[#C6A15B] active:scale-[0.99] text-[11.5px] font-medium tracking-[0.26em] uppercase px-8 py-4 rounded-none transition-all duration-300 cursor-pointer"
                >
                  <span>Ver coleção</span>
                  <ArrowDown
                    className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-y-0.5"
                    strokeWidth={1.7}
                  />
                </button>
              </div>
            </div>

            <div className="pt-5 border-t border-white/10 flex items-center justify-between gap-4">
              <span className="text-[10px] uppercase tracking-[0.28em] text-[#9A9185]">
                Lookbook Oficial · @mariamolecaoficial
              </span>
              <button
                type="button"
                onClick={onExploreClick}
                aria-label="Rolar para o catálogo"
                className="inline-flex items-center gap-2.5 text-[10px] uppercase tracking-[0.3em] text-[#DEC38D]/85 hover:text-[#FAF9F7] transition-colors cursor-pointer"
              >
                <span>Explorar</span>
                <span
                  aria-hidden="true"
                  className="relative w-8 h-[1px] bg-[#FAF9F7]/25 overflow-hidden"
                >
                  <span className="absolute inset-y-0 left-0 w-1/2 bg-[#C6A15B]" />
                </span>
              </button>
            </div>
          </div>

          {/* Right uncropped native 3:4 vertical portrait frame */}
          <div className="relative w-full aspect-[3/4] overflow-hidden bg-[#1A1816] border border-[#C6A15B]/22 shadow-2xl">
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
                className="w-full h-full bg-[radial-gradient(ellipse_at_50%_25%,_#2A2621_0%,_#141414_65%,_#0D0D0D_100%)]"
              />
            )}

            {isAdmin && onEditHeroClick ? (
              <button
                type="button"
                onClick={onEditHeroClick}
                className="absolute top-3.5 right-3.5 z-20 inline-flex items-center gap-1.5 bg-[#141414]/82 hover:bg-[#141414] backdrop-blur-md border border-[#C6A15B]/60 text-[#DEC38D] hover:text-[#FAF9F7] px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.14em] transition-colors cursor-pointer"
              >
                <Pencil className="w-3 h-3 text-[#C6A15B]" strokeWidth={1.8} />
                <span>Editar capa</span>
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
