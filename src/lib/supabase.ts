import { createClient, type SupabaseClient } from '@supabase/supabase-js'

// 대시보드에서 복사할 때 딸려 오는 '/rest/v1/' 같은 경로는 잘라내고 기본 주소만 쓴다
const url = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.replace(
  /^(https?:\/\/[^/]+).*$/,
  '$1',
)
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

/**
 * Supabase 클라이언트.
 * 환경 변수가 없으면 null 이며, 이때 앱은 설정 안내 화면을 보여준다.
 */
export const supabase: SupabaseClient | null =
  url && anonKey ? createClient(url, anonKey) : null
