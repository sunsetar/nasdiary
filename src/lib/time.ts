/** 'HH:MM' 24시간제 시간 문자열 다루기 */

export type Meridiem = 'am' | 'pm'

const pad = (n: number) => String(n).padStart(2, '0')

export function parseTime(t: string): { hour: number; minute: number } {
  const [h, m] = t.split(':').map(Number)
  return { hour: Number.isFinite(h) ? h : 0, minute: Number.isFinite(m) ? m : 0 }
}

export function formatTime(hour: number, minute: number): string {
  return `${pad(hour)}:${pad(minute)}`
}

/** 0~11시는 오전, 12~23시는 오후 */
export function meridiemOf(t: string): Meridiem {
  return parseTime(t).hour < 12 ? 'am' : 'pm'
}

/**
 * 오전/오후를 바꾼다. 시각은 12시간 차이로 옮긴다.
 * 예: 09:30 → 오후 → 21:30, 15:00 → 오전 → 03:00
 */
export function withMeridiem(t: string, m: Meridiem): string {
  const { hour, minute } = parseTime(t)
  if (m === 'pm' && hour < 12) return formatTime(hour + 12, minute)
  if (m === 'am' && hour >= 12) return formatTime(hour - 12, minute)
  return t
}

/** 시(0~23)만 바꾼다. 오전/오후는 시에서 저절로 정해진다 */
export function withHour(t: string, hour: number): string {
  return formatTime(hour, parseTime(t).minute)
}

export function withMinute(t: string, minute: number): string {
  return formatTime(parseTime(t).hour, minute)
}


/**
 * 시작~종료가 올바른지 검사한다. 날짜는 'YYYY-MM-DD', 시간은 'HH:MM'.
 * 종일 일정은 종료 날짜가 시작 날짜보다 빠르지만 않으면 된다.
 * 시간 일정은 종료 시각이 시작 시각보다 늦어야 한다.
 */
export function isValidRange(r: {
  startDate: string
  endDate: string
  allDay: boolean
  start: string
  end: string
}): boolean {
  if (r.allDay) return r.endDate >= r.startDate
  return `${r.endDate} ${r.end}` > `${r.startDate} ${r.start}`
}
