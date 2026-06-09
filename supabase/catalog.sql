create table if not exists public.products (
  id text primary key,
  name text not null,
  brand text not null,
  category text not null check (
    category in ('care', 'makeup', 'tone', 'cleansing', 'spf', 'hair', 'sets')
  ),
  price numeric(10, 2) not null check (price > 0),
  old_price numeric(10, 2) check (old_price is null or old_price > 0),
  image text not null,
  stock_status text not null default 'in_stock' check (
    stock_status in ('in_stock', 'low_stock', 'out_of_stock')
  ),
  promo_sections text[] not null default '{}',
  volume text,
  tag text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint products_promo_sections_valid check (
    promo_sections <@ array['hit', 'new', 'discount']::text[]
  )
);

create index if not exists products_brand_name_idx
  on public.products (brand, name);

create index if not exists products_created_at_idx
  on public.products (created_at desc);

create index if not exists products_category_idx
  on public.products (category);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists products_set_updated_at on public.products;

create trigger products_set_updated_at
before update on public.products
for each row
execute function public.set_updated_at();

revoke execute on function public.set_updated_at() from public, anon, authenticated;

alter table public.products enable row level security;

drop policy if exists "Products are readable by everyone" on public.products;

create policy "Products are readable by everyone"
on public.products
for select
to anon, authenticated
using (true);

grant select on table public.products to anon, authenticated;
grant select, insert, update, delete on table public.products to service_role;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'product-images',
  'product-images',
  true,
  4194304,
  array['image/jpeg', 'image/png', 'image/webp']::text[]
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Product images are publicly readable" on storage.objects;

create policy "Product images are publicly readable"
on storage.objects
for select
to anon, authenticated
using (bucket_id = 'product-images');
