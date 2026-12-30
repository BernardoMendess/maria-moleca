import type { Product, Size, StockBySize } from '../types/catalog';

export const HERO_IMAGE_URL =
  'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1600&q=85';

function makeStock(available: readonly Size[]): StockBySize {
  const set = new Set(available);
  return {
    P: set.has('P') ? 3 : 0,
    M: set.has('M') ? 4 : 0,
    G: set.has('G') ? 3 : 0,
    GG: set.has('GG') ? 2 : 0,
  };
}

/**
 * Catálogo inicial / fallback offline.
 * Quando online, os dados reais vêm do Supabase (incluindo banco vazio).
 */
export const PRODUCTS: readonly Product[] = [
  {
    id: 'blusa-renda-azul-claro',
    name: 'Blusa Renda Azul Claro',
    price: 75.0,
    primaryCategory: 'blusas',
    categories: ['blusas', 'essencia'],
    categoryLabel: 'Blusas',
    tag: 'Essência',
    description:
      'Blusa delicada em renda trabalhada com caimento leve e acabamento impecável. Perfeita para compor produções românticas do trabalho ao jantar.',
    details: 'Renda macia com forro frontal discreto · Modelagem que valoriza o colo',
    image:
      'https://images.unsplash.com/photo-1509319117193-57bab727e09d?auto=format&fit=crop&w=800&h=1067&q=85',
    images: [
      'https://images.unsplash.com/photo-1509319117193-57bab727e09d?auto=format&fit=crop&w=800&h=1067&q=85',
      'https://images.unsplash.com/photo-1564257631407-4deb1f99d992?auto=format&fit=crop&w=800&h=1067&q=85',
    ],
    colors: [
      {
        name: 'Azul Claro',
        hex: '#A9C4D9',
        availableSizes: ['P', 'M', 'G'],
        stock: makeStock(['P', 'M', 'G']),
        image:
          'https://images.unsplash.com/photo-1509319117193-57bab727e09d?auto=format&fit=crop&w=800&h=1067&q=85',
      },
      {
        name: 'Branco',
        hex: '#FFFFFF',
        isLight: true,
        availableSizes: ['P', 'M', 'G', 'GG'],
        stock: makeStock(['P', 'M', 'G', 'GG']),
        image:
          'https://images.unsplash.com/photo-1564257631407-4deb1f99d992?auto=format&fit=crop&w=800&h=1067&q=85',
      },
      {
        name: 'Off-White',
        hex: '#F3EFE6',
        isLight: true,
        availableSizes: ['P', 'M', 'G'],
        stock: makeStock(['P', 'M', 'G']),
      },
    ],
    sortOrder: 10,
  },
  {
    id: 'calca-wide-leg-branca',
    name: 'Calça Wide Leg Branca',
    price: 120.0,
    primaryCategory: 'calcas-shorts',
    categories: ['calcas-shorts', 'essencia'],
    categoryLabel: 'Calças & Shorts',
    tag: null,
    description:
      'Calça wide leg de cintura alta com forro completo que garante zero transparência, alonga a silhueta e traz elegância imediata ao look.',
    details: 'Tecido de alfaiataria leve totalmente forrado · Cintura alta estruturada',
    image:
      'https://images.unsplash.com/photo-1566206091558-7f218b696731?auto=format&fit=crop&w=800&h=1067&q=85',
    images: [
      'https://images.unsplash.com/photo-1566206091558-7f218b696731?auto=format&fit=crop&w=800&h=1067&q=85',
      'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=800&h=1067&q=85',
    ],
    colors: [
      {
        name: 'Branco',
        hex: '#FFFFFF',
        isLight: true,
        availableSizes: ['P', 'M', 'G', 'GG'],
        stock: makeStock(['P', 'M', 'G', 'GG']),
        image:
          'https://images.unsplash.com/photo-1566206091558-7f218b696731?auto=format&fit=crop&w=800&h=1067&q=85',
      },
      {
        name: 'Rosê Nude',
        hex: '#DBA99A',
        availableSizes: ['P', 'M', 'G'],
        stock: makeStock(['P', 'M', 'G']),
        image:
          'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=800&h=1067&q=85',
      },
      {
        name: 'Preto',
        hex: '#1A1A1A',
        availableSizes: ['M', 'G', 'GG'],
        stock: makeStock(['M', 'G', 'GG']),
      },
    ],
    sortOrder: 20,
  },
  {
    id: 'vestido-longo-vermelho-frente-unica',
    name: 'Vestido Longo Vermelho Frente Única',
    price: 189.9,
    primaryCategory: 'colecao-festa',
    categories: ['colecao-festa', 'vestidos'],
    categoryLabel: 'Coleção Festa',
    tag: 'Festa',
    description:
      'Vestido longo frente única com cintura marcada e saia fluida de movimento exuberante. Uma escolha marcante para casamentos, formaturas e eventos especiais.',
    details: 'Crepe fluido com forro acetinado · Fechamento delicado nas costas',
    image:
      'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=800&h=1067&q=85',
    images: [
      'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=800&h=1067&q=85',
    ],
    colors: [
      {
        name: 'Vermelho Rubi',
        hex: '#BA1F28',
        availableSizes: ['P', 'M', 'G'],
        stock: makeStock(['P', 'M', 'G']),
      },
      {
        name: 'Preto',
        hex: '#1A1A1A',
        availableSizes: ['P', 'M', 'G', 'GG'],
        stock: makeStock(['P', 'M', 'G', 'GG']),
      },
      {
        name: 'Marsala',
        hex: '#6E1D2D',
        availableSizes: ['M', 'G'],
        stock: makeStock(['M', 'G']),
      },
    ],
    sortOrder: 30,
  },
  {
    id: 'conjunto-colete-calca-amarelo-manteiga',
    name: 'Conjunto Colete e Calça Amarelo Manteiga',
    price: 219.9,
    primaryCategory: 'conjuntos',
    categories: ['conjuntos'],
    categoryLabel: 'Conjuntos',
    tag: 'Destaque',
    description:
      'Conjunto de alfaiataria sofisticada em tom suave que ilumina a produção. Colete acinturado combinado com calça de caimento impecável.',
    details: 'Alfaiataria premium encorpada · Peças versáteis para usar juntas ou separadas',
    image:
      'https://images.unsplash.com/photo-1618244972963-dbee1a7edc95?auto=format&fit=crop&w=800&h=1067&q=85',
    images: [
      'https://images.unsplash.com/photo-1618244972963-dbee1a7edc95?auto=format&fit=crop&w=800&h=1067&q=85',
    ],
    colors: [
      {
        name: 'Amarelo Manteiga',
        hex: '#F2E0A6',
        isLight: true,
        availableSizes: ['P', 'M', 'G'],
        stock: makeStock(['P', 'M', 'G']),
      },
      {
        name: 'Areia',
        hex: '#D8C8B4',
        isLight: true,
        availableSizes: ['P', 'M', 'G', 'GG'],
        stock: makeStock(['P', 'M', 'G', 'GG']),
      },
      {
        name: 'Preto',
        hex: '#1A1A1A',
        availableSizes: ['P', 'M', 'G', 'GG'],
        stock: makeStock(['P', 'M', 'G', 'GG']),
      },
    ],
    sortOrder: 40,
  },
  {
    id: 'vestido-longo-azul-claro',
    name: 'Vestido Longo Azul Claro',
    price: 179.9,
    primaryCategory: 'vestidos',
    categories: ['vestidos', 'colecao-festa'],
    categoryLabel: 'Vestidos',
    tag: null,
    description:
      'Vestido longo transpassado com decote em V e fenda fluida que acompanha o movimento do corpo com leveza e sofisticação.',
    details: 'Viscolinho leve e fresco · Amarração ajustável na cintura',
    image:
      'https://images.unsplash.com/photo-1539008835657-9e8e9680c956?auto=format&fit=crop&w=800&h=1067&q=85',
    images: [
      'https://images.unsplash.com/photo-1539008835657-9e8e9680c956?auto=format&fit=crop&w=800&h=1067&q=85',
    ],
    colors: [
      {
        name: 'Azul Claro',
        hex: '#9BBBD4',
        availableSizes: ['P', 'M', 'G', 'GG'],
        stock: makeStock(['P', 'M', 'G', 'GG']),
      },
      {
        name: 'Off-White',
        hex: '#F4EFE6',
        isLight: true,
        availableSizes: ['P', 'M', 'G'],
        stock: makeStock(['P', 'M', 'G']),
      },
      {
        name: 'Rosê',
        hex: '#E4B4B4',
        availableSizes: ['P', 'M'],
        stock: makeStock(['P', 'M']),
      },
    ],
    sortOrder: 50,
  },
  {
    id: 'vestido-curto-branco',
    name: 'Vestido Curto Branco',
    price: 149.9,
    primaryCategory: 'vestidos',
    categories: ['vestidos', 'essencia'],
    categoryLabel: 'Vestidos',
    tag: null,
    description:
      'Vestido curto ombro a ombro com cintura marcada e babado delicado na barra. Fresco, feminino e perfeito para ocasiões diurnas e celebrações.',
    details: 'Algodão bordado leve com forro interno · Elástico confortável na cintura',
    image:
      'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=800&h=1067&q=85',
    images: [
      'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=800&h=1067&q=85',
    ],
    colors: [
      {
        name: 'Branco',
        hex: '#FFFFFF',
        isLight: true,
        availableSizes: ['P', 'M', 'G'],
        stock: makeStock(['P', 'M', 'G']),
      },
      {
        name: 'Preto',
        hex: '#1A1A1A',
        availableSizes: ['P', 'M', 'G', 'GG'],
        stock: makeStock(['P', 'M', 'G', 'GG']),
      },
      {
        name: 'Champanhe',
        hex: '#DFC9A6',
        isLight: true,
        availableSizes: ['M', 'G'],
        stock: makeStock(['M', 'G']),
      },
    ],
    sortOrder: 60,
  },
  {
    id: 'saia-midi-branca',
    name: 'Saia Midi Branca',
    price: 115.0,
    primaryCategory: 'essencia',
    categories: ['essencia'],
    categoryLabel: 'Essência',
    tag: 'Essência',
    description:
      'Saia midi evasê de cintura alta com pregas sutis e caimento elegante. Transita com naturalidade do casual com rasteira ao sofisticado com salto.',
    details: 'Tecido leve com forro completo · Zíper invisível lateral',
    image:
      'https://images.unsplash.com/photo-1617922001439-4a2e6562f328?auto=format&fit=crop&w=800&h=1067&q=85',
    images: [
      'https://images.unsplash.com/photo-1617922001439-4a2e6562f328?auto=format&fit=crop&w=800&h=1067&q=85',
    ],
    colors: [
      {
        name: 'Branco',
        hex: '#FFFFFF',
        isLight: true,
        availableSizes: ['P', 'M', 'G', 'GG'],
        stock: makeStock(['P', 'M', 'G', 'GG']),
      },
      {
        name: 'Preto',
        hex: '#1A1A1A',
        availableSizes: ['P', 'M', 'G'],
        stock: makeStock(['P', 'M', 'G']),
      },
      {
        name: 'Bege Claro',
        hex: '#E5DACB',
        isLight: true,
        availableSizes: ['P', 'M', 'G'],
        stock: makeStock(['P', 'M', 'G']),
      },
    ],
    sortOrder: 70,
  },
  {
    id: 'conjunto-verde-alfaiataria',
    name: 'Conjunto Verde Alfaiataria',
    price: 229.9,
    primaryCategory: 'conjuntos',
    categories: ['conjuntos', 'colecao-festa'],
    categoryLabel: 'Conjuntos',
    tag: 'Novo',
    description:
      'Conjunto de alfaiataria com corte moderno, decote valorizado e calça de cintura alta com bolsos laterais. Elegância absoluta em uma única produção.',
    details: 'Crepe de alfaiataria com toque macio · Corte que desenha a cintura',
    image:
      'https://images.unsplash.com/photo-1495385794356-15371f348c31?auto=format&fit=crop&w=800&h=1067&q=85',
    images: [
      'https://images.unsplash.com/photo-1495385794356-15371f348c31?auto=format&fit=crop&w=800&h=1067&q=85',
      'https://images.unsplash.com/photo-1584273143981-41c073dfe8f8?auto=format&fit=crop&w=800&h=1067&q=85',
    ],
    colors: [
      {
        name: 'Verde Alfaiataria',
        hex: '#166B6D',
        availableSizes: ['P', 'M', 'G'],
        stock: makeStock(['P', 'M', 'G']),
        image:
          'https://images.unsplash.com/photo-1495385794356-15371f348c31?auto=format&fit=crop&w=800&h=1067&q=85',
      },
      {
        name: 'Preto',
        hex: '#1A1A1A',
        availableSizes: ['P', 'M', 'G', 'GG'],
        stock: makeStock(['P', 'M', 'G', 'GG']),
        image:
          'https://images.unsplash.com/photo-1584273143981-41c073dfe8f8?auto=format&fit=crop&w=800&h=1067&q=85',
      },
      {
        name: 'Off-White',
        hex: '#F4EFE6',
        isLight: true,
        availableSizes: ['M', 'G', 'GG'],
        stock: makeStock(['M', 'G', 'GG']),
      },
    ],
    sortOrder: 80,
  },
  {
    id: 'blusa-ombro-a-ombro-off-white',
    name: 'Blusa Ombro a Ombro Off-White',
    price: 89.9,
    primaryCategory: 'blusas',
    categories: ['blusas', 'essencia'],
    categoryLabel: 'Blusas',
    tag: null,
    description:
      'Blusa ciganinha com babado estruturado e mangas bufantes leves. Realça os ombros com feminilidade e combina facilmente com calças e saias de cintura alta.',
    details: 'Tricoline leve de algodão · Elástico suave no decote e punhos',
    image:
      'https://images.unsplash.com/photo-1609505848912-b7c3b8b4beda?auto=format&fit=crop&w=800&h=1067&q=85',
    images: [
      'https://images.unsplash.com/photo-1609505848912-b7c3b8b4beda?auto=format&fit=crop&w=800&h=1067&q=85',
    ],
    colors: [
      {
        name: 'Off-White',
        hex: '#F6F3EC',
        isLight: true,
        availableSizes: ['P', 'M', 'G', 'GG'],
        stock: makeStock(['P', 'M', 'G', 'GG']),
      },
      {
        name: 'Preto',
        hex: '#1A1A1A',
        availableSizes: ['P', 'M', 'G'],
        stock: makeStock(['P', 'M', 'G']),
      },
      {
        name: 'Champanhe',
        hex: '#D7B984',
        availableSizes: ['P', 'M', 'G'],
        stock: makeStock(['P', 'M', 'G']),
      },
    ],
    sortOrder: 90,
  },
  {
    id: 'short-alfaiataria-cintura-alta',
    name: 'Short Alfaiataria Cintura Alta',
    price: 95.0,
    primaryCategory: 'calcas-shorts',
    categories: ['calcas-shorts', 'essencia'],
    categoryLabel: 'Calças & Shorts',
    tag: null,
    description:
      'Short de alfaiataria com cintura alta, barra dobrada sutil e bolsos funcionais. Confortável e alinhado para looks casuais chiques nos dias quentes.',
    details: 'Tecido estruturado que não marca · Caimento solto nas pernas',
    image:
      'https://images.unsplash.com/photo-1475180098004-ca77a66827be?auto=format&fit=crop&w=800&h=1067&q=85',
    images: [
      'https://images.unsplash.com/photo-1475180098004-ca77a66827be?auto=format&fit=crop&w=800&h=1067&q=85',
    ],
    colors: [
      {
        name: 'Off-White',
        hex: '#F3EFE7',
        isLight: true,
        availableSizes: ['P', 'M', 'G'],
        stock: makeStock(['P', 'M', 'G']),
      },
      {
        name: 'Bege Areia',
        hex: '#D8C8B2',
        isLight: true,
        availableSizes: ['P', 'M', 'G', 'GG'],
        stock: makeStock(['P', 'M', 'G', 'GG']),
      },
      {
        name: 'Preto',
        hex: '#1A1A1A',
        availableSizes: ['P', 'M', 'G', 'GG'],
        stock: makeStock(['P', 'M', 'G', 'GG']),
      },
    ],
    sortOrder: 100,
  },
];
