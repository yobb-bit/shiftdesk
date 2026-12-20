-- ShiftDesk Multi-Tenant Schema & Row Level Security (Supabase / Postgres)
-- Run in Supabase SQL Editor or via `supabase db push`

create extension if not exists "pgcrypto";

-- 1. Workspaces (store / ops team tenant)
create table if not exists public.workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  sla_first_response_mins int not null default 15,
  store_policies_md text not null default '',
  discord_guild_id text,
  discord_handoff_channel_id text,
  shopify_domain text,
  created_at timestamptz not null default now()
);

-- 2. Workspace Members (RBAC + live shift state)
create table if not exists public.workspace_members (
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  display_name text not null,
  role text not null check (role in ('owner', 'lead', 'agent')),
  on_shift boolean not null default false,
  created_at timestamptz not null default now(),
  primary key (workspace_id, user_id)
);

-- 3. Customers (cross-channel identity graph)
create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  display_name text not null,
  primary_email text,
  discord_user_id text,
  discord_username text,
  external_handle text,
  shopify_customer_id text,
  lifetime_value_cents int not null default 0,
  risk_flag text not null default 'none' check (risk_flag in ('none', 'watch', 'high_risk')),
  notes text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_customers_workspace_email on public.customers(workspace_id, lower(primary_email));
create index if not exists idx_customers_workspace_discord on public.customers(workspace_id, discord_user_id);

-- 4. Orders (synced from Shopify / external storefront)
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  customer_id uuid references public.customers(id) on delete set null,
  external_order_id text not null,
  order_number text not null,
  payment_status text not null check (payment_status in ('paid', 'pending', 'refunded', 'disputed')),
  fulfillment_state text not null check (
    fulfillment_state in ('unclaimed', 'claimed', 'restocking', 'delivering', 'delivered', 'issue')
  ),
  stock_tier text not null default 'normal' check (stock_tier in ('priority', 'partial', 'empty', 'normal')),
  items jsonb not null default '[]'::jsonb,
  total_cents int not null default 0,
  currency text not null default 'USD',
  assigned_fulfiller text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (workspace_id, external_order_id)
);

create index if not exists idx_orders_workspace_number on public.orders(workspace_id, order_number);

-- 5. Conversations (unified multi-channel ticket)
create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  customer_id uuid not null references public.customers(id) on delete cascade,
  linked_order_id uuid references public.orders(id) on delete set null,
  subject text not null,
  status text not null default 'open' check (status in ('open', 'pending', 'snoozed', 'resolved')),
  priority text not null default 'normal' check (priority in ('low', 'normal', 'high', 'urgent')),
  primary_channel text not null check (primary_channel in ('discord', 'email', 'shopify_chat')),
  assigned_to uuid references auth.users(id) on delete set null,
  tags text[] not null default '{}',
  first_response_due_at timestamptz,
  first_responded_at timestamptz,
  last_message_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists idx_conversations_queue on public.conversations(workspace_id, status, last_message_at desc);

-- 6. Messages (inbound, outbound, and internal notes with idempotency)
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  external_message_id text,
  channel text not null check (channel in ('discord', 'email', 'shopify_chat', 'internal_note')),
  direction text not null check (direction in ('inbound', 'outbound', 'internal')),
  sender_name text not null,
  sender_id text,
  body text not null,
  ai_assisted boolean not null default false,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique (workspace_id, external_message_id)
);

create index if not exists idx_messages_conversation on public.messages(conversation_id, created_at asc);

-- 7. Macros (slash templates with live variable interpolation)
create table if not exists public.macros (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  shortcut text not null,
  title text not null,
  body_template text not null,
  auto_tags text[] not null default '{}',
  usage_count int not null default 0,
  created_at timestamptz not null default now(),
  unique (workspace_id, shortcut)
);

-- 8. Shift Handoffs (end-of-shift operational summaries)
create table if not exists public.shift_handoffs (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  created_by uuid references auth.users(id) on delete set null,
  shift_label text not null,
  summary_md text not null,
  metrics jsonb not null default '{}'::jsonb,
  posted_to_discord boolean not null default false,
  created_at timestamptz not null default now()
);

-- Helper function to avoid recursive RLS lookups
create or replace function public.is_workspace_member(ws_id uuid)
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1
    from public.workspace_members
    where workspace_id = ws_id
      and user_id = auth.uid()
  );
$$;

-- Enable Row Level Security on every table
alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;
alter table public.customers enable row level security;
alter table public.orders enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.macros enable row level security;
alter table public.shift_handoffs enable row level security;

-- Workspace policies
create policy "workspace_members_select" on public.workspaces
  for select using (public.is_workspace_member(id));

create policy "workspace_members_self_select" on public.workspace_members
  for select using (public.is_workspace_member(workspace_id));

-- Tenant-scoped policies across all operational tables
create policy "customers_tenant_all" on public.customers
  for all using (public.is_workspace_member(workspace_id))
  with check (public.is_workspace_member(workspace_id));

create policy "orders_tenant_all" on public.orders
  for all using (public.is_workspace_member(workspace_id))
  with check (public.is_workspace_member(workspace_id));

create policy "conversations_tenant_all" on public.conversations
  for all using (public.is_workspace_member(workspace_id))
  with check (public.is_workspace_member(workspace_id));

create policy "messages_tenant_all" on public.messages
  for all using (public.is_workspace_member(workspace_id))
  with check (public.is_workspace_member(workspace_id));

create policy "macros_tenant_all" on public.macros
  for all using (public.is_workspace_member(workspace_id))
  with check (public.is_workspace_member(workspace_id));

create policy "shift_handoffs_tenant_all" on public.shift_handoffs
  for all using (public.is_workspace_member(workspace_id))
  with check (public.is_workspace_member(workspace_id));

-- Realtime publication for live 3-pane cockpit synchronization
alter publication supabase_realtime add table public.conversations;
alter publication supabase_realtime add table public.messages;
alter publication supabase_realtime add table public.orders;
