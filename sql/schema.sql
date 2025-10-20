-- Create links table and RLS
create table if not exists public.links (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) not null,
  original_url text not null,
  short_code text not null,
  click_count integer default 0,
  created_at timestamptz default now()
);

create unique index if not exists idx_links_short_code on public.links (short_code);

alter table public.links enable row level security;

create policy "allow_user_manage_own_links" on public.links
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
