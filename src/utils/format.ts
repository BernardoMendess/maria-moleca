const brlFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

/**
 * Formata um valor numérico em reais no padrão brasileiro: "R$ 75,00".
 * Substitui espaço inseparável por espaço comum para compatibilidade em mensagens.
 */
export function formatBRL(value: number): string {
  return brlFormatter.format(value).replace(/\u00A0/g, ' ');
}
