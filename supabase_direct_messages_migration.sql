-- ON CALL: private direct messages (run once after the original setup script)
create table if not exists public.direct_messages (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references auth.users(id) on delete cascade,
  recipient_id uuid not null references auth.users(id) on delete cascade,
  message text not null check (char_length(message) between 1 and 4000),
  created_at timestamptz not null default now(),
  constraint direct_messages_distinct_participants check (sender_id <> recipient_id)
);

alter table public.direct_messages enable row level security;

drop policy if exists "participants read direct messages" on public.direct_messages;
create policy "participants read direct messages"
on public.direct_messages for select to authenticated
using (auth.uid() = sender_id or auth.uid() = recipient_id);

drop policy if exists "sender creates direct messages" on public.direct_messages;
create policy "sender creates direct messages"
on public.direct_messages for insert to authenticated
with check (auth.uid() = sender_id and auth.uid() <> recipient_id);

drop policy if exists "sender deletes direct messages" on public.direct_messages;
create policy "sender deletes direct messages"
on public.direct_messages for delete to authenticated
using (auth.uid() = sender_id);

do $$
begin
  alter publication supabase_realtime add table public.direct_messages;
exception when duplicate_object then null;
when undefined_object then null;
end $$;

create index if not exists direct_messages_sender_created_idx
  on public.direct_messages (sender_id, created_at);
create index if not exists direct_messages_recipient_created_idx
  on public.direct_messages (recipient_id, created_at);

grant select, insert, delete on public.direct_messages to authenticated;
