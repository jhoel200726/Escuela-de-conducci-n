import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { clasesApi } from './clasesApi.js'
import { describirError } from '../../api/http.js'
import { useAuth } from '../../auth/AuthContext.jsx'
import { useTabla } from '../../lib/useTabla.js'
import { useToasts } from '../../lib/useToasts.js'
import { descargarCsv } from '../../lib/csv.js'
import AgendaVehiculos from './AgendaVehiculos.jsx'
import Toasts from './Toasts.jsx'

const pad = (h) => String(h).padStart(2, '0') + ':00'
const dinero = (n) => `$${Number(n).toFixed(2)}`

/** RF2: listado de clase_practica con el nombre del vehículo relacionado. */
export default function ClasesListPage() {
  const { esAdmin } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [clases, setClases] = useState([])
  const [cargando, setCargando] = useState(true)
  const [aviso, setAviso] = useState(null)
  const [filtro, setFiltro] = useState('')
  const [estado, setEstado] = useState('TODAS')
  const [confirmar, setConfirmar] = useState(null) // { tipo: 'eliminar' | 'dictar', clase }
  const [vehiculos, setVehiculos] = useState([])
  const [version, setVersion] = useState(0)
  const { toasts, toast } = useToasts()

  useEffect(() => {
    if (location.state?.aviso) {
      toast(location.state.aviso)
      navigate(location.pathname, { replace: true, state: null })
    }
    clasesApi.vehiculos().then(setVehiculos).catch(() => setVehiculos([]))
    cargar()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function cargar() {
    setCargando(true)
    try {
      setClases(await clasesApi.listar())
    } catch (err) {
      setAviso({ tipo: 'error', ...describirError(err) })
    } finally {
      setCargando(false)
    }
  }

  async function ejecutar() {
    const { tipo, clase } = confirmar
    setConfirmar(null)
    setAviso(null)
    try {
      if (tipo === 'eliminar') {
        await clasesApi.eliminar(clase.id)
        setClases((cs) => cs.filter((c) => c.id !== clase.id))
        toast(`Clase ${clase.codigo} eliminada`)
      } else {
        const actualizada = await clasesApi.dictar(clase.id)
        setClases((cs) => cs.map((c) => (c.id === clase.id ? actualizada : c)))
        toast(`Clase ${clase.codigo} marcada como dictada`)
      }
      setVersion((v) => v + 1)
    } catch (err) {
      setAviso({ tipo: 'error', ...describirError(err) }) // 403 del OPERADOR o 409 si ya estaba dictada
    }
  }

  const filtradas = useMemo(() => {
    const f = filtro.trim().toLowerCase()
    return clases.filter((c) => (estado === 'TODAS' || c.estado === estado) &&
      (!f || [c.codigo, c.alumnoNombre, c.vehiculoNombre].some((x) => x.toLowerCase().includes(f))))
  }, [clases, filtro, estado])
  const tabla = useTabla(filtradas, { porPagina: 8, ordenInicial: { campo: 'fecha', dir: 'asc' } })
  const visibles = tabla.visibles

  const agendadas = clases.filter((c) => c.estado === 'AGENDADA').length
  const ingresos = clases.filter((c) => c.estado === 'AGENDADA').reduce((s, c) => s + Number(c.costoTotal), 0)

  function exportar() {
    descargarCsv('clases-practicas.csv',
      [['codigo', 'Código'], ['alumnoNombre', 'Alumno'], ['vehiculoPlaca', 'Placa'], ['vehiculoModelo', 'Modelo'], ['fecha', 'Fecha'], ['hora', 'Hora'], ['duracionHoras', 'Horas'], ['estado', 'Estado'], ['costoTotal', 'Costo']],
      filtradas)
    toast('CSV descargado')
  }

  return (
    <>
      {/* Hero: la palabra es la imagen */}
      <section className="flex min-h-[88vh] flex-col items-center justify-center pt-16 text-center">
        <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: [0.2, 0.7, 0.2, 1] }}
          className="wordmark relative text-[19vw] leading-[0.85] sm:text-[15vw]">
          autoescuela<sup className="absolute -right-[0.35em] top-[0.12em] font-sans text-[2.2vw] not-italic font-normal">®</sup>
        </motion.h1>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35 }}
          className="mt-10 max-w-[600px] text-base leading-snug">
          Agenda de clases prácticas de manejo por vehículo, fecha y hora.<br />
          Un vehículo, una sola clase agendada en cada horario.
        </motion.p>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.55 }}
          className="mt-4 font-wasted text-[20px] leading-none">[ tema 13 · escuela de conducción ]</motion.p>
        <p className="credito mt-16 text-sm">2026</p>
      </section>

      <div className="border-t border-white" />

      {/* Créditos: cifras en Altform */}
      <section className="grid grid-cols-2 gap-y-6 py-12 md:grid-cols-4">
        {[['Clases', clases.length], ['Agendadas', agendadas], ['Dictadas', clases.length - agendadas], ['Por cobrar', `$${ingresos.toFixed(0)}`]].map(([t, v]) => (
          <div key={t}>
            <p className="credito text-[64px] leading-[0.86]">{cargando ? '—' : typeof v === 'number' ? String(v).padStart(2, '0') : v}</p>
            <p className="mt-2 text-xs uppercase tracking-wide text-white/70">{t}</p>
          </div>
        ))}
      </section>

      <div className="border-t border-white" />

      <AgendaVehiculos vehiculos={vehiculos} version={version} />

      <div className="border-t border-white" />

      <section id="clases" className="py-12">
        <div className="flex flex-wrap items-end gap-6">
          <h2 className="wordmark text-[56px] sm:text-[80px]">Clases</h2>
          <span className="font-wasted text-[17px]">[ {tabla.total} de {clases.length} ]</span>
          <div className="ml-auto flex w-full items-center gap-6 sm:w-auto">
            <input value={filtro} onChange={(e) => setFiltro(e.target.value)} placeholder="BUSCAR CÓDIGO, ALUMNO O PLACA"
              className="w-full border-0 border-b border-white bg-transparent py-2 text-sm uppercase text-white placeholder:text-white/40 outline-none focus:border-signal sm:w-72" />
            <button onClick={exportar} className="shrink-0 px-2 py-2.5 text-sm uppercase hover:text-signal">CSV ↓</button>
            <Link to="/clases-practicas/nueva" className="shrink-0 border border-white px-4 py-2.5 text-sm uppercase transition-colors hover:bg-white hover:text-carbon">
              + Nueva clase
            </Link>
          </div>
        </div>

        <div className="mt-6 flex gap-0 border border-white sm:w-fit">
          {['TODAS', 'AGENDADA', 'DICTADA'].map((e) => (
            <button key={e} onClick={() => { setEstado(e); tabla.setPagina(1) }}
              className={`flex-1 px-4 py-2 text-xs uppercase transition-colors ${estado === e ? 'bg-white text-carbon' : 'hover:text-signal'}`}>
              {e === 'TODAS' ? 'Todas' : e.toLowerCase() + 's'}
            </button>
          ))}
        </div>

        <Aviso aviso={aviso} onCerrar={() => setAviso(null)} />

        <div className="mt-8 overflow-x-auto">
          <table className="w-full min-w-[900px] text-left">
            <thead>
              <tr className="credito text-base text-white/70">
                {[['codigo', 'Código'], ['alumnoNombre', 'Alumno'], ['vehiculoPlaca', 'Vehículo'], ['fecha', 'Fecha'], ['hora', 'Horario'], ['estado', 'Estado'], ['costoTotal', 'Costo']].map(([c, h]) => (
                  <th key={c} className="pb-3 pr-4 font-normal">
                    <button onClick={() => tabla.ordenarPor(c)} className="hover:text-white">
                      {h} <span className="text-signal">{tabla.orden.campo === c ? (tabla.orden.dir === 'asc' ? '↑' : '↓') : ''}</span>
                    </button>
                  </th>
                ))}
                <th />
              </tr>
            </thead>
            <tbody>
              <AnimatePresence initial={false} mode="popLayout">
                {visibles.map((c) => (
                  <motion.tr key={c.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    className="group border-t border-white/70 text-[15px]">
                    <td className="credito whitespace-nowrap py-5 pr-4 text-2xl">{c.codigo}</td>
                    <td className="whitespace-nowrap py-5 pr-4 uppercase">{c.alumnoNombre}</td>
                    <td className="whitespace-nowrap py-5 pr-4">
                      {c.vehiculoPlaca}<span className="block text-xs uppercase leading-[0.88] text-white/70">{c.vehiculoModelo}</span>
                    </td>
                    <td className="whitespace-nowrap py-5 pr-4">{c.fecha}</td>
                    <td className="whitespace-nowrap py-5 pr-4">{pad(c.hora)} – {pad(c.hora + c.duracionHoras)}</td>
                    <td className={`whitespace-nowrap py-5 pr-4 font-wasted text-[17px] ${c.estado === 'AGENDADA' ? '' : 'text-white/50'}`}>[ {c.estado.toLowerCase()} ]</td>
                    <td className="whitespace-nowrap py-5 pr-4">{dinero(c.costoTotal)}</td>
                    <td className="whitespace-nowrap py-5 text-right text-sm uppercase">
                      <Link to={`/clases-practicas/${c.id}/editar`} className="underline-offset-4 hover:underline">Editar</Link>
                      {c.estado === 'AGENDADA' && (
                        <button onClick={() => setConfirmar({ tipo: 'dictar', clase: c })} className="ml-5 uppercase underline-offset-4 hover:underline">Dictada ✓</button>
                      )}
                      <button onClick={() => setConfirmar({ tipo: 'eliminar', clase: c })} title={esAdmin ? 'Eliminar' : 'Solo ADMIN puede eliminar (el back responde 403)'}
                        className="ml-5 uppercase text-white/70 hover:text-signal">Eliminar</button>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
          {!cargando && tabla.total === 0 && (
            <p className="border-t border-white/70 py-16 text-center font-wasted text-[20px]">[ no hay clases que mostrar ]</p>
          )}
        </div>

        {tabla.totalPaginas > 1 && (
          <div className="mt-6 flex items-center justify-between border-t border-white pt-5 text-sm uppercase">
            <button disabled={tabla.pagina === 1} onClick={() => tabla.setPagina(tabla.pagina - 1)} className="hover:text-signal disabled:opacity-30">← Anterior</button>
            <span className="credito text-xl">{String(tabla.pagina).padStart(2, '0')} / {String(tabla.totalPaginas).padStart(2, '0')}</span>
            <button disabled={tabla.pagina === tabla.totalPaginas} onClick={() => tabla.setPagina(tabla.pagina + 1)} className="hover:text-signal disabled:opacity-30">Siguiente →</button>
          </div>
        )}
      </section>

      <Confirmar accion={confirmar} esAdmin={esAdmin} onCancelar={() => setConfirmar(null)} onConfirmar={ejecutar} />
      <Toasts toasts={toasts} />
    </>
  )
}

/** Aviso plano: superficie #101010 con hairline. El rojo solo marca los errores. */
export function Aviso({ aviso, onCerrar }) {
  return (
    <AnimatePresence>
      {aviso && (
        <motion.div role={aviso.tipo === 'error' ? 'alert' : 'status'} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
          className="mt-6 flex items-start gap-4 border border-white bg-shale px-4 py-3">
          <span className={`credito text-xl ${aviso.tipo === 'error' ? 'text-signal' : ''}`}>{aviso.tipo === 'error' ? '●' : '✳︎'}</span>
          <div className="text-[15px] leading-snug">
            <p className="uppercase">{aviso.titulo}</p>
            {aviso.detalle && <p className="text-white/70">{aviso.detalle}</p>}
          </div>
          <button onClick={onCerrar} aria-label="Cerrar aviso" className="ml-auto text-sm uppercase hover:text-signal">Cerrar</button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function Confirmar({ accion, esAdmin, onCancelar, onConfirmar }) {
  const clase = accion?.clase
  const eliminar = accion?.tipo === 'eliminar'
  return (
    <AnimatePresence>
      {accion && (
        <motion.div className="fixed inset-0 z-50 grid place-items-center bg-carbon/85 p-5"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onCancelar}>
          <motion.div role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}
            initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }}
            className="w-full max-w-lg border border-white bg-shale p-8">
            <p className="credito text-sm text-white/70">{eliminar ? 'Eliminar' : 'Marcar como dictada'}</p>
            <h3 className="wordmark mt-2 text-[56px]">{clase.codigo}</h3>
            <p className="mt-4 text-[15px]">Clase de {clase.alumnoNombre} el {clase.fecha}. {eliminar ? 'No se puede deshacer.' : 'El horario del vehículo queda libre.'}</p>
            {eliminar && !esAdmin && <p className="mt-3 font-wasted text-[17px] text-signal">[ tu rol es OPERADOR: el back responderá 403 ]</p>}
            <div className="mt-8 flex justify-end gap-3 text-sm uppercase">
              <button onClick={onCancelar} className="px-4 py-2.5 hover:text-signal">Volver</button>
              <button onClick={onConfirmar} className="border border-white px-4 py-2.5 transition-colors hover:bg-white hover:text-carbon">{eliminar ? 'Eliminar' : 'Marcar dictada'}</button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
