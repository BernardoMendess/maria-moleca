import { Instagram, ShoppingBag } from 'lucide-react';
import { STORE_INFO } from '../config/store';
import { BrandMark } from './BrandMark';

interface HeaderProps {
  itemCount: number;
  onOpenCart: () => void;
}

export function Header({ itemCount, onOpenCart }: HeaderProps) {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#141414]/98 backdrop-blur-md border-b border-[#C6A15B]/20">
      <div className="max-w-6xl mx-auto w-full px-3 sm:px-6 h-[68px] sm:h-[76px] grid grid-cols-[44px_minmax(0,1fr)_44px] items-center">
        <a
          href={STORE_INFO.instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Instagram ${STORE_INFO.instagramHandle}`}
          className="w-10 h-10 inline-flex items-center justify-center rounded-full text-[#C6A15B]/85 hover:text-[#DEC38D] hover:bg-white/5 transition-colors"
        >
          <Instagram className="w-[19px] h-[19px]" strokeWidth={1.65} />
        </a>

        <div className="flex justify-center">
          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Voltar ao topo — Maria Moleca"
            className="focus:outline-none focus-visible:ring-1 focus-visible:ring-[#C6A15B] rounded-sm py-1 px-2 cursor-pointer"
          >
            <BrandMark size="header" />
          </button>
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={
              itemCount > 0
                ? `Abrir sacola com ${itemCount} ${itemCount === 1 ? 'peça' : 'peças'}`
                : 'Abrir sacola vazia'
            }
            className="relative w-10 h-10 inline-flex items-center justify-center rounded-full text-[#FAF9F7] hover:text-[#C6A15B] hover:bg-white/5 transition-colors cursor-pointer"
          >
            <ShoppingBag className="w-[21px] h-[21px]" strokeWidth={1.65} />
            <span
              className={`absolute -top-0.5 -right-0.5 min-w-[19px] h-[19px] px-1 rounded-full text-[11px] font-bold leading-none inline-flex items-center justify-center transition-all duration-200 ${
                itemCount > 0
                  ? 'bg-[#C6A15B] text-[#141414] scale-100 shadow-sm'
                  : 'bg-[#262420] text-[#DEC38D] border border-[#C6A15B]/35 scale-95'
              }`}
            >
              {itemCount}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
