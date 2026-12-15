/**
 * 오류 객체를 사용자에게 보여줄 한국어 문장으로 바꾼다.
 * Supabase 의 PostgrestError 는 Error 인스턴스가 아닌 일반 객체({ code, message })이므로
 * message 필드를 직접 읽는다.
 */
export function errorMessage(err: unknown, fallback: string): string {
  const e = (typeof err === 'object' && err !== null ? err : {}) as { code?: string; message?: string }
  switch (e.code) {
    case '42501':
      return '데이터베이스 권한이 없어요. Supabase SQL Editor 에서 supabase/schema.sql 의 grant 문을 실행해 주세요.'
    case '42P01':
    case 'PGRST205':
      return 'events 테이블이 없어요. Supabase SQL Editor 에서 supabase/schema.sql 을 실행해 주세요.'
    case 'PGRST204':
    case '42703':
      return '데이터베이스 구조가 예전 버전이에요. Supabase SQL Editor 에서 supabase/schema.sql 전체를 다시 실행해 주세요.'
    case '23514':
      return '입력값이 올바르지 않아요. (제목 길이, 날짜 순서를 확인해 주세요)'
  }
  if (/jwt|token/i.test(e.message ?? '')) return '로그인이 만료됐어요. 로그아웃 후 다시 로그인해 주세요.'
  if (/failed to fetch|network/i.test(e.message ?? '')) return '서버에 연결하지 못했어요. 인터넷 연결과 .env 의 주소를 확인해 주세요.'
  if (e.message) return `${fallback} (${e.code ? e.code + ': ' : ''}${e.message})`
  return fallback
}
