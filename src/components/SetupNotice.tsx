import s from './AuthScreen.module.css'

/** Supabase 환경 변수가 없을 때 보여주는 안내 */
export function SetupNotice() {
  return (
    <main className={s.wrap}>
      <section className={s.card}>
        <h1 className={s.title}>설정이 필요해요</h1>
        <p className={s.sub}>Supabase 연결 정보가 아직 없어요.</p>
        <ol style={{ lineHeight: 1.7, paddingLeft: 20, margin: 0 }}>
          <li>supabase.com 에서 프로젝트를 만듭니다.</li>
          <li>SQL Editor 에서 <code>supabase/schema.sql</code> 을 실행합니다.</li>
          <li><code>.env.example</code> 을 <code>.env</code> 로 복사하고 URL·anon key 를 채웁니다.</li>
          <li>개발 서버를 다시 시작합니다.</li>
        </ol>
      </section>
    </main>
  )
}
