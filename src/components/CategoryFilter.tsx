import { CATEGORIES } from '../config/store';
import type { CategoryId } from '../types/catalog';

interface CategoryFilterProps {
  activeCategory: CategoryId;
  onSelectCategory: (category: CategoryId) => void;
}

export function CategoryFilter({
  activeCategory,
  onSelectCategory,
}: CategoryFilterProps) {
  return (
    <nav
      aria-label="Categorias do catálogo"
      className="sticky top-[68px] sm:top-[76px] z-30 w-full bg-[#FAF9F7]/95 backdrop-blur-md border-b border-[#E6E0D6]/85"
    >
      <div className="max-w-6xl mx-auto w-full min-w-0">
        <div
          role="tablist"
          aria-label="Filtrar por categoria"
          className="flex items-center gap-2 w-full overflow-x-auto no-scrollbar px-4 sm:px-6 py-3.5 lg:justify-center snap-x"
        >
          {CATEGORIES.map((category) => {
            const isActive = activeCategory === category.id;
            return (
              <button
                key={category.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onSelectCategory(category.id)}
                className={`snap-start shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-[13px] font-medium tracking-[0.015em] border transition-all duration-200 cursor-pointer ${
                  isActive
                    ? 'bg-[#141414] text-[#FAF9F7] border-[#141414] shadow-xs'
                    : 'bg-[#F3EFEA] text-[#45403A] border-[#E6E0D6] hover:border-[#C6A15B] hover:text-[#141414]'
                }`}
              >
                {category.label}
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
