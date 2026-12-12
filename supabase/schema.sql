-- GRAMSETU AI — Supabase PostgreSQL Schema
-- Run this in your Supabase SQL Editor (https://msccdvbsoezispviuohs.supabase.co)

create table if not exists categories (
  id text primary key,
  name text not null,
  subtitle text,
  accent text,
  bg text,
  "visualType" text
);

create table if not exists sellers (
  id text primary key,
  name text not null,
  "shopName" text not null,
  village text,
  district text,
  state text,
  status text default 'pending',
  "publicConsent" boolean default true,
  "isSample" boolean default true,
  rating numeric default 0,
  joined text,
  story text,
  process text
);

create table if not exists products (
  id text primary key,
  title text not null,
  "categoryId" text references categories(id),
  "sellerId" text references sellers(id),
  "retailPrice" numeric not null,
  "wholesalePrice" numeric not null,
  "minWholesaleQty" integer not null default 10,
  "physicalStock" integer not null default 0,
  "reservedStock" integer not null default 0,
  "futureCapacity" integer not null default 0,
  "committedCapacity" integer not null default 0,
  stock integer not null default 0,
  unit text not null default 'piece',
  badge text,
  "makerPassId" text,
  "isSample" boolean default true,
  rating numeric default 4.8,
  "reviewsCount" integer default 0,
  "visualType" text,
  "imageUrl" text,
  description text,
  "pricingTiers" jsonb default '[]'::jsonb
);

alter table products add column if not exists "imageUrl" text;
alter table products add column if not exists "parentProductId" text;
alter table products add column if not exists variety text;
alter table products add column if not exists grade text;
alter table products add column if not exists "pooledOptIn" boolean default true;

create table if not exists rfqs (
  id text primary key,
  title text not null,
  "categoryId" text,
  unit text not null,
  quantity integer not null,
  "qualityGrade" text,
  "allowPartial" boolean default true,
  "targetPrice" numeric,
  "sampleRequired" boolean default true,
  "deliveryLocation" text,
  deadline text,
  "buyerName" text,
  status text default 'Matching',
  "isSample" boolean default false,
  "createdAt" text
);

alter table rfqs add column if not exists "productId" text;
alter table rfqs add column if not exists "parentProductId" text;
alter table rfqs add column if not exists "buyerPhone" text;
alter table rfqs add column if not exists "paymentMethod" text;
alter table rfqs add column if not exists "paymentStatus" text;

create table if not exists offers (
  id text primary key,
  "rfqId" text references rfqs(id),
  "sellerId" text references sellers(id),
  "productId" text references products(id),
  "readyQty" integer default 0,
  "futureQty" integer default 0,
  "offeredQty" integer not null,
  "ratePerUnit" numeric not null,
  "dispatchDate" text,
  "sampleStatus" text default 'Pending',
  selected boolean default false,
  status text default 'Offer Received',
  "isSample" boolean default false
);

create table if not exists main_orders (
  id text primary key,
  "rfqId" text,
  title text,
  "buyerName" text,
  unit text,
  "requestedQty" integer,
  "confirmedQty" integer,
  "shortfallQty" integer,
  "weightedAvgRate" numeric,
  "totalValue" numeric,
  status text,
  "createdAt" text,
  "subOrderIds" jsonb default '[]'::jsonb
);

create table if not exists sub_orders (
  id text primary key,
  "mainOrderId" text references main_orders(id),
  "sellerId" text,
  "sellerName" text,
  "productId" text,
  "productTitle" text,
  unit text,
  "readyQty" integer,
  "futureQty" integer,
  qty integer,
  "ratePerUnit" numeric,
  "lineTotal" numeric,
  "dispatchDate" text,
  "qcStatus" text,
  status text
);

alter table sub_orders add column if not exists "deliveryLocation" text;

create table if not exists orders (
  id text primary key,
  "buyerName" text,
  "buyerType" text,
  "createdAt" text,
  "sellerId" text,
  "sellerName" text,
  items jsonb default '[]'::jsonb,
  total numeric,
  "paymentMethod" text,
  status text
);

alter table orders add column if not exists "buyerPhone" text;
alter table orders add column if not exists "deliveryAddress" text;

create table if not exists enquiries (
  id text primary key,
  "productId" text,
  "productTitle" text,
  "sellerId" text,
  "buyerName" text,
  "requestedQty" integer,
  "targetPrice" numeric,
  message text,
  status text,
  "createdAt" text
);

create table if not exists audit_logs (
  id text primary key,
  timestamp text,
  actor text,
  action text
);

create table if not exists reviews (
  id text primary key,
  "orderId" text,
  "productId" text,
  "buyerName" text,
  rating integer not null,
  comment text,
  "createdAt" text
);

create table if not exists profiles (
  id text primary key,
  email text,
  "fullName" text,
  role text not null default 'buyer',
  "shopName" text,
  village text,
  district text,
  state text,
  "createdAt" text
);

alter table profiles add column if not exists phone text;
alter table profiles add column if not exists "entityType" text;
alter table profiles add column if not exists "sellingCategories" jsonb default '[]'::jsonb;
alter table profiles add column if not exists "deliveryAddress" text;
alter table profiles add column if not exists pincode text;
alter table profiles add column if not exists block text;
alter table profiles add column if not exists "avatarUrl" text;
alter table profiles add column if not exists addresses jsonb default '[]'::jsonb;

alter table sellers add column if not exists "entityType" text;
alter table sellers add column if not exists "sellingCategories" jsonb default '[]'::jsonb;
alter table sellers add column if not exists "sellerCategory" text;
alter table sellers add column if not exists mobile text;
alter table sellers add column if not exists email text;
alter table sellers add column if not exists block text;
alter table sellers add column if not exists "rejectionReason" text;

-- Enable RLS with open hackathon demo policies (tighten with auth.uid() for production)
alter table categories enable row level security;
alter table sellers enable row level security;
alter table products enable row level security;
alter table rfqs enable row level security;
alter table offers enable row level security;
alter table main_orders enable row level security;
alter table sub_orders enable row level security;
alter table orders enable row level security;
alter table enquiries enable row level security;
alter table audit_logs enable row level security;
alter table reviews enable row level security;
alter table profiles enable row level security;

drop policy if exists "Demo full access categories" on categories;
create policy "Demo full access categories" on categories for all using (true) with check (true);
drop policy if exists "Demo full access sellers" on sellers;
create policy "Demo full access sellers" on sellers for all using (true) with check (true);
drop policy if exists "Demo full access products" on products;
create policy "Demo full access products" on products for all using (true) with check (true);
drop policy if exists "Demo full access rfqs" on rfqs;
create policy "Demo full access rfqs" on rfqs for all using (true) with check (true);
drop policy if exists "Demo full access offers" on offers;
create policy "Demo full access offers" on offers for all using (true) with check (true);
drop policy if exists "Demo full access main_orders" on main_orders;
create policy "Demo full access main_orders" on main_orders for all using (true) with check (true);
drop policy if exists "Demo full access sub_orders" on sub_orders;
create policy "Demo full access sub_orders" on sub_orders for all using (true) with check (true);
drop policy if exists "Demo full access orders" on orders;
create policy "Demo full access orders" on orders for all using (true) with check (true);
drop policy if exists "Demo full access enquiries" on enquiries;
create policy "Demo full access enquiries" on enquiries for all using (true) with check (true);
drop policy if exists "Demo full access audit_logs" on audit_logs;
create policy "Demo full access audit_logs" on audit_logs for all using (true) with check (true);
drop policy if exists "Demo full access reviews" on reviews;
create policy "Demo full access reviews" on reviews for all using (true) with check (true);
drop policy if exists "Demo full access profiles" on profiles;
create policy "Demo full access profiles" on profiles for all using (true) with check (true);

-- Supabase Storage bucket for direct product image uploads
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

drop policy if exists "Public read product-images" on storage.objects;
create policy "Public read product-images"
  on storage.objects for select
  using (bucket_id = 'product-images');

drop policy if exists "Public upload product-images" on storage.objects;
create policy "Public upload product-images"
  on storage.objects for insert
  with check (bucket_id = 'product-images');

grant usage on schema public to anon, authenticated;
grant all on all tables in schema public to anon, authenticated;
grant all on all sequences in schema public to anon, authenticated;
