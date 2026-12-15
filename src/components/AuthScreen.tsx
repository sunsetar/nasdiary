import { useState, type FormEvent } from 'react'
import { supabase } from '../lib/supabase'
import s from './AuthScreen.module.css'

type Mode = 'login' | 'signup'

/** 이메일·비밀번호 로그인 / 회원가입 화면 */
export function AuthScreen() {
  const [mode, setMode] = useState<Mode>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!supabase) return
    setBusy(true)
    setError(null)
    setNotice(null)
    try {
      if (mode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
        // 성공하면 App 의 onAuthStateChange 가 화면을 바꾼다
      } else {
        const { data, error } = await supabase.auth.signUp({ email, password })
        if (error) throw error
        // 이메일 인증이 켜져 있으면 세션 없이 돌아온다
        if (!data.session) setNotice('인증 메일을 보냈어요. 메일의 링크를 누른 뒤 로그인해 주세요.')
      }
    } catch (err) {
      setError(translateAuthError(err))
    } finally {
      setBusy(false)
    }
  }

  const isLogin = mode === 'login'

  return (
    <main className={s.wrap}>
      <section className={s.card}>
        <h1 className={s.title}>일정 플래너</h1>
        <p className={s.sub}>{isLogin ? '로그인하고 내 일정을 확인하세요.' : '이메일로 새 계정을 만드세요.'}</p>
        <form className={s.form} onSubmit={submit}>
          <label className="field">
            이메일
            <input className="input" type="email" autoComplete="email" required
              value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <label className="field">
            비밀번호
            <input className="input" type="password" required minLength={6}
              autoComplete={isLogin ? 'current-password' : 'new-password'}
              value={password} onChange={(e) => setPassword(e.target.value)} />
          </label>
          {error && <p className="error" role="alert">{error}</p>}
          {notice && <p className={s.notice} role="status">{notice}</p>}
          <button className="btn btn-dark" type="submit" disabled={busy}>
            {busy ? '잠시만요…' : isLogin ? '로그인' : '회원가입'}
          </button>
        </form>
        <button type="button" className={s.switch}
          onClick={() => { setMode(isLogin ? 'signup' : 'login'); setError(null); setNotice(null) }}>
          {isLogin ? '계정이 없나요? 회원가입' : '이미 계정이 있나요? 로그인'}
        </button>
      </section>
    </main>
  )
}

/** Supabase 인증 오류 메시지를 한국어로 바꾼다 */
function translateAuthError(err: unknown): string {
  const msg = (err as { message?: string })?.message ?? String(err)
  if (/invalid login credentials/i.test(msg)) return '이메일 또는 비밀번호가 올바르지 않아요.'
  if (/email not confirmed/i.test(msg)) return '이메일 인증을 먼저 완료해 주세요.'
  if (/already registered/i.test(msg)) return '이미 가입된 이메일이에요.'
  if (/at least 6 characters/i.test(msg)) return '비밀번호는 6자 이상이어야 해요.'
  if (/rate limit/i.test(msg)) return '요청이 너무 많아요. 잠시 후 다시 시도해 주세요.'
  return `오류가 발생했어요: ${msg}`
}
