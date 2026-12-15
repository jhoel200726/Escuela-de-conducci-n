import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { clasesApi } from './clasesApi.js'
import { CLASE_VACIA, aDto, aFormulario, validarClase } from './validarClase.js'
import { useFormulario } from '../../lib/useFormulario.js'
import { describirError } from '../../api/http.js'
import { Aviso } from './ClasesListPage.jsx'

/** RF1 / RF3 / RF6: crear o editar una clase práctica con el select de vehículos. */
export default function ClaseFormPage() {
  const { id } = useParams()
  const editando = Boolean(id)
  const navigate = useNavigate()
  const [params] = useSearchParams()
  // Desde la agenda llegan vehículo, fecha y hora en la URL.
  const form = useFormulario({
    ...CLASE_VACIA,
    vehiculoId: params.get('vehiculoId') || '',
    fecha: params.get('fecha') || '',
    hora: params.get('hora') || '',
  }, validarClase)
  const { valores, cambiar, tocar, errorDe, esValido } = form
  const [vehiculos, setVehiculos] = useState([])
  const [aviso, setAviso] = useState(null)
  const [guardando, setGuardando] = useState(false)
  const [sinValidarFront, setSinValidarFront] = useState(false)

  useEffect(() => {
    clasesApi.vehiculos().then(setVehiculos).catch((err) => setAviso({ tipo: 'error', ...describirError(err) }))
    if (editando) {
      clasesApi.buscar(id).then((c) => form.cargar(aFormulario(c))).catch((err) => setAviso({ tipo: 'error', ...describirError(err) }))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  async function onSubmit(e) {
    e.preventDefault()
    setGuardando(true)
    setAviso(null)
    try {
      const dto = aDto(valores)
      const guardada = editando ? await clasesApi.actualizar(id, dto) : await clasesApi.crear(dto)
      navigate('/clases-practicas', { state: { aviso: `Clase ${guardada.codigo} ${editando ? 'actualizada' : 'creada'}` } })
    } catch (err) {
      if (err.status === 400) form.setErroresServidor(err.fieldErrors) // mensajes por campo del back
      setAviso({ tipo: 'error', ...describirError(err) })
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } finally {
      setGuardando(false)
    }
  }

  const vehiculo = vehiculos.find((v) => String(v.id) === valores.vehiculoId)
  const costo = vehiculo && Number(valores.duracionHoras) ? (vehiculo.costoHora * Number(valores.duracionHoras)).toFixed(2) : '0.00'
  const puedeGuardar = !guardando && (esValido || sinValidarFront)

  return (
    <section className="pt-24">
      <Link to="/clases-practicas" className="text-sm uppercase hover:text-signal">← Clases</Link>
      <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}
        className="wordmark mt-6 text-[16vw] leading-[0.85] sm:text-[10vw]">
        {editando ? 'editar clase' : 'nueva clase'}
      </motion.h1>
      <p className="mt-6 max-w-[600px] text-base leading-snug">Los errores aparecen mientras escribes. Guardar se habilita cuando todo es válido.</p>
      <p className="mt-3 font-wasted text-[17px]">[ un vehículo, una clase por hora ]</p>

      <Aviso aviso={aviso} onCerrar={() => setAviso(null)} />

      <div className="mt-10 border-t border-white" />

      <div className="grid gap-12 pt-10 lg:grid-cols-[1fr_360px]">
        <form onSubmit={onSubmit} noValidate>
          <div className="grid gap-x-10 gap-y-4 sm:grid-cols-2">
            <Campo label="Código" error={errorDe('codigo')} ayuda="Formato CLS-0001">
              <input name="codigo" value={valores.codigo} onChange={cambiar} onBlur={tocar} placeholder="CLS-0006" className={input(errorDe('codigo'))} />
            </Campo>
            <Campo label="Alumno" error={errorDe('alumnoNombre')}>
              <input name="alumnoNombre" value={valores.alumnoNombre} onChange={cambiar} onBlur={tocar} placeholder="Nombre y apellido" className={input(errorDe('alumnoNombre'))} />
            </Campo>
            <Campo label="Vehículo" error={errorDe('vehiculoId')} className="sm:col-span-2">
              <select name="vehiculoId" value={valores.vehiculoId} onChange={cambiar} onBlur={tocar} className={input(errorDe('vehiculoId'))}>
                <option value="">Selecciona un vehículo…</option>
                {vehiculos.map((v) => (
                  <option key={v.id} value={v.id}>{v.placa} · {v.modelo} · ${Number(v.costoHora).toFixed(2)}/h</option>
                ))}
              </select>
            </Campo>
            <Campo label="Fecha" error={errorDe('fecha')}>
              <input type="date" name="fecha" value={valores.fecha} onChange={cambiar} onBlur={tocar} className={input(errorDe('fecha'))} />
            </Campo>
            <Campo label="Hora de inicio" error={errorDe('hora')} ayuda="Entre 7 y 19">
              <input type="number" name="hora" value={valores.hora} onChange={cambiar} onBlur={tocar} placeholder="10" className={input(errorDe('hora'))} />
            </Campo>
            <HorasDisponibles vehiculoId={valores.vehiculoId} fecha={valores.fecha} hora={valores.hora} codigoPropio={valores.codigo}
              onElegir={(h) => cambiar({ target: { name: 'hora', value: String(h) } })} />

            <Campo label="Duración" error={errorDe('duracionHoras')}>
              <Segmentado name="duracionHoras" valor={valores.duracionHoras} onChange={cambiar} opciones={[['1', '1 hora'], ['2', '2 horas']]} />
            </Campo>
            <Campo label="Estado" error={errorDe('estado')}>
              <Segmentado name="estado" valor={valores.estado} onChange={cambiar} opciones={[['AGENDADA', 'Agendada'], ['DICTADA', 'Dictada']]} />
            </Campo>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-4 border-t border-white pt-6">
            <label className="flex items-center gap-2 text-xs uppercase text-white/70">
              <input type="checkbox" checked={sinValidarFront} onChange={(e) => setSinValidarFront(e.target.checked)} className="accent-white" />
              Modo prueba: enviar sin validar en el front (ver el 400 del back)
            </label>
            <div className="ml-auto flex gap-3 text-sm uppercase">
              <Link to="/clases-practicas" className="px-4 py-2.5 hover:text-signal">Cancelar</Link>
              <button type="submit" disabled={!puedeGuardar}
                className="border border-white bg-white px-6 py-2.5 uppercase text-carbon transition-colors hover:bg-carbon hover:text-white disabled:cursor-not-allowed disabled:bg-transparent disabled:text-white disabled:opacity-30">
                {guardando ? 'Guardando…' : 'Guardar'}
              </button>
            </div>
          </div>
        </form>

        {/* Ficha en vivo, como un crédito de película */}
        <aside className="h-fit border-l border-white pl-8">
          <p className="credito text-sm text-white/70">Ficha</p>
          <p className="credito mt-3 text-[40px]">{valores.codigo || 'CLS-····'}</p>
          <p className="wordmark mt-2 text-[40px] leading-none">{valores.alumnoNombre || 'alumno'}</p>
          <dl className="mt-8 space-y-3 text-[15px]">
            <Fila k="Vehículo" v={vehiculo ? `${vehiculo.placa} · ${vehiculo.modelo}` : '—'} />
            <Fila k="Fecha" v={valores.fecha || '—'} />
            <Fila k="Horario" v={valores.hora ? `${String(valores.hora).padStart(2, '0')}:00 · ${valores.duracionHoras} h` : '—'} />
            <Fila k="Estado" v={valores.estado} />
          </dl>
          <div className="mt-8 border-t border-white/70 pt-6">
            <p className="text-xs uppercase text-white/70">Costo estimado</p>
            <p className="credito mt-2 text-[64px] leading-[0.86]">${costo}</p>
          </div>
        </aside>
      </div>
    </section>
  )
}

/**
 * Disponibilidad del vehículo en la fecha (GET /disponibilidad). Las horas con otra clase AGENDADA
 * aparecen tachadas y no se pueden elegir: así se evita el 409 antes de enviar.
 */
function HorasDisponibles({ vehiculoId, fecha, hora, codigoPropio, onElegir }) {
  const [horas, setHoras] = useState([])
  useEffect(() => {
    if (!vehiculoId || !fecha) { setHoras([]); return }
    clasesApi.disponibilidad(vehiculoId, fecha).then(setHoras).catch(() => setHoras([]))
  }, [vehiculoId, fecha])

  return (
    <div className="sm:col-span-2">
      <p className="credito mb-2 text-base text-white/70">Disponibilidad</p>
      {!vehiculoId || !fecha ? (
        <p className="font-wasted text-[17px]">[ elige vehículo y fecha para ver las horas libres ]</p>
      ) : (
        <AnimatePresence mode="popLayout">
          <motion.div key={vehiculoId + fecha} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid grid-cols-7 border-l border-t border-white sm:grid-cols-13">
            {horas.map((h) => {
              const libre = h.libre || h.codigo === codigoPropio
              const elegida = String(h.hora) === String(hora)
              return (
                <button key={h.hora} type="button" disabled={!libre} onClick={() => onElegir(h.hora)}
                  title={libre ? `Libre · ${h.hora}:00` : `Ocupada por ${h.codigo} · ${h.nombre}`}
                  className={`credito border-b border-r border-white py-2.5 text-lg transition-colors ${
                    elegida ? 'bg-white text-carbon' : libre ? 'hover:text-signal' : 'cursor-not-allowed text-white/25 line-through'}`}>
                  {String(h.hora).padStart(2, '0')}
                </button>
              )
            })}
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  )
}

const input = (error) =>
  `w-full rounded-none border-0 border-b bg-transparent py-2.5 text-base text-white placeholder:text-white/35 outline-none transition-colors ${
    error ? 'border-signal' : 'border-white focus:border-white/50'}`

function Campo({ label, error, ayuda, className = '', children }) {
  return (
    <div className={className}>
      <label className="credito mb-1 block text-base text-white/70">{label}</label>
      {children}
      <p className={`mt-2 min-h-[16px] text-xs uppercase leading-none ${error ? 'text-signal' : 'text-white/45'}`}>{error || ayuda || ''}</p>
    </div>
  )
}

function Segmentado({ name, valor, onChange, opciones }) {
  return (
    <div className="mt-1 grid grid-cols-2 border border-white">
      {opciones.map(([v, texto]) => (
        <label key={v} className={`cursor-pointer px-3 py-2 text-center text-sm uppercase transition-colors ${valor === v ? 'bg-white text-carbon' : 'hover:text-signal'}`}>
          <input type="radio" name={name} value={v} checked={valor === v} onChange={onChange} className="sr-only" />
          {texto}
        </label>
      ))}
    </div>
  )
}

function Fila({ k, v }) {
  return (
    <div className="flex justify-between gap-4 border-b border-white/20 pb-2">
      <dt className="text-xs uppercase text-white/70">{k}</dt>
      <dd className="text-right">{v}</dd>
    </div>
  )
}
