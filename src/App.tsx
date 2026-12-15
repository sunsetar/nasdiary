import { useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from './lib/supabase'
import { AuthScreen } from './components/AuthScreen'
import { Planner } from './components/Planner'
import { SetupNotice } from './components/SetupNotice'

/** 로그인 상태에 따라 로그인 화면 / 플래너를 고른다 */
export default function App() {
  const [session, setSession] = useState<Session | null>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (!supabase) return
    // 저장된 세션 복원 (새로고침해도 로그인 유지)
    void supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setReady(true)
    })
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  if (!supabase) return <SetupNotice />
  if (!ready) return null
  if (!session) return <AuthScreen />
  return (
    <Planner
      key={session.user.id}
      email={session.user.email ?? ''}
      onSignOut={() => void supabase?.auth.signOut()}
    />
  )
}
