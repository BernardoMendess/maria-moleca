import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_CONFIG } from '../config/supabase';
import { slugify } from '../utils/catalog';
import { compressImageToBlob } from '../utils/image';

export const supabase: SupabaseClient | null =
  SUPABASE_CONFIG.url && SUPABASE_CONFIG.publishableKey
    ? createClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.publishableKey)
    : null;

export async function uploadCatalogImage(
  file: File,
  folder: 'products' | 'hero'
): Promise<string> {
  if (!supabase) {
    throw new Error('Conexão com Supabase indisponível.');
  }

  const blob = await compressImageToBlob(
    file,
    folder === 'hero' ? 1200 : 900,
    folder === 'hero' ? 0.88 : 0.86
  );

  const cleanBase = slugify(file.name.replace(/\.[^.]+$/, '')) || 'foto';
  const uniqueSuffix = Math.random().toString(36).slice(2, 6);
  const filePath = `${folder}/${Date.now()}-${uniqueSuffix}-${cleanBase}.jpg`;
  const bucket = SUPABASE_CONFIG.storageBucket || 'catalog-images';

  const { error: uploadError } = await supabase.storage
    .from(bucket)
    .upload(filePath, blob, {
      contentType: 'image/jpeg',
      cacheControl: '31536000',
      upsert: false,
    });

  if (uploadError) {
    throw new Error(uploadError.message || 'Falha no envio da imagem.');
  }

  const { data: urlData } = supabase.storage
    .from(bucket)
    .getPublicUrl(filePath);

  return urlData.publicUrl;
}
