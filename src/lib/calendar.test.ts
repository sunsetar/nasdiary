import { describe, expect, it, vi } from 'vitest'
import { dateKeysBetween, formatDayLabel, monthGrid, shortTime, toDateKey } from './calendar'
import { describeEvent, sortEvents, type CalEvent } from './events'

// 테스트에서는 실제 Supabase 에 연결하지 않는다
vi.mock('./supabase', () => ({ supabase: null }))

describe('monthGrid', () => {
  it('2026년 12월: 화요일 시작, 11/30부터 5주', () => {
    const g = monthGrid(2026, 11)
    expect(g).toHaveLength(35)
    expect(g[0]).toMatchObject({ key: '2026-11-30', inMonth: false, weekday: 0 })
    expect(g[1]).toMatchObject({ key: '2026-12-01', day: 1, inMonth: true })
    expect(g[34].key).toBe('2027-01-03')
  })

  it('6주가 필요한 달 (2026년 8월: 토요일 시작, 31일)', () => {
    const g = monthGrid(2026, 7)
    expect(g).toHaveLength(42)
    expect(g[5].key).toBe('2026-08-01')
  })

  it('월요일 시작 달은 앞쪽 빈칸이 없다 (2026년 6월)', () => {
    expect(monthGrid(2026, 5)[0].key).toBe('2026-06-01')
  })
})

describe('날짜 표시', () => {
  it('toDateKey 는 0을 채운다', () => {
    expect(toDateKey(new Date(2026, 0, 5))).toBe('2026-01-05')
  })
  it('formatDayLabel', () => {
    expect(formatDayLabel('2026-12-15')).toBe('12월 15일 화요일')
    expect(formatDayLabel('2026-12-20')).toBe('12월 20일 일요일')
  })
  it('shortTime', () => {
    expect(shortTime('14:30:00')).toBe('14:30')
    expect(shortTime(null)).toBe('')
  })
})

describe('sortEvents', () => {
  const ev = (id: string, date: string, start: string | null): CalEvent => ({
    id, title: id, date, end_date: null, start_time: start, end_time: null, category: 'etc', memo: '',
  })
  it('날짜 → 종일 → 시작 시간 순', () => {
    const out = sortEvents([ev('c', '2026-12-15', '14:00'), ev('a', '2026-12-14', '09:00'), ev('b', '2026-12-15', null)])
    expect(out.map((e) => e.id)).toEqual(['a', 'b', 'c'])
  })
})

describe('dateKeysBetween', () => {
  it('월·연도를 넘어가는 기간', () => {
    expect(dateKeysBetween('2026-12-30', '2027-01-02')).toEqual(['2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02'])
  })
  it('하루짜리', () => {
    expect(dateKeysBetween('2026-12-15', '2026-12-15')).toEqual(['2026-12-15'])
  })
})

describe('describeEvent', () => {
  const ev: CalEvent = {
    id: '1', title: '여행', date: '2026-12-15', end_date: '2026-12-16',
    start_time: '19:00:00', end_time: '02:00:00', category: 'etc', memo: '',
  }
  it('여러 날 일정: 첫날은 시작 시각, 다음 날은 계속', () => {
    expect(describeEvent(ev, '2026-12-15')).toEqual({ time: '19:00', range: '12/15 19:00 ~ 12/16 02:00' })
    expect(describeEvent(ev, '2026-12-16').time).toBe('계속')
  })
  it('같은 날 일정', () => {
    expect(describeEvent({ ...ev, end_date: null, start_time: '09:00', end_time: '10:00' }, '2026-12-15'))
      .toEqual({ time: '09:00', range: '~ 10:00' })
  })
  it('여러 날 종일 일정', () => {
    expect(describeEvent({ ...ev, start_time: null, end_time: null }, '2026-12-15'))
      .toEqual({ time: '종일', range: '12/15 ~ 12/16' })
  })
})
