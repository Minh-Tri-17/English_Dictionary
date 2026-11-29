-- ============================================================================
-- LexiKeep — Supabase Database Schema & Row Level Security (RLS)
-- Hướng dẫn: Copy toàn bộ nội dung file này -> Dán vào Supabase SQL Editor -> Run
-- ============================================================================

create table if not exists public.user_topics (
  user_id uuid not null references auth.users(id) on delete cascade,
  id text not null,
  name text not null,
  description text default '',
  icon text default 'folder',
  color text default '#4f46e5',
  sentences jsonb not null default '[]'::jsonb,
  words jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

-- Cấp quyền đọc/ghi bảng cho người dùng đã đăng nhập (bắt buộc trên Supabase bản mới)
grant usage on schema public to authenticated;
grant select, insert, update, delete on table public.user_topics to authenticated;

-- Bật bảo mật Row Level Security (mỗi tài khoản chỉ thấy & sửa dữ liệu của chính mình)
alter table public.user_topics enable row level security;

drop policy if exists "Users can view their own topics" on public.user_topics;
create policy "Users can view their own topics"
  on public.user_topics for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert their own topics" on public.user_topics;
create policy "Users can insert their own topics"
  on public.user_topics for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own topics" on public.user_topics;
create policy "Users can update their own topics"
  on public.user_topics for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own topics" on public.user_topics;
create policy "Users can delete their own topics"
  on public.user_topics for delete
  using (auth.uid() = user_id);

-- Tự động cập nhật updated_at khi chỉnh sửa
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_user_topics_updated_at on public.user_topics;
create trigger set_user_topics_updated_at
  before update on public.user_topics
  for each row execute function public.handle_updated_at();
