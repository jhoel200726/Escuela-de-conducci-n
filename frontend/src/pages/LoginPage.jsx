import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'motion/react'
import { useAuth } from '../auth/AuthContext.jsx'
import { describirError } from '../api/http.js'
import FilmGrain from '../modules/clases-practicas/FilmGrain.jsx'

/** Login del proyecto base con el DESIGN-4: título de cine sobre negro, solo tipografía. */
export default function LoginPage() {
  const { usuario, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [enviando, setEnviando] = useState(false)

  if (usuario) return <Navigate to="/" replace />

  async function onSubmit(e) {
    e.preventDefault()
    setEnviando(true)
    setError(null)
    try {
      await login(username.trim(), password)
      navigate(location.state?.desde || '/', { replace: true })
    } catch (err) {
      setError(describirError(err).detalle)
    } finally {
      setEnviando(false)
    }
  }

  const campo = 'w-full rounded-none border-0 border-b border-white bg-transparent py-3 text-base text-white placeholder:text-white/40 outline-none focus:border-white/50'

  return (
    <main className="theme-cine relative flex min-h-screen flex-col font-sans">
      <FilmGrain />
      <header className="relative z-10 flex justify-between px-5 py-5 text-base">
        <span>✳︎</span><span className="credito text-sm">Tema 13 · Examen LP2</span>
      </header>

      <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-5 text-center">
        <motion.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9 }}
          className="wordmark text-[22vw] leading-[0.85] sm:text-[13vw]">autoescuela</motion.h1>
        <p className="mt-6 font-wasted text-[20px] leading-none">[ inicia sesión para ver la agenda ]</p>

        <motion.form onSubmit={onSubmit} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
          className="mt-12 w-full max-w-sm text-left">
          <label className="credito block text-base text-white/70" htmlFor="u">Usuario</label>
          <input id="u" value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" className={campo} />
          <label className="credito mt-6 block text-base text-white/70" htmlFor="p">Clave</label>
          <input id="p" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" className={campo} />

          {error && <p role="alert" className="mt-4 text-xs uppercase text-signal">{error}</p>}

          <button disabled={enviando || !username || !password}
            className="mt-8 w-full border border-white bg-white py-3 text-sm uppercase text-carbon transition-colors hover:bg-carbon hover:text-white disabled:bg-transparent disabled:text-white disabled:opacity-30">
            {enviando ? 'Entrando…' : 'Entrar'}
          </button>

          <div className="mt-8 flex justify-between border-t border-white/40 pt-4 text-xs uppercase">
            <button type="button" onClick={() => { setUsername('admin'); setPassword('admin123') }} className="hover:text-signal">+ admin / ADMIN</button>
            <button type="button" onClick={() => { setUsername('operador'); setPassword('oper123') }} className="hover:text-signal">+ operador / OPERADOR</button>
          </div>
        </motion.form>
      </div>
      <p className="credito relative z-10 pb-6 text-center text-sm">2026</p>
    </main>
  )
}
