import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import { dateKeysBetween, formatDayLabel, monthGrid, toDateKey, WEEKDAYS } from '../lib/calendar'
import {
  categoryColor, createEvent, describeEvent, endDateOf, deleteEvent, listEvents, updateEvent,
  type CalEvent, type EventInput,
} from '../lib/events'
import { errorMessage } from '../lib/errors'
import { EventDialog } from './EventDialog'
import s from './Planner.module.css'

interface Props {
  email: string
  onSignOut: () => void
}

/** 모달 상태: 닫힘 / 새 일정 / 기존 일정 수정 */
type DialogState = { kind: 'closed' } | { kind: 'new' } | { kind: 'edit'; event: CalEvent }

/** 로그인 후 메인 화면: 월간 달력 + 선택한 날 패널 */
export function Planner({ email, onSignOut }: Props) {
  const [todayKey] = useState(() => toDateKey(new Date()))
  const [cursor, setCursor] = useState(() => {
    const d = new Date()
    return { year: d.getFullYear(), month: d.getMonth() }
  })
  const [selected, setSelected] = useState(todayKey)
  const [events, setEvents] = useState<CalEvent[]>([])
  // 마지막으로 불러온 기간. 지금 달력 기간과 다르면 불러오는 중이다
  const [loadedFrom, setLoadedFrom] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [dialog, setDialog] = useState<DialogState>({ kind: 'closed' })
  const [quick, setQuick] = useState('')

  const cells = useMemo(() => monthGrid(cursor.year, cursor.month), [cursor])

  // 달력에 보이는 기간(앞뒤 달 포함)의 일정을 불러온다
  const reload = useCallback(async () => {
    try {
      setEvents(await listEvents(cells[0].key, cells[cells.length - 1].key))
      setError(null)
    } catch (err) {
      setError(errorMessage(err, '일정을 불러오지 못했어요.'))
    } finally {
      setLoadedFrom(cells[0].key)
    }
  }, [cells])

  const loading = loadedFrom !== cells[0].key

  useEffect(() => {
    void reload()
  }, [reload])

  const byDate = useMemo(() => {
    const map = new Map<string, CalEvent[]>()
    // 여러 날 일정은 시작~종료 모든 날짜 칸에 넣는다
    for (const e of events) {
      for (const key of dateKeysBetween(e.date, endDateOf(e))) map.set(key, [...(map.get(key) ?? []), e])
    }
    return map
  }, [events])

  const dayEvents = byDate.get(selected) ?? []

  function moveMonth(delta: number) {
    setCursor(({ year, month }) => {
      const d = new Date(year, month + delta, 1)
      return { year: d.getFullYear(), month: d.getMonth() }
    })
  }

  function goToday() {
    const d = new Date()
    setCursor({ year: d.getFullYear(), month: d.getMonth() })
    setSelected(todayKey)
  }

  /** 저장 후 목록 새로고침. 실패하면 예외를 그대로 넘겨 모달이 보여준다 */
  const save = (fn: () => Promise<void>) => async () => {
    await fn()
    await reload()
  }

  async function quickAdd(e: FormEvent) {
    e.preventDefault()
    const title = quick.trim()
    if (!title) return
    try {
      await createEvent({ title, date: selected, end_date: null, start_time: null, end_time: null, category: 'etc', memo: '' })
      setQuick('')
      await reload()
    } catch (err) {
      setError(errorMessage(err, '추가하지 못했어요.'))
    }
  }

  return (
    <div className={s.page}>
      <main className={s.main}>
        <header className={s.head}>
          <h1 className={s.month}>
            <span className={s.year}>{cursor.year}</span>
            {cursor.month + 1}월
          </h1>
          <div className={s.nav}>
            <button className={`btn ${s.icon}`} aria-label="이전 달" onClick={() => moveMonth(-1)}>
              <svg width="18" height="18" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><path d="M10 3L5 8l5 5" /></svg>
            </button>
            <button className="btn" onClick={goToday}>오늘</button>
            <button className={`btn ${s.icon}`} aria-label="다음 달" onClick={() => moveMonth(1)}>
              <svg width="18" height="18" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><path d="M6 3l5 5-5 5" /></svg>
            </button>
          </div>
        </header>

        {error && <p className="error" role="alert">{error}</p>}

        <div className={s.scroll}>
          <div className={s.grid} aria-busy={loading}>
            {WEEKDAYS.map((w, i) => (
              <div key={w} className={`${s.weekday} ${i === 6 ? s.sun : ''}`}>{w}</div>
            ))}
            {cells.map((c) => {
              const list = byDate.get(c.key) ?? []
              const cls = [
                s.cell,
                !c.inMonth && s.out,
                c.key === todayKey && s.today,
                c.key === selected && s.selected,
                c.weekday === 6 && s.sunCell,
              ].filter(Boolean).join(' ')
              return (
                <button key={c.key} className={cls} onClick={() => setSelected(c.key)}
                  aria-pressed={c.key === selected}
                  aria-label={`${formatDayLabel(c.key)}, 일정 ${list.length}개`}>
                  <span className={s.num}>{c.day}</span>
                  {list.slice(0, 3).map((e) => (
                    <span key={e.id} className={s.chip} style={{ background: categoryColor(e.category) }}>{e.title}</span>
                  ))}
                  {list.length > 3 && <span className={s.more}>+{list.length - 3}개</span>}
                </button>
              )
            })}
          </div>
        </div>
      </main>

      <aside className={s.side}>
        <div className={s.account}>
          <span className={s.email}>{email}</span>
          <button className={s.link} onClick={onSignOut}>로그아웃</button>
        </div>

        <section className={s.dayCard}>
          <div className={s.dayTag}>{selected === todayKey ? 'TODAY' : 'SELECTED'}</div>
          <h2 className={s.dayTitle}>{formatDayLabel(selected).replace(/^\d+월 /, '')}</h2>
          <div className={s.dayMeta}>일정 {dayEvents.length}개</div>
        </section>

        <ul className={s.list}>
          {dayEvents.length === 0 && <li className={s.empty}>{loading ? '불러오는 중…' : '일정이 없어요.'}</li>}
          {dayEvents.map((e) => {
            const { time, range } = describeEvent(e, selected)
            const meta = [range, e.memo].filter(Boolean).join(' · ')
            return (
              <li key={e.id}>
                <button className={s.item} style={{ background: categoryColor(e.category) }}
                  onClick={() => setDialog({ kind: 'edit', event: e })}>
                  <span className={s.time}>{time}</span>
                  <span>
                    <span className={s.itemTitle}>{e.title}</span>
                    {meta && <span className={s.itemMeta}>{meta}</span>}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>

        <button className="btn btn-dark" onClick={() => setDialog({ kind: 'new' })}>+ 새 일정</button>

        <form className={s.quick} onSubmit={quickAdd}>
          <label htmlFor="quick" className={s.quickLabel}>빠른 추가 (종일 일정)</label>
          <div className={s.quickRow}>
            <input id="quick" className="input" placeholder="예: 치과 예약" maxLength={200}
              value={quick} onChange={(e) => setQuick(e.target.value)} />
            <button className="btn" type="submit">추가</button>
          </div>
        </form>
      </aside>

      {dialog.kind !== 'closed' && (
        <EventDialog
          key={dialog.kind === 'edit' ? dialog.event.id : 'new'}
          event={dialog.kind === 'edit' ? dialog.event : null}
          defaultDate={selected}
          onClose={() => setDialog({ kind: 'closed' })}
          onSave={(input: EventInput) =>
            save(() => (dialog.kind === 'edit' ? updateEvent(dialog.event.id, input) : createEvent(input)))()
          }
          onDelete={dialog.kind === 'edit' ? save(() => deleteEvent(dialog.event.id)) : null}
        />
      )}
    </div>
  )
}
