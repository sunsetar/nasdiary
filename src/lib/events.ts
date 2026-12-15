import { formatShortDate, shortTime } from './calendar'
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
  /** 시작 날짜 */
  date: string
  /** 종료 날짜. null 이면 시작 날짜와 같은 날 */
  end_date: string | null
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

const COLUMNS = 'id,title,date,end_date,start_time,end_time,category,memo'

/** 종료 날짜 (없으면 시작 날짜) */
export const endDateOf = (e: Pick<CalEvent, 'date' | 'end_date'>) => e.end_date ?? e.date

/**
 * 오른쪽 목록에 보여줄 시간 문구.
 * time  : 왼쪽 큰 글자 (시작 시각 / 종일 / 전날부터 이어지면 '계속')
 * range : 아래 작은 글자 (같은 날 '~ 10:00', 여러 날 '12/15 19:00 ~ 12/16 02:00')
 */
export function describeEvent(e: CalEvent, dayKey: string): { time: string; range: string } {
  const allDay = !e.start_time
  const end = endDateOf(e)
  const time = allDay ? '종일' : dayKey === e.date ? shortTime(e.start_time) : '계속'
  if (end === e.date) return { time, range: e.end_time ? `~ ${shortTime(e.end_time)}` : '' }
  const at = (date: string, t: string | null) => (allDay ? formatShortDate(date) : `${formatShortDate(date)} ${shortTime(t)}`)
  return { time, range: `${at(e.date, e.start_time)} ~ ${at(end, e.end_time)}` }
}

/** 종일 일정이 먼저, 그다음 시작 시간 순 */
export function sortEvents(list: CalEvent[]): CalEvent[] {
  return [...list].sort((a, b) =>
    a.date !== b.date
      ? a.date.localeCompare(b.date)
      : (a.start_time ?? '').localeCompare(b.start_time ?? ''),
  )
}

/**
 * from~to (둘 다 포함) 기간에 걸치는 내 일정. RLS 덕분에 본인 것만 온다.
 * 여러 날 일정은 시작이 기간 앞이어도 종료가 기간 안이면 포함한다.
 */
export async function listEvents(from: string, to: string): Promise<CalEvent[]> {
  const { data, error } = await client()
    .from('events')
    .select(COLUMNS)
    .lte('date', to)
    .or(`date.gte.${from},end_date.gte.${from}`)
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
