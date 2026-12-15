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
 * 시작 시간이 바뀌었을 때의 끝 시간.
 * 끝이 시작보다 늦으면 그대로 두고, 아니면 시작 1시간 뒤로 맞춘다 (최대 23:55).
 */
export function endAfterStart(start: string, end: string): string {
  if (end > start) return end
  const { hour, minute } = parseTime(start)
  const total = Math.min(hour * 60 + minute + 60, 23 * 60 + 55)
  return formatTime(Math.floor(total / 60), total % 60)
}
