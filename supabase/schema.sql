-- 일정관리 앱 데이터베이스 스키마
-- Supabase 대시보드 > SQL Editor 에 붙여넣고 실행한다.
-- 여러 번 실행해도 안전하다. 앱이 바뀌어 스키마가 바뀌면 이 파일 전체를 다시 실행한다.

create table if not exists public.events (
  id          uuid primary key default gen_random_uuid(),
  -- 일정 주인. insert 시 로그인한 사용자로 자동 채워진다.
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title       text not null check (char_length(title) between 1 and 200),
  -- 시작 날짜
  date        date not null,
  -- 종료 날짜. null 이면 시작 날짜와 같은 날
  end_date    date,
  -- 둘 다 null 이면 종일 일정
  start_time  time,
  end_time    time,
  category    text not null default 'etc'
              check (category in ('work', 'personal', 'study', 'etc')),
  memo        text not null default '' check (char_length(memo) <= 2000),
  created_at  timestamptz not null default now()
);

-- [변경 1] 종료 날짜 컬럼 (이전 버전에서 만든 테이블에 추가)
alter table public.events add column if not exists end_date date;

-- [변경 2] '종료 시간 > 시작 시간' 규칙 제거.
-- 날짜가 다르면 밤 10시 ~ 다음 날 새벽 2시처럼 시간이 작아질 수 있다. 시각 검사는 앱에서 한다.
alter table public.events drop constraint if exists events_check;

-- 종료 날짜는 시작 날짜보다 빠를 수 없다
alter table public.events drop constraint if exists events_end_date_check;
alter table public.events add constraint events_end_date_check
  check (end_date is null or end_date >= date);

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
