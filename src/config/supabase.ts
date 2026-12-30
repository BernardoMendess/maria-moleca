/**
 * Configuração pública do Supabase — MARIA MOLECA (@mariamolecaoficial)
 *
 * IMPORTANTE:
 * - A publishableKey abaixo é pública por design (chave do cliente web).
 * - NUNCA coloque chaves privadas/secretas de servidor neste arquivo.
 * - Toda escrita no banco (produtos, estoques, configurações) e upload de fotos no Storage
 *   é protegida no servidor via Supabase Auth + Row Level Security (RLS) + public.store_admins.
 */
export const SUPABASE_CONFIG = {
  url:
    import.meta.env.VITE_SUPABASE_URL ||
    'https://mzewvcurkrrkonmrizhr.supabase.co',
  publishableKey:
    import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
    'sb_publishable_wpzHxWltM8B1yT44JwSNgA_xHdxJj0J',
  storageBucket: 'catalog-images',
} as const;
