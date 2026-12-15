import { useEffect, useRef, useState, type FormEvent } from 'react'
import { shortTime } from '../lib/calendar'
import { errorMessage } from '../lib/errors'
import { CATEGORIES, type CalEvent, type Category, type EventInput } from '../lib/events'
import s from './EventDialog.module.css'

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
  const [date, setDate] = useState(event?.date ?? defaultDate)
  const [allDay, setAllDay] = useState(event ? !event.start_time : false)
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
    if (!allDay && end <= start) {
      setError('끝나는 시간은 시작 시간보다 늦어야 해요.')
      return
    }
    await run(() =>
      onSave({
        title: title.trim(),
        date,
        start_time: allDay ? null : start,
        end_time: allDay ? null : end,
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

        <label className="field">
          날짜
          <input className="input" type="date" required value={date} onChange={(e) => setDate(e.target.value)} />
        </label>

        <label className={s.check}>
          <input type="checkbox" checked={allDay} onChange={(e) => setAllDay(e.target.checked)} />
          종일
        </label>

        {!allDay && (
          <div className={s.row}>
            <label className="field">
              시작
              <input className="input" type="time" required value={start} onChange={(e) => setStart(e.target.value)} />
            </label>
            <label className="field">
              끝
              <input className="input" type="time" required value={end} onChange={(e) => setEnd(e.target.value)} />
            </label>
          </div>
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
