-- ============================================================================
-- Lakshi Kithul Products — Supabase Schema, RLS, Storage & Seed Script
-- ============================================================================
-- Safe & idempotent: can be pasted and re-run in the Supabase SQL Editor.
-- Authorization relies exclusively on JWT `app_metadata.role = 'admin'`
-- (never `user_metadata`, which is user-editable).
-- ============================================================================

-- 1. Helper Functions --------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce(((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin', false);
$$;

grant execute on function public.is_admin() to anon, authenticated;

-- 2. Tables ------------------------------------------------------------------

create table if not exists public.products (
  id text primary key,
  name text not null,
  subtitle text not null default '',
  category text not null check (category in ('treacle', 'jaggery', 'gift-box')),
  size_label text not null,
  price_lkr integer not null check (price_lkr >= 0),
  compare_at_price_lkr integer check (compare_at_price_lkr is null or compare_at_price_lkr >= 0),
  badge text,
  description text not null default '',
  highlights text[] not null default '{}',
  serving_ideas text[] not null default '{}',
  image_url text not null,
  image_alt text not null default '',
  visual_mode text not null default 'bottle' check (visual_mode in ('bottle', 'jaggery', 'gift-collage')),
  in_stock boolean not null default true,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists products_active_sort_idx
  on public.products (is_active, sort_order, created_at);

create table if not exists public.site_settings (
  id integer primary key default 1 check (id = 1),
  whatsapp_number text not null,
  whatsapp_display text not null,
  address text not null,
  facebook_page_name text not null,
  facebook_page_url text not null default '',
  delivery_note text not null default 'Delivery fee confirmed directly on WhatsApp.',
  updated_at timestamptz not null default now()
);

-- 3. Updated-At Triggers -----------------------------------------------------

drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at
  before update on public.products
  for each row
  execute function public.set_updated_at();

drop trigger if exists site_settings_set_updated_at on public.site_settings;
create trigger site_settings_set_updated_at
  before update on public.site_settings
  for each row
  execute function public.set_updated_at();

-- 4. Explicit Grants & Row-Level Security ------------------------------------

grant usage on schema public to anon, authenticated;
grant select on public.products, public.site_settings to anon, authenticated;
grant insert, update, delete on public.products, public.site_settings to authenticated;

alter table public.products enable row level security;
alter table public.site_settings enable row level security;

-- public.products policies
drop policy if exists "Public can view active products" on public.products;
create policy "Public can view active products"
  on public.products
  for select
  to anon, authenticated
  using (is_active = true);

drop policy if exists "Admins can view all products" on public.products;
create policy "Admins can view all products"
  on public.products
  for select
  to authenticated
  using ((select public.is_admin()));

drop policy if exists "Admins can insert products" on public.products;
create policy "Admins can insert products"
  on public.products
  for insert
  to authenticated
  with check ((select public.is_admin()));

drop policy if exists "Admins can update products" on public.products;
create policy "Admins can update products"
  on public.products
  for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "Admins can delete products" on public.products;
create policy "Admins can delete products"
  on public.products
  for delete
  to authenticated
  using ((select public.is_admin()));

-- public.site_settings policies
drop policy if exists "Public can view site settings" on public.site_settings;
create policy "Public can view site settings"
  on public.site_settings
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can insert site settings" on public.site_settings;
create policy "Admins can insert site settings"
  on public.site_settings
  for insert
  to authenticated
  with check ((select public.is_admin()));

drop policy if exists "Admins can update site settings" on public.site_settings;
create policy "Admins can update site settings"
  on public.site_settings
  for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- 5. Storage Bucket & Policies (`product-images`) ----------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'product-images',
  'product-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']
)
on conflict (id) do nothing;

drop policy if exists "Public can view product images" on storage.objects;
create policy "Public can view product images"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'product-images');

drop policy if exists "Admins can select product images" on storage.objects;
create policy "Admins can select product images"
  on storage.objects
  for select
  to authenticated
  using (bucket_id = 'product-images' and (select public.is_admin()));

drop policy if exists "Admins can upload product images" on storage.objects;
create policy "Admins can upload product images"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'product-images' and (select public.is_admin()));

drop policy if exists "Admins can update product images" on storage.objects;
create policy "Admins can update product images"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'product-images' and (select public.is_admin()))
  with check (bucket_id = 'product-images' and (select public.is_admin()));

drop policy if exists "Admins can delete product images" on storage.objects;
create policy "Admins can delete product images"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'product-images' and (select public.is_admin()));

-- 6. Initial Seed Data (Idempotent) ------------------------------------------

insert into public.products (
  id,
  name,
  subtitle,
  category,
  size_label,
  price_lkr,
  compare_at_price_lkr,
  badge,
  description,
  highlights,
  serving_ideas,
  image_url,
  image_alt,
  visual_mode,
  in_stock,
  is_active,
  sort_order
)
values
  (
    'treacle-375ml',
    'Kithul Treacle',
    'Everyday Table Bottle',
    'treacle',
    '375 ml',
    1450,
    null,
    'Popular Size',
    'Small-batch 100% pure Kithul palm sap (Caryota urens) tapped in the misty hills of Kothmale. Smooth, aromatic amber sweetness with no added sugar or preservatives.',
    array[
      '100% pure Kithul palm sap',
      'No added sugar or preservatives',
      'Single-origin Kothmale harvest'
    ],
    array['Buffalo curd', 'Morning hoppers', 'Pancakes & toast'],
    '/assests/products/375ml-scene.jpg',
    'Lakshi 375ml Pure Kithul Treacle glass bottle',
    'bottle',
    true,
    true,
    1
  ),
  (
    'treacle-750ml',
    'Kithul Treacle',
    'Family & Heritage Bottle',
    'treacle',
    '750 ml',
    2750,
    2900,
    'Best Value',
    'Our signature gold-collared 750 ml bottle, slow-reduced for deep caramel richness and floral Kothmale aroma. Ideal for family gatherings, kiribath, and traditional sweetmaking.',
    array[
      'Gold-foil neck sealed glass bottle',
      'Pure Caryota urens blossom sap',
      'Zero artificial colours or sweeteners'
    ],
    array['Kiribath & curd', 'Kevum & traditional sweets', 'Desserts & tea'],
    '/assests/products/750ml-scene.jpg',
    'Lakshi 750ml Pure Kithul Treacle glass bottle with gold neck seal',
    'bottle',
    true,
    true,
    2
  ),
  (
    'kithul-jaggery',
    'Artisan Kithul Jaggery',
    'Hand-Moulded Hakuru',
    'jaggery',
    '250 g Pack',
    1650,
    null,
    'Small Batch',
    'Velvety, slow-cooked Kithul jaggery set in traditional highland moulds for a clean snap and melt-in-the-mouth depth. Perfect alongside hot plain tea or grated into desserts.',
    array[
      'Pure reduced Kithul sap',
      'Rich roasted caramel aroma',
      'No refined sugar or fillers'
    ],
    array['Hot plain tea', 'Traditional oil cakes', 'Dessert grating'],
    '/assests/juggery/jaggery-scene.jpg',
    'Lakshi Artisan Kithul Jaggery two traditional hemispheres',
    'jaggery',
    true,
    true,
    3
  ),
  (
    'kothmale-gift-box',
    'Kothmale Heritage Gift Box',
    'Curated Tasting Duo',
    'gift-box',
    '750 ml + 375 ml',
    4450,
    4800,
    'Gift Edition',
    'A keepsake gift pairing both our 750 ml and 375 ml Kothmale Kithul Treacle bottles — thoughtfully presented for Avurudu, weddings, corporate gifting, or visiting loved ones.',
    array[
      'Includes 750 ml & 375 ml treacle bottles',
      'Origin-sealed Lakshi heritage labels',
      'Ready for festive & corporate gifting'
    ],
    array['Avurudu & festive gifting', 'Host appreciation', 'Diaspora care packages'],
    '/assests/products/gift-box-scene.jpg',
    'Lakshi Kothmale Heritage Gift Box with 750ml and 375ml bottles on a mossy teakwood ledge',
    'gift-collage',
    true,
    true,
    4
  )
on conflict (id) do nothing;

insert into public.site_settings (
  id,
  whatsapp_number,
  whatsapp_display,
  address,
  facebook_page_name,
  facebook_page_url,
  delivery_note
)
values (
  1,
  '94788100755',
  '+94 78 810 0755',
  '32/3A, Siyane Road, Gampaha, Sri Lanka',
  'Lakshi Kithul Products',
  'https://www.facebook.com/profile.php?id=61597913414088',
  'Delivery fee confirmed directly on WhatsApp.'
)
on conflict (id) do nothing;

-- ============================================================================
-- 7. Promote Your Admin User (run manually AFTER creating the user in Auth)
-- ============================================================================
-- 1. In Supabase Dashboard -> Authentication -> Users -> Add user (email + password).
-- 2. Replace 'your-admin@email.com' below and run this statement once:
--
-- UPDATE auth.users
-- SET raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
-- WHERE email = 'your-admin@email.com';
--
-- 3. Sign out and sign back in on the admin panel so your JWT refreshes with the new claim.
