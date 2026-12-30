import type { CategoryOption, PaymentMethod } from '../types/catalog';

export const WHATSAPP_NUMBER = '5521964653147';

export const STORE_INFO = {
  brandName: 'MARIA MOLECA',
  brandSubtitle: 'MODA FEMININA',
  taglinePrimary: 'Do casual ao elegante',
  taglineSecondary: 'Moda feminina que valoriza seu corpo',
  instagramHandle: '@mariamolecaoficial',
  instagramUrl: 'https://instagram.com/mariamolecaoficial',
  city: 'Niterói — RJ',
  locations: [
    {
      name: 'Galeria Brilho e Vida',
      address: 'Rua Maestro Felício Toledo, 491, Loja 01',
      neighborhood: 'Centro, Niterói — RJ',
    },
    {
      name: 'Galeria Paz',
      address: 'Av. Ernani Amaral Peixoto, 36, sala 703',
      neighborhood: 'Centro, Niterói — RJ',
    },
  ],
} as const;

export const CATEGORIES: readonly CategoryOption[] = [
  { id: 'todos', label: 'Todos' },
  { id: 'colecao-festa', label: 'Coleção Festa' },
  { id: 'conjuntos', label: 'Conjuntos' },
  { id: 'vestidos', label: 'Vestidos' },
  { id: 'blusas', label: 'Blusas' },
  { id: 'calcas-shorts', label: 'Calças & Shorts' },
  { id: 'essencia', label: 'Essência' },
] as const;

export const PAYMENT_METHODS: readonly PaymentMethod[] = [
  'Cartão de crédito',
  'Cartão de débito',
  'Pix',
] as const;

export const ALL_SIZES = ['P', 'M', 'G', 'GG'] as const;
