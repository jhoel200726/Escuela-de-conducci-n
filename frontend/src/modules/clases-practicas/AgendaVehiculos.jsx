import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { clasesApi } from './clasesApi.js'
import { proximosDias } from '../../lib/fechas.js'

const HORAS = Array.from({ length: 13 }, (_, i) => i + 7) // 7..19

/**
 * Agenda del día en DESIGN-4: vehículos × horas con hairlines blancas.
 * Celda blanca = clase AGENDADA (clic para editar). Celda vacía = clic para agendar con datos ya llenos.
 */
export default function AgendaVehiculos({ vehiculos, version }) {
  const dias = proximosDias(7)
  const [fecha, setFecha] = useState(dias[0].iso)
  const [clases, setClases] = useState([])

  useEffect(() => {
    clasesApi.agenda(fecha).then(setClases).catch(() => setClases([]))
  }, [fecha, version])

  const agendadas = clases.filter((c) => c.estado === 'AGENDADA')
  const clase = (vehiculoId, h) => agendadas.find((c) => c.vehiculoId === vehiculoId && c.hora === h)
  // una clase de 2 horas también ocupa la siguiente: se muestra como continuación
  const continua = (vehiculoId, h) => agendadas.find((c) => c.vehiculoId === vehiculoId && c.duracionHoras === 2 && c.hora + 1 === h)

  return (
    <section id="agenda" className="py-12">
      <div className="flex flex-wrap items-end gap-6">
        <h2 className="wordmark text-[56px] sm:text-[80px]">Agenda</h2>
        <span className="font-wasted text-[17px]">[ {agendadas.length} clases · toca una hora vacía para agendar ]</span>
        <div className="no-scrollbar ml-auto flex gap-0 overflow-x-auto border border-white">
          {dias.map((d) => (
            <button key={d.iso} onClick={() => setFecha(d.iso)}
              className={`shrink-0 px-3 py-2 text-xs uppercase transition-colors ${fecha === d.iso ? 'bg-white text-carbon' : 'hover:text-signal'}`}>
              {d.dia} {d.num}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 overflow-x-auto">
        <table className="w-full min-w-[960px] table-fixed border-collapse">
          <thead>
            <tr className="credito text-base text-white/70">
              <th className="w-44 pb-3 text-left font-normal">Vehículo</th>
              {HORAS.map((h) => <th key={h} className="pb-3 font-normal">{String(h).padStart(2, '0')}</th>)}
            </tr>
          </thead>
          <tbody>
            {vehiculos.map((v) => (
              <tr key={v.id} className="border-t border-white/70">
                <td className="py-2 pr-3">
                  <span className="credito block text-xl">{v.placa}</span>
                  <span className="block text-[11px] uppercase leading-none text-white/60">{v.modelo}</span>
                </td>
                {HORAS.map((h) => {
                  const c = clase(v.id, h)
                  const sigue = !c && continua(v.id, h)
                  return (
                    <td key={h} className="border-l border-white/20 p-0">
                      {c ? (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                          <Link to={`/clases-practicas/${c.id}/editar`} title={`${c.codigo} · ${c.alumnoNombre}`}
                            className="credito flex h-12 items-center justify-center bg-white text-lg text-carbon transition-colors hover:bg-signal hover:text-white">
                            {c.codigo.slice(4)}
                          </Link>
                        </motion.div>
                      ) : sigue ? (
                        <div title={`${sigue.codigo} continúa`} className="h-12 bg-white/25" />
                      ) : (
                        <Link to={`/clases-practicas/nueva?vehiculoId=${v.id}&fecha=${fecha}&hora=${h}`} aria-label={`Agendar ${v.placa} a las ${h}:00`}
                          className="group flex h-12 items-center justify-center text-white/0 transition-colors hover:text-signal">
                          <span className="text-lg">+</span>
                        </Link>
                      )}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
