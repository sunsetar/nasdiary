# 일정 플래너

컬러블록 스타일의 월간 일정관리 웹앱입니다. Vite, React, TypeScript, Supabase(로그인과 데이터베이스)로 만들었습니다.

## 처음 설정

1. [supabase.com](https://supabase.com)에서 프로젝트를 만듭니다.
2. 대시보드 > **SQL Editor**에 `supabase/schema.sql` 내용을 붙여넣고 실행합니다.
3. `.env.example`을 `.env`로 복사하고, **Project Settings > API**에 있는 URL과 anon key를 넣습니다.
4. `npm install` 다음에 `npm run dev`를 실행합니다.

> 개발 중에 회원가입을 빠르게 테스트하려면 **Authentication > Sign In / Providers > Email**에서 "Confirm email"을 끌 수 있습니다. 서비스를 공개하기 전에는 다시 켜는 것을 권장합니다.

## 명령어

- `npm run dev`: 개발 서버
- `npm run build`: 타입 검사와 빌드
- `npm test`: 날짜 계산 단위 테스트
- `npm run lint`: 린트

## 구조

- `src/lib/calendar.ts`: 월간 달력 칸 계산 (월요일 시작)
- `src/lib/events.ts`: 일정 추가·조회·수정·삭제 (Supabase)
- `src/components/`: `AuthScreen` (로그인), `Planner` (달력과 오늘 패널), `EventDialog` (일정 입력 창)
- `supabase/schema.sql`: `events` 테이블과 RLS 정책. 사용자는 자기 일정만 볼 수 있습니다.
