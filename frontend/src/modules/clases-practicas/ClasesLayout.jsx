import { useEffect, useState } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { useAuth } from '../../auth/AuthContext.jsx'
import { clasesApi } from './clasesApi.js'
import FilmGrain from './FilmGrain.jsx'

/**
 * Shell del Tema 13 con el DESIGN-4: lienzo negro, solo tipografía,
 * un "+ MENU" como única navegación y la cinta de clases fija abajo.
 */
export default function ClasesLayout() {
  const { usuario, logout } = useAuth()
  const [menu, setMenu] = useState(false)
  const [reel, setReel] = useState([])
  const location = useLocation()

  // La cinta se recarga al cambiar de pantalla (tras crear, editar o eliminar).
  useEffect(() => {
    setMenu(false)
    clasesApi.listar()
      .then((cs) => setReel(cs.filter((c) => c.estado === 'AGENDADA').sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora))))
      .catch(() => setReel([]))
  }, [location.pathname])

  return (
    <div className="theme-cine relative min-h-screen overflow-x-hidden font-sans">
      <FilmGrain />

      {/* Barra superior: glifo a la izquierda, + MENU a la derecha */}
      <header className="fixed inset-x-0 top-0 z-40 flex items-center justify-between px-5 py-5 mix-blend-difference">
        <Link to="/clases-practicas" aria-label="Inicio del módulo" className="text-base leading-none">✳︎</Link>
        <button onClick={() => setMenu(true)} className="text-base leading-none tracking-wide hover:text-signal">+ MENU</button>
      </header>

      <AnimatePresence>
        {menu && (
          <motion.div className="fixed inset-0 z-50 flex flex-col bg-carbon px-5 py-5"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
            <div className="flex justify-between">
              <span className="text-base">✳︎</span>
              <button onClick={() => setMenu(false)} className="text-base hover:text-signal">– CERRAR</button>
            </div>
            <nav className="my-auto flex flex-col gap-2">
              {[['Clases', '/clases-practicas'], ['Nueva clase', '/clases-practicas/nueva']].map(([t, to], i) => (
                <motion.div key={to} initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.05 + i * 0.06 }}>
                  <Link to={to} className="wordmark block text-[15vw] transition-colors hover:text-signal sm:text-[9vw]">{t}</Link>
                </motion.div>
              ))}
            </nav>
            <div className="flex items-end justify-between border-t border-white pt-4 text-sm">
              <span className="credito text-base">{usuario?.username} — {usuario?.rol}</span>
              <button onClick={logout} className="uppercase hover:text-signal">Cerrar sesión</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="relative z-10 px-5 pb-40">
        <Outlet />
      </main>

      <CintaDeClases clases={reel} />
    </div>
  )
}

/** "Project reel": cinta fija abajo con las próximas clases agendadas, como créditos de festival. */
function CintaDeClases({ clases }) {
  if (clases.length === 0) return null
  const items = [...clases, ...clases] // duplicado para que el desplazamiento sea continuo
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 overflow-hidden border-t border-white bg-carbon py-5">
      <motion.div className="flex w-max gap-12 pl-5"
        animate={{ x: ['0%', '-50%'] }} transition={{ duration: Math.max(18, clases.length * 6), ease: 'linear', repeat: Infinity }}>
        {items.map((c, i) => (
          <Link key={`${c.id}-${i}`} to={`/clases-practicas/${c.id}/editar`} className="group flex items-center gap-3">
            <span className="credito grid h-12 w-16 place-items-center border border-white text-2xl font-bold transition-colors group-hover:border-signal group-hover:text-signal">
              {String(c.hora).padStart(2, '0')}:00
            </span>
            <span>
              <span className="block text-base uppercase leading-none">{c.alumnoNombre}</span>
              <span className="mt-1.5 block text-xs uppercase leading-[0.88] text-white/70">{c.codigo} · {c.vehiculoPlaca} · {c.fecha}</span>
            </span>
          </Link>
        ))}
      </motion.div>
    </div>
  )
}
