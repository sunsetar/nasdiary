import { supabase } from './supabase'

export type Category = 'work' | 'personal' | 'study' | 'etc'

export const CATEGORIES: { value: Category; label: string; color: string }[] = [
  { value: 'work', label: '업무', color: '#c9b8ff' },
  { value: 'personal', label: '개인', color: '#7ee8b8' },
  { value: 'study', label: '공부', color: '#ff8fb3' },
  { value: 'etc', label: '기타', color: '#ffd23f' },
]

export const categoryColor = (c: Category) =>
  CATEGORIES.find((x) => x.value === c)?.color ?? '#ffd23f'

/** DB events 테이블 한 행 */
export interface CalEvent {
  id: string
  title: string
  date: string
  start_time: string | null
  end_time: string | null
  category: Category
  memo: string
}

/** 생성·수정 시 보내는 값 (id, user_id 는 서버가 관리) */
export type EventInput = Omit<CalEvent, 'id'>

function client() {
  if (!supabase) throw new Error('Supabase 설정이 없습니다.')
  return supabase
}

const COLUMNS = 'id,title,date,start_time,end_time,category,memo'

/** 종일 일정이 먼저, 그다음 시작 시간 순 */
export function sortEvents(list: CalEvent[]): CalEvent[] {
  return [...list].sort((a, b) =>
    a.date !== b.date
      ? a.date.localeCompare(b.date)
      : (a.start_time ?? '').localeCompare(b.start_time ?? ''),
  )
}

/** from~to (둘 다 포함) 기간의 내 일정. RLS 덕분에 본인 것만 온다. */
export async function listEvents(from: string, to: string): Promise<CalEvent[]> {
  const { data, error } = await client()
    .from('events')
    .select(COLUMNS)
    .gte('date', from)
    .lte('date', to)
  if (error) throw error
  return sortEvents(data as CalEvent[])
}

export async function createEvent(input: EventInput): Promise<void> {
  const { error } = await client().from('events').insert(input)
  if (error) throw error
}

export async function updateEvent(id: string, input: EventInput): Promise<void> {
  const { error } = await client().from('events').update(input).eq('id', id)
  if (error) throw error
}

export async function deleteEvent(id: string): Promise<void> {
  const { error } = await client().from('events').delete().eq('id', id)
  if (error) throw error
}
