-- ============================================================================
-- MARIA MOLECA (@mariamolecaoficial) — Schema, RLS, Triggers e Storage
-- (Já aplicado no projeto maria-moleca-catalogo via migration; mantido para backup)
-- ============================================================================

create schema if not exists private;

-- 1. Administradores da loja
create table if not exists public.store_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  created_at timestamptz not null default now()
);

alter table public.store_admins enable row level security;

revoke all on public.store_admins from public, anon, authenticated;
grant select on public.store_admins to authenticated;

create policy "Admins can read own admin status"
  on public.store_admins
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

-- 2. Funções auxiliares no schema privado (fora da Data API)
create or replace function private.is_store_admin()
returns boolean
language sql
security definer
set search_path = ''
stable
as $$
  select exists (
    select 1
    from public.store_admins
    where user_id = (select auth.uid())
  );
$$;

revoke all on function private.is_store_admin() from public, anon;
grant usage on schema private to authenticated;
grant execute on function private.is_store_admin() to authenticated;

create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 3. Configurações da loja e capa
create table if not exists public.store_settings (
  id smallint primary key default 1 check (id = 1),
  whatsapp_number text not null default '5521964653147',
  hero_title text not null default 'Do casual ao elegante',
  hero_subtitle text not null default 'Moda feminina que valoriza seu corpo',
  hero_image text not null default 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1600&q=85',
  updated_at timestamptz not null default now()
);

alter table public.store_settings enable row level security;

revoke all on public.store_settings from public, anon, authenticated;
grant select on public.store_settings to anon, authenticated;
grant insert, update on public.store_settings to authenticated;

create policy "Public can read store settings"
  on public.store_settings
  for select
  to anon, authenticated
  using (true);

create policy "Admins can insert store settings"
  on public.store_settings
  for insert
  to authenticated
  with check ((select private.is_store_admin()));

create policy "Admins can update store settings"
  on public.store_settings
  for update
  to authenticated
  using ((select private.is_store_admin()))
  with check ((select private.is_store_admin()));

create trigger trg_store_settings_updated_at
  before update on public.store_settings
  for each row
  execute function private.set_updated_at();

-- 4. Catálogo de peças (galeria até 5 fotos + estoque por cor x tamanho)
create table if not exists public.products (
  id text primary key,
  name text not null,
  price numeric(10, 2) not null check (price >= 0),
  categories text[] not null default '{}'::text[],
  tag text,
  description text not null default '',
  details text not null default '',
  image_url text not null default '',
  images text[] not null default '{}'::text[] check (cardinality(images) <= 5),
  colors jsonb not null default '[]'::jsonb,
  stock_p integer not null default 0 check (stock_p >= 0),
  stock_m integer not null default 0 check (stock_m >= 0),
  stock_g integer not null default 0 check (stock_g >= 0),
  stock_gg integer not null default 0 check (stock_gg >= 0),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists products_sort_created_idx
  on public.products (sort_order, created_at desc);

alter table public.products enable row level security;

revoke all on public.products from public, anon, authenticated;
grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;

create policy "Public can read products"
  on public.products
  for select
  to anon, authenticated
  using (true);

create policy "Admins can insert products"
  on public.products
  for insert
  to authenticated
  with check ((select private.is_store_admin()));

create policy "Admins can update products"
  on public.products
  for update
  to authenticated
  using ((select private.is_store_admin()))
  with check ((select private.is_store_admin()));

create policy "Admins can delete products"
  on public.products
  for delete
  to authenticated
  using ((select private.is_store_admin()));

-- Sincronização automática do estoque por cor (colors[].stock) com os totais stock_p/m/g/gg
create or replace function private.sync_product_variant_stocks()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_elem jsonb;
  v_stock jsonb;
  v_has_variant_stock boolean := false;
  v_p integer;
  v_m integer;
  v_g integer;
  v_gg integer;
  v_total_p integer := 0;
  v_total_m integer := 0;
  v_total_g integer := 0;
  v_total_gg integer := 0;
  v_normalized jsonb := '[]'::jsonb;
begin
  if jsonb_typeof(new.colors) = 'array' and jsonb_array_length(new.colors) > 0 then
    for v_elem in select * from jsonb_array_elements(new.colors) loop
      if v_elem ? 'stock' and jsonb_typeof(v_elem -> 'stock') = 'object' then
        v_has_variant_stock := true;
        v_stock := v_elem -> 'stock';
        v_p := greatest(0, coalesce(nullif(v_stock ->> 'P', '')::integer, 0));
        v_m := greatest(0, coalesce(nullif(v_stock ->> 'M', '')::integer, 0));
        v_g := greatest(0, coalesce(nullif(v_stock ->> 'G', '')::integer, 0));
        v_gg := greatest(0, coalesce(nullif(v_stock ->> 'GG', '')::integer, 0));

        v_total_p := v_total_p + v_p;
        v_total_m := v_total_m + v_m;
        v_total_g := v_total_g + v_g;
        v_total_gg := v_total_gg + v_gg;

        v_elem := jsonb_set(
          v_elem,
          '{stock}',
          jsonb_build_object('P', v_p, 'M', v_m, 'G', v_g, 'GG', v_gg),
          true
        );
      end if;
      v_normalized := v_normalized || jsonb_build_array(v_elem);
    end loop;

    if v_has_variant_stock then
      new.colors := v_normalized;
      new.stock_p := v_total_p;
      new.stock_m := v_total_m;
      new.stock_g := v_total_g;
      new.stock_gg := v_total_gg;
    end if;
  end if;

  return new;
end;
$$;

-- Sincronização automática da galeria (até 5 fotos) com image_url (capa)
create or replace function private.sync_product_images()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_clean text[];
begin
  select coalesce(array_agg(u), '{}'::text[])
    into v_clean
  from (
    select btrim(x) as u
    from unnest(coalesce(new.images, '{}'::text[])) with ordinality as t(x, ord)
    where btrim(coalesce(x, '')) <> ''
    order by ord
    limit 5
  ) s;

  if cardinality(v_clean) = 0 and btrim(coalesce(new.image_url, '')) <> '' then
    v_clean := array[btrim(new.image_url)];
  end if;

  new.images := v_clean;
  if cardinality(v_clean) > 0 then
    new.image_url := v_clean[1];
  end if;

  return new;
end;
$$;

create trigger trg_products_updated_at
  before update on public.products
  for each row
  execute function private.set_updated_at();

create trigger trg_products_sync_variant_stocks
  before insert or update on public.products
  for each row
  execute function private.sync_product_variant_stocks();

create trigger trg_products_sync_images
  before insert or update on public.products
  for each row
  execute function private.sync_product_images();

-- 5. Bucket público de imagens do catálogo (upload/edição restrito a admins)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'catalog-images',
  'catalog-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "Admins can view catalog image metadata"
  on storage.objects
  for select
  to authenticated
  using (bucket_id = 'catalog-images' and (select private.is_store_admin()));

create policy "Admins can upload catalog images"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'catalog-images' and (select private.is_store_admin()));

create policy "Admins can update catalog images"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'catalog-images' and (select private.is_store_admin()))
  with check (bucket_id = 'catalog-images' and (select private.is_store_admin()));

create policy "Admins can delete catalog images"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'catalog-images' and (select private.is_store_admin()));
