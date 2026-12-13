-- Daftar akun yang boleh mengakses data
create table public.allowed_users (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.allowed_users enable row level security;

create function public.is_allowed()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.allowed_users where user_id = auth.uid()
  );
$$;
revoke execute on function public.is_allowed() from public, anon;
grant execute on function public.is_allowed() to authenticated;

-- Catatan belajar
create table public.study_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  color text not null default '#F4D35E',
  icon text,
  created_at timestamptz not null default now()
);

create table public.notes (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.study_categories(id) on delete set null,
  title text not null,
  content text not null default '',
  pinned boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Keuangan
create table public.finance_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  type text not null check (type in ('income', 'expense'))
);

create table public.transactions (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.finance_categories(id) on delete set null,
  type text not null check (type in ('income', 'expense')),
  amount bigint not null check (amount > 0),
  note text,
  trx_date date not null,
  created_at timestamptz not null default now()
);

-- Rencana
create table public.plans (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  due_date date,
  created_at timestamptz not null default now()
);

create table public.plan_items (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null references public.plans(id) on delete cascade,
  title text not null,
  status text not null default 'ongoing'
    check (status in ('ongoing', 'success', 'failed', 'postponed')),
  fail_reason text,
  position int not null default 0
);

-- Keamanan: aktifkan RLS dan batasi ke akun yang terdaftar
do $$
declare t text;
begin
  foreach t in array array[
    'study_categories', 'notes', 'finance_categories',
    'transactions', 'plans', 'plan_items'
  ]
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon', t);
    execute format(
      'grant select, insert, update, delete on public.%I to authenticated', t);
    execute format(
      'create policy "akses_pemilik" on public.%I for all to authenticated
       using (public.is_allowed()) with check (public.is_allowed())', t);
  end loop;
end $$;
