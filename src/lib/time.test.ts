import { describe, expect, it } from 'vitest'
import { endAfterStart, meridiemOf, withHour, withMeridiem, withMinute } from './time'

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

describe('endAfterStart', () => {
  it('끝이 시작보다 늦으면 그대로', () => {
    expect(endAfterStart('09:00', '10:00')).toBe('10:00')
  })
  it('끝이 시작보다 빠르거나 같으면 시작 1시간 뒤로', () => {
    expect(endAfterStart('19:00', '10:00')).toBe('20:00')
    expect(endAfterStart('14:30', '14:30')).toBe('15:30')
  })
  it('하루를 넘기지 않는다', () => {
    expect(endAfterStart('23:30', '10:00')).toBe('23:55')
  })
})
