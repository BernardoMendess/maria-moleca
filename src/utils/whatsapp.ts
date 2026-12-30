import { WHATSAPP_NUMBER } from '../config/store';
import type { CartItem, PaymentMethod } from '../types/catalog';
import { formatBRL } from './format';

export interface WhatsAppOrderParams {
  items: readonly CartItem[];
  subtotal: number;
  paymentMethod: PaymentMethod;
  customerName?: string;
  customerAddress?: string;
  whatsappNumber?: string;
}

export function buildWhatsAppOrderMessage({
  items,
  subtotal,
  paymentMethod,
  customerName,
  customerAddress,
}: WhatsAppOrderParams): string {
  const lines: string[] = ['Olá, Maria Moleca! Gostaria de fazer um pedido:'];

  for (const item of items) {
    const lineTotal = formatBRL(item.price * item.quantity);
    lines.push(
      `- ${item.quantity}x ${item.name} (${item.colorName} / ${item.size}) — ${lineTotal}`
    );
  }

  lines.push(`Subtotal: ${formatBRL(subtotal)}`);
  lines.push(`Pagamento: ${paymentMethod}`);

  const trimmedName = customerName?.trim();
  if (trimmedName) {
    lines.push(`Nome: ${trimmedName}`);
  }

  const trimmedAddress = customerAddress?.trim();
  if (trimmedAddress) {
    lines.push(`Endereço: ${trimmedAddress}`);
  }

  return lines.join('\n');
}

export function buildWhatsAppOrderUrl(params: WhatsAppOrderParams): string {
  const message = buildWhatsAppOrderMessage(params);
  const cleanNumber = String(params.whatsappNumber || WHATSAPP_NUMBER).replace(
    /\D/g,
    ''
  );
  return `https://wa.me/${cleanNumber || WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
