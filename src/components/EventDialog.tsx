import { useEffect, useRef, useState, type FormEvent } from 'react'
import { shortTime } from '../lib/calendar'
import { errorMessage } from '../lib/errors'
import { isValidRange } from '../lib/time'
import { TimePicker } from './TimePicker'
import { CATEGORIES, type CalEvent, type Category, type EventInput } from '../lib/events'
import s from './EventDialog.module.css'

/** 일정 종류: 종일 / 시각만(종료 없음) / 시작~종료 */
type Mode = 'allday' | 'point' | 'range'

const MODES: { value: Mode; label: string }[] = [
  { value: 'allday', label: '종일' },
  { value: 'point', label: '시각만' },
  { value: 'range', label: '시작~종료' },
]

/** 저장된 일정에서 종류를 알아낸다 */
function modeOf(event: CalEvent | null): Mode {
  if (!event) return 'point' // 새 일정 기본값
  if (!event.start_time) return 'allday'
  return event.end_time ? 'range' : 'point'
}

interface Props {
  /** 수정할 일정. 없으면 새 일정 */
  event: CalEvent | null
  /** 새 일정의 기본 날짜 */
  defaultDate: string
  onSave: (input: EventInput) => Promise<void>
  onDelete: (() => Promise<void>) | null
  onClose: () => void
}

/** 일정 추가·수정 모달 (네이티브 <dialog> 사용) */
export function EventDialog({ event, defaultDate, onSave, onDelete, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const [title, setTitle] = useState(event?.title ?? '')
  // 처음에는 시작·종료 날짜 모두 선택한 날짜
  const [date, setDate] = useState(event?.date ?? defaultDate)
  const [endDate, setEndDate] = useState(event?.end_date ?? event?.date ?? defaultDate)
  const [mode, setMode] = useState<Mode>(modeOf(event))
  const [start, setStart] = useState(shortTime(event?.start_time ?? null) || '09:00')
  const [end, setEnd] = useState(shortTime(event?.end_time ?? null) || '10:00')
  const [category, setCategory] = useState<Category>(event?.category ?? 'work')
  const [memo, setMemo] = useState(event?.memo ?? '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    ref.current?.showModal()
  }, [])

  async function submit(e: FormEvent) {
    e.preventDefault()
    // 시각만 일정은 종료가 없으므로 검사하지 않는다
    if (mode !== 'point' && !isValidRange({ startDate: date, endDate, allDay: mode === 'allday', start, end })) {
      alert('설정한 날짜와 시간을 확인하세요')
      return
    }
    await run(() =>
      onSave({
        title: title.trim(),
        date,
        // 시각만 일정이거나 같은 날이면 null 로 저장한다
        end_date: mode === 'point' || endDate === date ? null : endDate,
        start_time: mode === 'allday' ? null : start,
        end_time: mode === 'range' ? end : null,
        category,
        memo: memo.trim(),
      }),
    )
  }

  /** 저장·삭제 공통: 진행 중 표시와 오류 처리 */
  async function run(task: () => Promise<void>) {
    setBusy(true)
    setError(null)
    try {
      await task()
      onClose()
    } catch (err) {
      setError(errorMessage(err, '저장하지 못했어요.'))
      setBusy(false)
    }
  }

  return (
    <dialog ref={ref} className={s.dialog} onClose={onClose} aria-labelledby="event-dialog-title">
      <form className={s.form} onSubmit={submit}>
        <h2 id="event-dialog-title" className={s.title}>{event ? '일정 수정' : '새 일정'}</h2>

        <label className="field">
          제목
          <input className="input" required maxLength={200} autoFocus
            value={title} onChange={(e) => setTitle(e.target.value)} />
        </label>

        <fieldset className={s.modes}>
          <legend>일정 종류</legend>
          <div className={s.modeRow}>
            {MODES.map((m) => (
              <label key={m.value} className={s.mode}>
                <input type="radio" name="mode" value={m.value}
                  checked={mode === m.value} onChange={() => setMode(m.value)} />
                {m.label}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className={s.when}>
          <legend>{mode === 'point' ? '날짜·시간' : '시작'}</legend>
          <input className="input" type="date" required aria-label={mode === 'point' ? '날짜' : '시작 날짜'}
            value={date} onChange={(e) => setDate(e.target.value)} />
          {mode !== 'allday' && <TimePicker label="시작" hideLegend value={start} onChange={setStart} />}
        </fieldset>

        {mode !== 'point' && (
          <fieldset className={s.when}>
            <legend>종료</legend>
            <input className="input" type="date" required aria-label="종료 날짜"
              value={endDate} onChange={(e) => setEndDate(e.target.value)} />
            {mode === 'range' && <TimePicker label="종료" hideLegend value={end} onChange={setEnd} />}
          </fieldset>
        )}

        <fieldset className={s.cats}>
          <legend>분류</legend>
          {CATEGORIES.map((c) => (
            <label key={c.value} className={s.cat} style={{ background: c.color }}>
              <input type="radio" name="category" value={c.value}
                checked={category === c.value} onChange={() => setCategory(c.value)} />
              {c.label}
            </label>
          ))}
        </fieldset>

        <label className="field">
          메모
          <textarea className="input" maxLength={2000} value={memo} onChange={(e) => setMemo(e.target.value)} />
        </label>

        {error && <p className="error" role="alert">{error}</p>}

        <div className={s.actions}>
          {onDelete && (
            <button type="button" className="btn btn-danger" disabled={busy}
              onClick={() => { if (confirm('이 일정을 삭제할까요?')) void run(onDelete) }}>
              삭제
            </button>
          )}
          <span className={s.spacer} />
          <button type="button" className="btn" disabled={busy} onClick={onClose}>취소</button>
          <button type="submit" className="btn btn-dark" disabled={busy}>{busy ? '저장 중…' : '저장'}</button>
        </div>
      </form>
    </dialog>
  )
}
