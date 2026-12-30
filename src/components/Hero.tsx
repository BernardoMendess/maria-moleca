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
      className="relative overflow-hidden bg-[#141414]"
    >
      <div className="relative min-h-[330px] sm:min-h-[400px] lg:min-h-[450px] flex items-end sm:items-center">
        {showImage ? (
          <img
            src={imageUrl}
            alt="Editorial Maria Moleca — Moda feminina do casual ao elegante"
            fetchPriority="high"
            onError={() => setFailedImageUrl(imageUrl)}
            className="absolute inset-0 w-full h-full object-cover object-[center_22%] opacity-80"
          />
        ) : null}

        {/* Editorial warm obsidian scrim for crisp readability */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#141414]/90 via-[#141414]/45 to-[#141414]/20 sm:bg-gradient-to-r sm:from-[#141414]/88 sm:via-[#141414]/52 sm:to-[#141414]/15"
        />

        {isAdmin && onEditHeroClick ? (
          <button
            type="button"
            onClick={onEditHeroClick}
            className="absolute top-4 right-4 sm:top-5 sm:right-6 z-20 inline-flex items-center gap-1.5 rounded-full bg-[#141414]/80 hover:bg-[#141414] backdrop-blur-md border border-[#C6A15B]/55 text-[#DEC38D] hover:text-[#FAF9F7] px-3.5 py-1.5 text-[12px] font-medium tracking-[0.04em] shadow-md transition-colors cursor-pointer"
          >
            <Pencil className="w-3.5 h-3.5 text-[#C6A15B]" strokeWidth={1.8} />
            <span>Editar capa</span>
          </button>
        ) : null}

        <div className="relative z-10 max-w-6xl mx-auto w-full px-5 sm:px-6 py-8 sm:py-12">
          <div className="max-w-md">
            <div className="inline-flex items-center gap-2 mb-3">
              <span className="h-[1px] w-6 bg-[#C6A15B]" aria-hidden="true" />
              <span className="text-[10.5px] sm:text-[11px] font-medium uppercase tracking-[0.24em] text-[#DEC38D]">
                Nova Coleção · Niterói
              </span>
            </div>

            <h1
              style={{ fontFamily: 'var(--font-serif)' }}
              className="text-[31px] sm:text-[42px] lg:text-[46px] font-medium leading-[1.1] text-[#FAF9F7] tracking-[-0.01em]"
            >
              {title}
            </h1>

            <p className="mt-2.5 sm:mt-3 text-[14.5px] sm:text-[16px] text-[#EDE6DC] font-light leading-relaxed max-w-[340px]">
              {subtitle}
            </p>

            <div className="mt-5 sm:mt-7">
              <button
                type="button"
                onClick={onExploreClick}
                className="inline-flex items-center gap-2.5 bg-[#B8934A] hover:bg-[#C6A15B] active:scale-[0.98] text-[#FAF9F7] text-[13.5px] font-medium tracking-[0.06em] uppercase px-6 py-3 rounded-[6px] transition-all shadow-sm cursor-pointer"
              >
                <span>Ver coleção</span>
                <ArrowDown className="w-4 h-4" strokeWidth={1.9} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
