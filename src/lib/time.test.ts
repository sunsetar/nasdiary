import { describe, expect, it } from 'vitest'
import { isValidRange, meridiemOf, withHour, withMeridiem, withMinute } from './time'

describe('24시간제 시간 선택', () => {
  it('시를 고르면 오전/오후가 저절로 정해진다', () => {
    expect(meridiemOf(withHour('09:30', 15))).toBe('pm')
    expect(withHour('09:30', 15)).toBe('15:30')
    expect(meridiemOf(withHour('15:00', 11))).toBe('am')
  })

  it('정오(12시)는 오후, 자정(0시)은 오전', () => {
    expect(meridiemOf('12:00')).toBe('pm')
    expect(meridiemOf('00:00')).toBe('am')
  })

  it('오전/오후를 누르면 12시간 옮긴다', () => {
    expect(withMeridiem('09:30', 'pm')).toBe('21:30')
    expect(withMeridiem('15:00', 'am')).toBe('03:00')
    expect(withMeridiem('15:00', 'pm')).toBe('15:00')
  })

  it('분만 바꾼다', () => {
    expect(withMinute('15:00', 45)).toBe('15:45')
  })
})

describe('isValidRange', () => {
  const base = { startDate: '2026-12-15', endDate: '2026-12-15', allDay: false, start: '09:00', end: '10:00' }
  it('같은 날, 종료가 시작보다 늦으면 통과', () => {
    expect(isValidRange(base)).toBe(true)
  })
  it('같은 날, 종료가 시작보다 빠르거나 같으면 실패', () => {
    expect(isValidRange({ ...base, start: '19:00', end: '10:00' })).toBe(false)
    expect(isValidRange({ ...base, end: '09:00' })).toBe(false)
  })
  it('다음 날로 넘어가면 시간이 작아도 통과 (밤 10시 ~ 새벽 2시)', () => {
    expect(isValidRange({ ...base, endDate: '2026-12-16', start: '22:00', end: '02:00' })).toBe(true)
  })
  it('종료 날짜가 시작 날짜보다 빠르면 실패', () => {
    expect(isValidRange({ ...base, endDate: '2026-12-14', end: '23:00' })).toBe(false)
    expect(isValidRange({ ...base, allDay: true, endDate: '2026-12-14' })).toBe(false)
  })
  it('종일 일정은 같은 날이어도 통과', () => {
    expect(isValidRange({ ...base, allDay: true })).toBe(true)
  })
})
