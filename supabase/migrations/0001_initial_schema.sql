-- Content Tracker: initial schema
-- Personal project. Every row belongs to one owner; RLS enforces it.

create type idea_status as enum ('idea', 'scripting', 'ready', 'scheduled', 'published', 'reviewed');
create type post_status as enum ('draft', 'scheduled', 'published');

create table public.ideas (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid(),
  title text not null,
  topic text,
  hook text,
  status idea_status not null default 'idea',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.scripts (
  id uuid primary key default gen_random_uuid(),
  idea_id uuid not null references public.ideas (id) on delete cascade,
  body text not null default '',
  version int not null default 1,
  updated_at timestamptz not null default now()
);

create table public.captions (
  id uuid primary key default gen_random_uuid(),
  idea_id uuid not null references public.ideas (id) on delete cascade,
  body text not null default '',
  hashtags text[] not null default '{}',
  variant_label text
);

create table public.posts (
  id uuid primary key default gen_random_uuid(),
  idea_id uuid not null references public.ideas (id) on delete cascade,
  platform text not null default 'instagram',
  scheduled_at timestamptz,
  published_at timestamptz,
  url text,
  status post_status not null default 'draft'
);

create table public.engagement_snapshots (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts (id) on delete cascade,
  captured_at timestamptz not null default now(),
  views int not null default 0 check (views >= 0),
  likes int not null default 0 check (likes >= 0),
  saves int not null default 0 check (saves >= 0),
  comments int not null default 0 check (comments >= 0),
  non_follower_views int not null default 0 check (non_follower_views >= 0),
  avg_watch_seconds numeric check (avg_watch_seconds >= 0)
);

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts (id) on delete cascade,
  what_worked text,
  what_to_repeat text,
  next_action text,
  created_at timestamptz not null default now()
);

create index ideas_owner_status_idx on public.ideas (owner_id, status);
create index posts_idea_idx on public.posts (idea_id);
create index engagement_post_captured_idx on public.engagement_snapshots (post_id, captured_at desc);

alter table public.ideas enable row level security;
alter table public.scripts enable row level security;
alter table public.captions enable row level security;
alter table public.posts enable row level security;
alter table public.engagement_snapshots enable row level security;
alter table public.reviews enable row level security;

create policy "owners manage their ideas" on public.ideas
  for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());

create policy "owners manage scripts via idea" on public.scripts
  for all using (exists (select 1 from public.ideas i where i.id = idea_id and i.owner_id = auth.uid()))
  with check (exists (select 1 from public.ideas i where i.id = idea_id and i.owner_id = auth.uid()));

create policy "owners manage captions via idea" on public.captions
  for all using (exists (select 1 from public.ideas i where i.id = idea_id and i.owner_id = auth.uid()))
  with check (exists (select 1 from public.ideas i where i.id = idea_id and i.owner_id = auth.uid()));

create policy "owners manage posts via idea" on public.posts
  for all using (exists (select 1 from public.ideas i where i.id = idea_id and i.owner_id = auth.uid()))
  with check (exists (select 1 from public.ideas i where i.id = idea_id and i.owner_id = auth.uid()));

create policy "owners manage snapshots via post" on public.engagement_snapshots
  for all using (exists (
    select 1 from public.posts p join public.ideas i on i.id = p.idea_id
    where p.id = post_id and i.owner_id = auth.uid()))
  with check (exists (
    select 1 from public.posts p join public.ideas i on i.id = p.idea_id
    where p.id = post_id and i.owner_id = auth.uid()));

create policy "owners manage reviews via post" on public.reviews
  for all using (exists (
    select 1 from public.posts p join public.ideas i on i.id = p.idea_id
    where p.id = post_id and i.owner_id = auth.uid()))
  with check (exists (
    select 1 from public.posts p join public.ideas i on i.id = p.idea_id
    where p.id = post_id and i.owner_id = auth.uid()));
