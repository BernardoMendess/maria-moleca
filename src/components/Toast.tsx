import { Check, ShoppingBag } from 'lucide-react';

interface ToastProps {
  message: string | null;
  showCartAction?: boolean;
  onOpenCart: () => void;
}

export function Toast({
  message,
  showCartAction = true,
  onOpenCart,
}: ToastProps) {
  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 left-1/2 z-[60] w-[calc(100%-2rem)] max-w-sm bg-[#141414] text-[#FAF9F7] border border-[#C6A15B]/35 rounded-[8px] shadow-xl px-4 py-3 flex items-center justify-between gap-3 animate-toast"
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <span className="w-5 h-5 rounded-full bg-[#C6A15B] text-[#141414] inline-flex items-center justify-center shrink-0">
          <Check className="w-3.5 h-3.5" strokeWidth={2.6} />
        </span>
        <span className="text-[13px] text-[#FAF9F7] truncate">{message}</span>
      </div>

      {showCartAction ? (
        <button
          type="button"
          onClick={onOpenCart}
          className="shrink-0 inline-flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.06em] text-[#DEC38D] hover:text-[#FAF9F7] transition-colors cursor-pointer"
        >
          <ShoppingBag className="w-3.5 h-3.5" strokeWidth={1.9} />
          <span>Ver sacola</span>
        </button>
      ) : null}
    </div>
  );
}
