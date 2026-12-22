begin;
create table public.mage_saves (
 owner uuid primary key default auth.uid() references auth.users on delete cascade,
 payload text not null check (octet_length(payload)<=2000000),
 revision uuid not null default gen_random_uuid(),
 stamp timestamptz not null default now()
);
create table public.mage_notes (
 id uuid primary key default gen_random_uuid(),
 category text not null check(length(category)<=20),
 message text not null check(length(trim(message)) between 1 and 600),
 context text not null check(length(context)<=120),
 stamp timestamptz not null default now()
);
create table public.mage_scores (
 owner uuid primary key default auth.uid() references auth.users on delete cascade,
 nickname text not null check(length(trim(nickname)) between 1 and 12),
 depth integer not null check(depth between 1 and 100)
);
alter table public.mage_saves enable row level security;
alter table public.mage_notes enable row level security;
alter table public.mage_scores enable row level security;
revoke all on public.mage_saves,public.mage_notes,public.mage_scores from public,anon,authenticated;
grant select,insert,update on public.mage_saves to authenticated;
create policy private_slot on public.mage_saves for all to authenticated using(owner=auth.uid()) with check(owner=auth.uid());
grant insert(category,message,context) on public.mage_notes to anon,authenticated;
create policy write_only on public.mage_notes for insert to anon,authenticated with check(true);
grant select,insert,update,delete on public.mage_scores to authenticated;
create policy own on public.mage_scores for all to authenticated using(owner=auth.uid()) with check(owner=auth.uid());
create function public.mage_top() returns table(nickname text, depth integer) language sql stable security definer set search_path = '' as $$ select s.nickname,s.depth from public.mage_scores s order by s.depth desc limit 20 $$;
revoke all on function public.mage_top() from public,anon;
grant execute on function public.mage_top() to authenticated;
commit;
