/** 날짜 계산 유틸. 날짜는 로컬 시간 기준 'YYYY-MM-DD' 문자열(키)로 다룬다. */

export const WEEKDAYS = ['월', '화', '수', '목', '금', '토', '일'] as const

export interface DayCell {
  key: string
  day: number
  inMonth: boolean
  /** 0=월 … 6=일 */
  weekday: number
}

const pad = (n: number) => String(n).padStart(2, '0')

/** Date → 'YYYY-MM-DD' */
export function toDateKey(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/** 'YYYY-MM-DD' → 로컬 자정 Date */
export function parseDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}

/**
 * 월간 달력 칸 목록 (월요일 시작).
 * 앞뒤 달 날짜로 채워 항상 7의 배수(5주 또는 6주)가 된다.
 * @param month 0~11
 */
export function monthGrid(year: number, month: number): DayCell[] {
  const first = new Date(year, month, 1)
  // getDay(): 0=일 → 월요일 시작 기준으로 변환
  const lead = (first.getDay() + 6) % 7
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const total = Math.ceil((lead + daysInMonth) / 7) * 7
  const cells: DayCell[] = []
  for (let i = 0; i < total; i++) {
    const d = new Date(year, month, 1 - lead + i)
    cells.push({ key: toDateKey(d), day: d.getDate(), inMonth: d.getMonth() === month, weekday: i % 7 })
  }
  return cells
}

/** 'HH:MM:SS' 또는 'HH:MM' → 'HH:MM' */
export function shortTime(t: string | null): string {
  return t ? t.slice(0, 5) : ''
}

/** 'YYYY-MM-DD' → '12월 15일 화요일' */
export function formatDayLabel(key: string): string {
  const d = parseDateKey(key)
  return `${d.getMonth() + 1}월 ${d.getDate()}일 ${WEEKDAYS[(d.getDay() + 6) % 7]}요일`
}

/** from~to (둘 다 포함) 사이의 날짜 키 목록. 너무 긴 기간은 limit 일까지만 */
export function dateKeysBetween(from: string, to: string, limit = 366): string[] {
  const keys: string[] = []
  const d = parseDateKey(from)
  for (let i = 0; i < limit; i++) {
    const key = toDateKey(d)
    if (key > to) break
    keys.push(key)
    d.setDate(d.getDate() + 1)
  }
  return keys
}

/** 'YYYY-MM-DD' → '12/15' */
export function formatShortDate(key: string): string {
  const d = parseDateKey(key)
  return `${d.getMonth() + 1}/${d.getDate()}`
}
