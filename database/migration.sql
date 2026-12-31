create table public.shop(id int primary key check(id=1), rev int not null default 0, data jsonb not null);
alter table public.shop enable row level security;
revoke all on public.shop from anon, authenticated;
grant select,update on public.shop to authenticated;
create policy owner_only on public.shop for all to authenticated
using ((select auth.uid())='401b0c09-087c-47e6-8569-8bd0bc08af6f'::uuid)
with check ((select auth.uid())='401b0c09-087c-47e6-8569-8bd0bc08af6f'::uuid);
