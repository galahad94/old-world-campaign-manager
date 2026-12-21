-- Old World Campaign Manager: eerste databaseschema voor Supabase.
-- Voer dit uit in de SQL Editor van een nieuw Supabase-project.

create extension if not exists pgcrypto;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  faction text,
  avatar_url text,
  created_at timestamptz not null default now()
);

create table public.campaigns (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_by uuid not null references auth.users(id),
  status text not null default 'draft' check (status in ('draft','active','archived')),
  created_at timestamptz not null default now()
);

create table public.campaign_members (
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'player' check (role in ('player','admin')),
  joined_at timestamptz not null default now(),
  primary key (campaign_id, user_id)
);

create table public.campaign_rules (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  category text not null default 'Algemeen',
  title text not null,
  body text not null default '',
  updated_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.army_entries (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  player_id uuid not null references auth.users(id),
  points_slot integer not null check (points_slot in (500,750,1000,1250,1500,1750,2000)),
  entry_name text not null,
  faction text,
  game_mode text,
  original_list text not null default '',
  parsed_data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique (campaign_id, player_id, points_slot)
);

create table public.map_drafts (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  name text not null,
  columns integer not null default 10,
  rows integer not null default 10,
  grid_data jsonb not null default '{}'::jsonb,
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

-- Enable row-level security.
alter table public.profiles enable row level security;
alter table public.campaigns enable row level security;
alter table public.campaign_members enable row level security;
alter table public.campaign_rules enable row level security;
alter table public.army_entries enable row level security;
alter table public.map_drafts enable row level security;

-- A user can read/update their own profile.
create policy "profile select own" on public.profiles for select using (auth.uid() = id);
create policy "profile insert own" on public.profiles for insert with check (auth.uid() = id);
create policy "profile update own" on public.profiles for update using (auth.uid() = id);

-- SECURITY DEFINER helper avoids recursive RLS checks on campaign_members.
create or replace function public.is_campaign_member(target_campaign uuid)
returns boolean
language sql stable security definer
set search_path = public
as $$
  select exists (
    select 1 from public.campaign_members m
    where m.campaign_id = target_campaign and m.user_id = auth.uid()
  );
$$;

-- Campaign members can see their campaigns and membership.
create policy "members see campaigns" on public.campaigns for select
using (public.is_campaign_member(id));
create policy "creator creates campaign" on public.campaigns for insert
with check (created_by = auth.uid());
create policy "members see membership" on public.campaign_members for select
using (public.is_campaign_member(campaign_id));
create policy "creator adds first member" on public.campaign_members for insert
with check (
  user_id = auth.uid()
  or exists (select 1 from public.campaigns c where c.id = campaign_id and c.created_by = auth.uid())
);

-- Shared editing: all members can read/write campaign rules, armies and map drafts.
create policy "members read rules" on public.campaign_rules for select
using (exists (select 1 from public.campaign_members m where m.campaign_id = campaign_id and m.user_id = auth.uid()));
create policy "members add rules" on public.campaign_rules for insert
with check (exists (select 1 from public.campaign_members m where m.campaign_id = campaign_id and m.user_id = auth.uid()));
create policy "members edit rules" on public.campaign_rules for update
using (exists (select 1 from public.campaign_members m where m.campaign_id = campaign_id and m.user_id = auth.uid()));

create policy "members read armies" on public.army_entries for select
using (exists (select 1 from public.campaign_members m where m.campaign_id = campaign_id and m.user_id = auth.uid()));
create policy "members add armies" on public.army_entries for insert
with check (exists (select 1 from public.campaign_members m where m.campaign_id = campaign_id and m.user_id = auth.uid()));
-- Intentionally no UPDATE or DELETE policy for army_entries: entries are immutable.

create policy "members read maps" on public.map_drafts for select
using (exists (select 1 from public.campaign_members m where m.campaign_id = campaign_id and m.user_id = auth.uid()));
create policy "members add maps" on public.map_drafts for insert
with check (exists (select 1 from public.campaign_members m where m.campaign_id = campaign_id and m.user_id = auth.uid()));
create policy "members edit maps" on public.map_drafts for update
using (exists (select 1 from public.campaign_members m where m.campaign_id = campaign_id and m.user_id = auth.uid()));

-- Create a profile automatically when a new auth user registers.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'display_name',''));
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();
