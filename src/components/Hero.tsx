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
      <div className="relative min-h-[500px] h-[72svh] max-h-[640px] sm:min-h-[540px] sm:h-[74vh] lg:h-[80vh] lg:max-h-[760px] flex flex-col justify-between">
        {/* Full-bleed Zara-style editorial campaign photography */}
        {showImage ? (
          <img
            src={imageUrl}
            alt="Editorial Maria Moleca — Moda feminina do casual ao elegante"
            fetchPriority="high"
            onError={() => setFailedImageUrl(imageUrl)}
            className="absolute inset-0 w-full h-full object-cover object-[72%_14%] sm:object-[68%_15%] lg:object-[center_18%] animate-hero-zoom"
          />
        ) : (
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_25%,_#2A2621_0%,_#141414_62%,_#0D0D0D_100%)]"
          />
        )}

        {/* Restrained editorial vignette — preserves crisp luminous photo */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0D0D0D]/82 via-[#0D0D0D]/22 to-[#0D0D0D]/25"
        />
        <div
          aria-hidden="true"
          className="hidden sm:block absolute inset-0 bg-gradient-to-r from-[#0D0D0D]/68 via-[#0D0D0D]/22 to-transparent"
        />

        {/* Top editorial hairline metadata */}
        <div className="relative z-10 max-w-6xl mx-auto w-full px-5 sm:px-8 pt-5 sm:pt-7 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="h-[1px] w-7 bg-[#C6A15B]/90"
            />
            <span className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#FAF9F7]/85">
              Nova Coleção · 26
            </span>
          </div>

          {isAdmin && onEditHeroClick ? (
            <button
              type="button"
              onClick={onEditHeroClick}
              className="inline-flex items-center gap-1.5 bg-[#141414]/75 hover:bg-[#141414] backdrop-blur-md border border-[#C6A15B]/60 text-[#DEC38D] hover:text-[#FAF9F7] px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.16em] transition-colors cursor-pointer"
            >
              <Pencil
                className="w-3 h-3 text-[#C6A15B]"
                strokeWidth={1.8}
              />
              <span>Editar capa</span>
            </button>
          ) : (
            <span className="text-[10px] font-normal uppercase tracking-[0.3em] text-[#FAF9F7]/70">
              Niterói · RJ
            </span>
          )}
        </div>

        {/* Bottom Zara-style architectural editorial block */}
        <div className="relative z-10 max-w-6xl mx-auto w-full px-5 sm:px-8 pb-8 sm:pb-12 lg:pb-14">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6">
            <div className="max-w-xl">
              <p className="text-[10px] sm:text-[10.5px] uppercase tracking-[0.32em] text-[#DEC38D] font-medium mb-3">
                Maria Moleca · Editorial
              </p>

              <h1
                style={{ fontFamily: 'var(--font-serif)' }}
                className="text-[38px] sm:text-[54px] lg:text-[64px] font-normal leading-[1.0] text-[#FAF9F7] tracking-[-0.02em]"
              >
                {title}
              </h1>

              <p className="mt-3.5 sm:mt-4 text-[13.5px] sm:text-[15px] text-[#FAF9F7]/85 font-light tracking-[0.025em] leading-relaxed max-w-[360px]">
                {subtitle}
              </p>

              <div className="mt-6 sm:mt-8 flex items-center gap-5">
                <button
                  type="button"
                  onClick={onExploreClick}
                  className="group inline-flex items-center gap-3 bg-[#FAF9F7] hover:bg-[#141414] text-[#141414] hover:text-[#FAF9F7] border border-[#FAF9F7] hover:border-[#C6A15B] active:scale-[0.99] text-[11px] sm:text-[11.5px] font-medium tracking-[0.26em] uppercase px-7 py-3.5 rounded-none transition-all duration-300 cursor-pointer"
                >
                  <span>Ver coleção</span>
                  <ArrowDown
                    className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-y-0.5"
                    strokeWidth={1.7}
                  />
                </button>
              </div>
            </div>

            {/* Minimalist vertical scroll hairline cue (desktop/tablet) */}
            <button
              type="button"
              onClick={onExploreClick}
              aria-label="Rolar para o catálogo"
              className="hidden sm:inline-flex flex-col items-center gap-3 text-[#FAF9F7]/70 hover:text-[#DEC38D] transition-colors pb-1 cursor-pointer"
            >
              <span className="text-[9.5px] uppercase tracking-[0.34em] [writing-mode:vertical-rl]">
                Explorar
              </span>
              <span
                aria-hidden="true"
                className="relative w-[1px] h-12 bg-[#FAF9F7]/25 overflow-hidden"
              >
                <span className="absolute top-0 left-0 w-full h-1/2 bg-[#C6A15B] animate-scroll-line" />
              </span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
