-- Run this in Supabase SQL Editor
-- It creates all required tables for the MunshiG app.

create extension if not exists pgcrypto;

create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  "userId" uuid not null references auth.users(id) on delete cascade,
  dob date,
  "monthlyIncome" numeric(14,2),
  "monthlyBudget" numeric(14,2),
  type text,
  "moneyInPocket" numeric(14,2) default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  "userId" uuid not null references auth.users(id) on delete cascade,
  title text not null,
  amount numeric(14,2) not null,
  category text,
  "paymentMethod" text,
  type text not null check (type in ('income','expense','transfer','refund')),
  description text,
  date timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table if not exists public.chat_history (
  id uuid primary key default gen_random_uuid(),
  "userId" uuid not null references auth.users(id) on delete cascade,
  content text not null,
  sender text not null check (sender in ('user','bot')),
  date timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table if not exists public.stocks (
  id uuid primary key default gen_random_uuid(),
  "userId" uuid not null references auth.users(id) on delete cascade,
  code text not null,
  amount numeric(14,2) not null check (amount >= 0),
  created_at timestamptz not null default now()
);

create index if not exists idx_users_userid on public.users ("userId");
create index if not exists idx_transactions_userid on public.transactions ("userId");
create index if not exists idx_transactions_date on public.transactions (date desc);
create index if not exists idx_chat_history_userid on public.chat_history ("userId");
create index if not exists idx_chat_history_date on public.chat_history (date desc);
create index if not exists idx_stocks_userid on public.stocks ("userId");

alter table public.users enable row level security;
alter table public.transactions enable row level security;
alter table public.chat_history enable row level security;
alter table public.stocks enable row level security;

drop policy if exists users_select_own on public.users;
create policy users_select_own
on public.users for select
using (auth.uid() = "userId");

drop policy if exists users_insert_own on public.users;
create policy users_insert_own
on public.users for insert
with check (auth.uid() = "userId");

drop policy if exists users_update_own on public.users;
create policy users_update_own
on public.users for update
using (auth.uid() = "userId")
with check (auth.uid() = "userId");

drop policy if exists transactions_select_own on public.transactions;
create policy transactions_select_own
on public.transactions for select
using (auth.uid() = "userId");

drop policy if exists transactions_insert_own on public.transactions;
create policy transactions_insert_own
on public.transactions for insert
with check (auth.uid() = "userId");

drop policy if exists transactions_update_own on public.transactions;
create policy transactions_update_own
on public.transactions for update
using (auth.uid() = "userId")
with check (auth.uid() = "userId");

drop policy if exists transactions_delete_own on public.transactions;
create policy transactions_delete_own
on public.transactions for delete
using (auth.uid() = "userId");

drop policy if exists chat_select_own on public.chat_history;
create policy chat_select_own
on public.chat_history for select
using (auth.uid() = "userId");

drop policy if exists chat_insert_own on public.chat_history;
create policy chat_insert_own
on public.chat_history for insert
with check (auth.uid() = "userId");

drop policy if exists chat_update_own on public.chat_history;
create policy chat_update_own
on public.chat_history for update
using (auth.uid() = "userId")
with check (auth.uid() = "userId");

drop policy if exists chat_delete_own on public.chat_history;
create policy chat_delete_own
on public.chat_history for delete
using (auth.uid() = "userId");

drop policy if exists stocks_select_own on public.stocks;
create policy stocks_select_own
on public.stocks for select
using (auth.uid() = "userId");

drop policy if exists stocks_insert_own on public.stocks;
create policy stocks_insert_own
on public.stocks for insert
with check (auth.uid() = "userId");

drop policy if exists stocks_update_own on public.stocks;
create policy stocks_update_own
on public.stocks for update
using (auth.uid() = "userId")
with check (auth.uid() = "userId");

drop policy if exists stocks_delete_own on public.stocks;
create policy stocks_delete_own
on public.stocks for delete
using (auth.uid() = "userId");
