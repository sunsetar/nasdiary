import { meridiemOf, parseTime, withHour, withMeridiem, withMinute, type Meridiem } from '../lib/time'
import s from './TimePicker.module.css'

interface Props {
  label: string
  /** 'HH:MM' 24시간제 */
  value: string
  onChange: (value: string) => void
  /** true 면 제목(legend)을 화면에서 숨긴다 (스크린리더에는 읽힌다) */
  hideLegend?: boolean
}

const HOURS = Array.from({ length: 24 }, (_, i) => i)
const MINUTES = Array.from({ length: 12 }, (_, i) => i * 5)

/**
 * 24시간제 시간 선택기.
 * 오전/오후 버튼을 누르면 12시간 옮기고, 시를 고르면(예: 15시) 오전/오후가 저절로 바뀐다.
 */
export function TimePicker({ label, value, onChange, hideLegend = false }: Props) {
  const { hour, minute } = parseTime(value)
  const meridiem = meridiemOf(value)
  // 5분 단위가 아닌 기존 값도 보이도록 목록에 끼워 넣는다
  const minutes = MINUTES.includes(minute) ? MINUTES : [...MINUTES, minute].sort((a, b) => a - b)

  const meridiemButton = (m: Meridiem, text: string) => (
    <button type="button" className={s.seg} aria-pressed={meridiem === m}
      onClick={() => onChange(withMeridiem(value, m))}>
      {text}
    </button>
  )

  return (
    <fieldset className={s.picker}>
      <legend className={hideLegend ? s.srOnly : s.legend}>{label} 시간</legend>
      <div className={s.row}>
        <div className={s.segs} role="group" aria-label={`${label} 오전/오후`}>
          {meridiemButton('am', '오전')}
          {meridiemButton('pm', '오후')}
        </div>
        <select className={`input ${s.select}`} aria-label={`${label} 시`} value={hour}
          onChange={(e) => onChange(withHour(value, Number(e.target.value)))}>
          {HOURS.map((h) => <option key={h} value={h}>{h}시</option>)}
        </select>
        <select className={`input ${s.select}`} aria-label={`${label} 분`} value={minute}
          onChange={(e) => onChange(withMinute(value, Number(e.target.value)))}>
          {minutes.map((m) => <option key={m} value={m}>{String(m).padStart(2, '0')}분</option>)}
        </select>
      </div>
    </fieldset>
  )
}
