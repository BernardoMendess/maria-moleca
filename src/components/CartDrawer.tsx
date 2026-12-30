import { useEffect, useRef, useState, type MouseEvent } from 'react';
import {
  CreditCard,
  MapPin,
  Minus,
  Plus,
  QrCode,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { PAYMENT_METHODS } from '../config/store';
import type { CartItem, PaymentMethod } from '../types/catalog';
import { formatBRL } from '../utils/format';
import { buildWhatsAppOrderUrl } from '../utils/whatsapp';

const CUSTOMER_STORAGE_KEY = 'maria-moleca:cliente:v1';

interface CartDrawerProps {
  isOpen: boolean;
  items: readonly CartItem[];
  whatsappNumber: string;
  onClose: () => void;
  onUpdateQuantity: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
}

function loadSavedCustomerInfo(): { name: string; address: string } {
  try {
    const raw = window.localStorage.getItem(CUSTOMER_STORAGE_KEY);
    if (!raw) return { name: '', address: '' };
    const parsed = JSON.parse(raw);
    return {
      name: typeof parsed?.name === 'string' ? parsed.name : '',
      address: typeof parsed?.address === 'string' ? parsed.address : '',
    };
  } catch {
    return { name: '', address: '' };
  }
}

function WhatsAppIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M20.52 3.48A11.82 11.82 0 0 0 12.06 0C5.5 0 .16 5.33.16 11.9c0 2.1.55 4.14 1.59 5.95L0 24l6.33-1.66a11.86 11.86 0 0 0 5.73 1.46h.01c6.56 0 11.9-5.34 11.9-11.9 0-3.18-1.24-6.17-3.45-8.42Zm-8.46 18.3h-.01a9.87 9.87 0 0 1-5.04-1.38l-.36-.21-3.76.98 1-3.66-.24-.38a9.85 9.85 0 0 1-1.51-5.24c0-5.45 4.44-9.89 9.9-9.89 2.64 0 5.12 1.03 6.99 2.9a9.83 9.83 0 0 1 2.9 6.99c0 5.46-4.44 9.89-9.87 9.89Zm5.42-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.08-.3-.15-1.25-.46-2.39-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.08-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.47 1.07 2.88 1.22 3.08.15.2 2.1 3.21 5.09 4.5.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35Z" />
    </svg>
  );
}

export function CartDrawer({
  isOpen,
  items,
  whatsappNumber,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
}: CartDrawerProps) {
  const [savedCustomer] = useState(loadSavedCustomerInfo);
  const [customerName, setCustomerName] = useState(savedCustomer.name);
  const [customerAddress, setCustomerAddress] = useState(savedCustomer.address);
  const [addressError, setAddressError] = useState(false);
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>('Cartão de crédito');

  const addressInputRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        CUSTOMER_STORAGE_KEY,
        JSON.stringify({ name: customerName, address: customerAddress })
      );
    } catch {
      // Ignore private mode restrictions
    }
  }, [customerName, customerAddress]);

  useEffect(() => {
    if (!isOpen) return;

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
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const whatsappUrl = buildWhatsAppOrderUrl({
    items,
    subtotal,
    paymentMethod,
    customerName,
    customerAddress,
    whatsappNumber,
  });

  const handleWhatsAppClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!customerAddress.trim()) {
      event.preventDefault();
      setAddressError(true);
      addressInputRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
      addressInputRef.current?.focus();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
      className="fixed inset-0 z-50 flex justify-end"
    >
      {/* Backdrop */}
      <div
        onClick={onClose}
        aria-hidden="true"
        className="fixed inset-0 bg-[#141414]/65 backdrop-blur-[2px] animate-fade-in"
      />

      {/* Slide-over drawer */}
      <aside className="relative z-10 w-full max-w-[430px] h-full bg-[#FAF9F7] shadow-2xl flex flex-col animate-drawer-in">
        {/* Drawer Header */}
        <div className="shrink-0 bg-[#141414] text-[#FAF9F7] px-5 py-4 flex items-center justify-between border-b border-[#C6A15B]/25">
          <div className="flex items-center gap-3">
            <span className="w-8 h-8 rounded-full bg-[#C6A15B]/15 text-[#C6A15B] inline-flex items-center justify-center">
              <ShoppingBag className="w-4 h-4" strokeWidth={1.8} />
            </span>
            <div>
              <h2
                id="cart-drawer-title"
                style={{ fontFamily: 'var(--font-serif)' }}
                className="text-[19px] font-medium leading-tight text-[#FAF9F7]"
              >
                Sua Sacola
              </h2>
              <p className="text-[11.5px] text-[#C6A15B] tracking-[0.04em]">
                {totalItems === 0
                  ? 'Nenhuma peça selecionada'
                  : `${totalItems} ${totalItems === 1 ? 'peça' : 'peças'}`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar sacola"
            className="w-9 h-9 rounded-full text-[#D5CDC2] hover:text-[#FAF9F7] hover:bg-white/10 inline-flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" strokeWidth={1.75} />
          </button>
        </div>

        {/* Empty State vs Items + Checkout Form */}
        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center px-8 text-center">
            <div className="w-16 h-16 rounded-full bg-[#F3EFEA] border border-[#E6E0D6] flex items-center justify-center text-[#C6A15B]">
              <ShoppingBag className="w-7 h-7" strokeWidth={1.5} />
            </div>
            <h3
              style={{ fontFamily: 'var(--font-serif)' }}
              className="mt-5 text-[21px] text-[#141414] font-medium"
            >
              Sua sacola está vazia
            </h3>
            <p className="mt-2 text-[14px] text-[#6B645B] leading-relaxed max-w-[260px]">
              Explore nossa seleção do casual ao elegante e escolha as peças que
              mais combinam com você.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-6 px-6 py-3 rounded-[6px] bg-[#141414] hover:bg-[#262626] text-[#FAF9F7] text-[13px] font-medium uppercase tracking-[0.08em] transition-colors cursor-pointer"
            >
              Explorar coleção
            </button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
              {/* Item list */}
              <ul className="divide-y divide-[#E6E0D6]">
                {items.map((item) => (
                  <li key={item.key} className="py-4 first:pt-1 flex gap-3.5">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-[68px] aspect-[3/4] rounded-[6px] object-cover object-top bg-[#F3EFEA] border border-[#E6E0D6]/80 shrink-0"
                    />

                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-[14px] font-medium text-[#141414] leading-snug line-clamp-2">
                            {item.name}
                          </h3>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.key)}
                            aria-label={`Remover ${item.name} da sacola`}
                            className="p-1 -mr-1 text-[#9C948A] hover:text-[#141414] transition-colors shrink-0 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" strokeWidth={1.7} />
                          </button>
                        </div>

                        <div className="mt-1.5 flex items-center gap-2 text-[12.5px] text-[#6B645B]">
                          <span
                            style={{ backgroundColor: item.colorHex }}
                            className="w-3 h-3 rounded-full ring-1 ring-black/15 shrink-0"
                            aria-hidden="true"
                          />
                          <span>{item.colorName}</span>
                          <span aria-hidden="true" className="text-[#C7BEB2]">
                            ·
                          </span>
                          <span>Tam. {item.size}</span>
                        </div>

                        <p className="mt-1 text-[12px] text-[#8C857B]">
                          {formatBRL(item.price)} / un.
                        </p>
                      </div>

                      <div className="mt-3 flex items-center justify-between">
                        {/* Quantity Stepper */}
                        <div className="inline-flex items-center rounded-[6px] border border-[#E6E0D6] bg-white">
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.key, -1)}
                            aria-label={`Diminuir quantidade de ${item.name}`}
                            className="w-8 h-8 inline-flex items-center justify-center text-[#141414] hover:bg-[#F3EFEA] rounded-l-[5px] transition-colors cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" strokeWidth={2} />
                          </button>
                          <span className="w-8 text-center text-[13px] font-semibold text-[#141414] tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.key, 1)}
                            aria-label={`Aumentar quantidade de ${item.name}`}
                            className="w-8 h-8 inline-flex items-center justify-center text-[#141414] hover:bg-[#F3EFEA] rounded-r-[5px] transition-colors cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" strokeWidth={2} />
                          </button>
                        </div>

                        <span className="text-[14.5px] font-semibold text-[#141414] tabular-nums">
                          {formatBRL(item.price * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Customer Name (optional) & Payment Method */}
              <div className="rounded-[8px] bg-[#F3EFEA] border border-[#E6E0D6] p-4 space-y-4">
                <div>
                  <label
                    htmlFor="customer-name-input"
                    className="flex items-center justify-between text-[12px] uppercase tracking-[0.12em] text-[#5C574F] font-medium mb-1.5"
                  >
                    <span>Seu nome</span>
                    <span className="normal-case tracking-normal text-[11.5px] text-[#8C857B] font-normal">
                      opcional
                    </span>
                  </label>
                  <input
                    id="customer-name-input"
                    type="text"
                    value={customerName}
                    onChange={(event) => setCustomerName(event.target.value)}
                    placeholder="Como podemos te chamar?"
                    autoComplete="name"
                    className="w-full rounded-[6px] bg-white border border-[#E6E0D6] focus:border-[#C6A15B] focus:ring-2 focus:ring-[#C6A15B]/20 focus:outline-none px-3.5 py-2.5 text-[14px] text-[#141414] placeholder:text-[#A39B90] transition-colors"
                  />
                </div>

                <div>
                  <label
                    htmlFor="customer-address-input"
                    className="flex items-center justify-between text-[12px] uppercase tracking-[0.12em] text-[#5C574F] font-medium mb-1.5"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin
                        className="w-3.5 h-3.5 text-[#B8934A]"
                        strokeWidth={1.9}
                      />
                      <span>Seu endereço</span>
                    </span>
                    <span className="normal-case tracking-normal text-[11px] text-[#B8934A] font-medium">
                      obrigatório
                    </span>
                  </label>
                  <textarea
                    ref={addressInputRef}
                    id="customer-address-input"
                    rows={2}
                    value={customerAddress}
                    onChange={(event) => {
                      setCustomerAddress(event.target.value);
                      if (addressError && event.target.value.trim()) {
                        setAddressError(false);
                      }
                    }}
                    placeholder="Rua, número, complemento e bairro"
                    autoComplete="street-address"
                    aria-invalid={addressError}
                    className={`w-full rounded-[6px] bg-white border px-3.5 py-2.5 text-[14px] text-[#141414] placeholder:text-[#A39B90] focus:outline-none focus:ring-2 transition-colors resize-none ${
                      addressError
                        ? 'border-[#A84A32] focus:border-[#A84A32] focus:ring-[#A84A32]/20'
                        : 'border-[#E6E0D6] focus:border-[#C6A15B] focus:ring-[#C6A15B]/20'
                    }`}
                  />
                  {addressError ? (
                    <p
                      role="alert"
                      className="mt-1.5 text-[12px] text-[#A84A32] font-medium"
                    >
                      Informe seu endereço para finalizar o pedido (ou escreva
                      &quot;Retirada na loja&quot;).
                    </p>
                  ) : null}
                </div>

                <div>
                  <span className="block text-[12px] uppercase tracking-[0.12em] text-[#5C574F] font-medium mb-2">
                    Forma de pagamento
                  </span>

                  <div
                    role="radiogroup"
                    aria-label="Selecionar forma de pagamento"
                    className="space-y-2"
                  >
                    {PAYMENT_METHODS.map((method) => {
                      const isSelected = paymentMethod === method;
                      const isPix = method === 'Pix';

                      return (
                        <button
                          key={method}
                          type="button"
                          role="radio"
                          aria-checked={isSelected}
                          onClick={() => setPaymentMethod(method)}
                          className={`w-full flex items-center justify-between rounded-[6px] border px-3.5 py-2.5 text-left transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-white border-[#141414] text-[#141414] shadow-2xs'
                              : 'bg-white/65 border-[#E6E0D6] text-[#5C574F] hover:border-[#C6A15B]'
                          }`}
                        >
                          <span className="inline-flex items-center gap-2.5 text-[13.5px] font-medium">
                            {isPix ? (
                              <QrCode
                                className={`w-4 h-4 ${
                                  isSelected
                                    ? 'text-[#B8934A]'
                                    : 'text-[#8C857B]'
                                }`}
                                strokeWidth={1.8}
                              />
                            ) : (
                              <CreditCard
                                className={`w-4 h-4 ${
                                  isSelected
                                    ? 'text-[#B8934A]'
                                    : 'text-[#8C857B]'
                                }`}
                                strokeWidth={1.8}
                              />
                            )}
                            <span>{method}</span>
                          </span>

                          <span
                            aria-hidden="true"
                            className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                              isSelected
                                ? 'border-[#141414]'
                                : 'border-[#CFC7BC]'
                            }`}
                          >
                            {isSelected ? (
                              <span className="w-2 h-2 rounded-full bg-[#C6A15B]" />
                            ) : null}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Sticky Subtotal + WhatsApp Finalize CTA */}
            <div className="shrink-0 px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] bg-[#FAF9F7] border-t border-[#E6E0D6] space-y-3.5">
              <div className="flex items-baseline justify-between">
                <span className="text-[13.5px] uppercase tracking-[0.12em] text-[#6B645B] font-medium">
                  Subtotal
                </span>
                <span className="text-[21px] font-semibold text-[#141414] tracking-[-0.015em] tabular-nums">
                  {formatBRL(subtotal)}
                </span>
              </div>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleWhatsAppClick}
                className="w-full py-3.5 px-5 rounded-[6px] bg-[#141414] hover:bg-[#232323] active:scale-[0.99] text-[#FAF9F7] text-[13.5px] font-medium tracking-[0.05em] uppercase inline-flex items-center justify-center gap-2.5 transition-all shadow-sm"
              >
                <WhatsAppIcon className="w-[18px] h-[18px] text-[#C6A15B]" />
                <span>Finalizar pedido no WhatsApp</span>
              </a>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
