-- ============================================================
-- Products (server-side catalog)
-- ============================================================
create table if not exists public.products (
  id text primary key,
  product_group text not null default 'premium',
  duration_days integer not null,
  price_amount numeric(10, 2) not null,
  price_currency text not null default 'RUB',
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

insert into public.products (id, product_group, duration_days, price_amount, price_currency, sort_order)
values
  ('premium_monthly', 'premium', 30,  179.00, 'RUB', 1),
  ('premium_yearly',  'premium', 365, 1428.00, 'RUB', 2)
on conflict (id) do nothing;

-- ============================================================
-- Subscriptions (user entitlement)
-- ============================================================
create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,

  product_group text not null default 'premium',
  product_id text references public.products(id),

  status text not null default 'inactive'
    check (status in (
      'inactive',
      'active',
      'cancelled',
      'expired',
      'past_due',
      'grace'
    )),

  started_at timestamptz,
  expires_at timestamptz,
  cancelled_at timestamptz,

  auto_renew boolean not null default true,

  provider text
    check (provider is null or provider in (
      'robokassa',
      'rustore_pay',
      'google_play_billing',
      'apple_iap',
      'manual'
    )),

  provider_data jsonb not null default '{}'::jsonb,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint subscriptions_user_product_group_unique unique (user_id, product_group)
);

create index if not exists subscriptions_user_id_status_idx
  on public.subscriptions (user_id, status);

create index if not exists subscriptions_expires_at_idx
  on public.subscriptions (expires_at)
  where status in ('active', 'cancelled', 'grace');

create index if not exists subscriptions_provider_idx
  on public.subscriptions (provider)
  where provider is not null;

-- ============================================================
-- Payments (payment events)
-- ============================================================
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  subscription_id uuid references public.subscriptions(id) on delete set null,

  product_id text references public.products(id),
  product_group text not null default 'premium',

  amount numeric(10, 2) not null,
  currency text not null default 'RUB',

  status text not null default 'pending'
    check (status in (
      'pending',
      'completed',
      'failed',
      'refunded',
      'cancelled'
    )),

  provider text not null
    check (provider in (
      'robokassa',
      'rustore_pay',
      'google_play_billing',
      'apple_iap',
      'manual'
    )),

  external_id text,
  external_parent_id text,

  provider_data jsonb not null default '{}'::jsonb,

  paid_at timestamptz,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists payments_provider_external_id_unique
  on public.payments (provider, external_id)
  where external_id is not null;

create index if not exists payments_user_id_idx
  on public.payments (user_id);

create index if not exists payments_subscription_id_idx
  on public.payments (subscription_id);

create index if not exists payments_status_idx
  on public.payments (status);

-- ============================================================
-- Triggers
-- ============================================================
create trigger products_updated_at
  before update on public.products
  for each row
  execute function public.update_updated_at_column();

create trigger subscriptions_updated_at
  before update on public.subscriptions
  for each row
  execute function public.update_updated_at_column();

create trigger payments_updated_at
  before update on public.payments
  for each row
  execute function public.update_updated_at_column();

-- ============================================================
-- Helpers
-- ============================================================
create or replace function public.is_user_premium(p_user_id uuid default auth.uid())
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.subscriptions
    where user_id = p_user_id
      and product_group = 'premium'
      and status in ('active', 'cancelled', 'grace')
      and (expires_at is null or expires_at > now())
  );
$$;

grant execute on function public.is_user_premium(uuid) to authenticated;

create or replace function public.has_entitlement(
  p_product_group text,
  p_user_id uuid default auth.uid()
)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.subscriptions
    where user_id = p_user_id
      and product_group = p_product_group
      and status in ('active', 'cancelled', 'grace')
      and (expires_at is null or expires_at > now())
  );
$$;

grant execute on function public.has_entitlement(text, uuid) to authenticated;

-- ============================================================
-- RLS
-- ============================================================
alter table public.products enable row level security;
alter table public.subscriptions enable row level security;
alter table public.payments enable row level security;

create policy "Products are viewable by everyone"
  on public.products
  for select
  using (true);

create policy "Users can view own subscriptions"
  on public.subscriptions
  for select
  using (auth.uid() = user_id);

create policy "Users can view own payments"
  on public.payments
  for select
  using (auth.uid() = user_id);

-- Writes only via service_role (Edge Functions)
