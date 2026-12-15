-- 일정관리 앱 데이터베이스 스키마
-- Supabase 대시보드 > SQL Editor 에 붙여넣고 한 번 실행한다.

create table if not exists public.events (
  id          uuid primary key default gen_random_uuid(),
  -- 일정 주인. insert 시 로그인한 사용자로 자동 채워진다.
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title       text not null check (char_length(title) between 1 and 200),
  date        date not null,
  -- 둘 다 null 이면 종일 일정
  start_time  time,
  end_time    time,
  category    text not null default 'etc'
              check (category in ('work', 'personal', 'study', 'etc')),
  memo        text not null default '' check (char_length(memo) <= 2000),
  created_at  timestamptz not null default now(),
  check (end_time is null or start_time is null or end_time > start_time)
);

create index if not exists events_user_date_idx on public.events (user_id, date);

-- 테이블 권한: 로그인한 사용자(authenticated)만 접근한다. 비로그인(anon)은 권한 없음.
-- 최근 Supabase 프로젝트는 새 테이블에 권한을 자동으로 주지 않으므로 직접 부여한다.
grant select, insert, update, delete on public.events to authenticated;

-- 행 수준 보안: 각 사용자는 자기 일정만 보고 고칠 수 있다.
alter table public.events enable row level security;

drop policy if exists "본인 일정 조회" on public.events;
drop policy if exists "본인 일정 추가" on public.events;
drop policy if exists "본인 일정 수정" on public.events;
drop policy if exists "본인 일정 삭제" on public.events;

create policy "본인 일정 조회" on public.events
  for select using (auth.uid() = user_id);
create policy "본인 일정 추가" on public.events
  for insert with check (auth.uid() = user_id);
create policy "본인 일정 수정" on public.events
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "본인 일정 삭제" on public.events
  for delete using (auth.uid() = user_id);
