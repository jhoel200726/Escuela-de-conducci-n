// Validación reactiva del formulario (misma regla que el DTO del back).
const CODIGO = /^CLS-\d{4}$/
const NOMBRE = /^[\p{L} ]+$/u

export const CLASE_VACIA = {
  codigo: '',
  alumnoNombre: '',
  fecha: '',
  hora: '',
  duracionHoras: '1',
  estado: 'AGENDADA',
  vehiculoId: '',
}

function entero(valor) {
  if (valor === '' || valor === null || valor === undefined) return null
  const n = Number(valor)
  return Number.isInteger(n) ? n : NaN
}

export function validarClase(v) {
  const e = {}

  if (!v.codigo.trim()) e.codigo = 'El código es obligatorio'
  else if (!CODIGO.test(v.codigo.trim())) e.codigo = 'Usa el formato CLS-0001'

  const nombre = v.alumnoNombre.trim()
  if (!nombre) e.alumnoNombre = 'El nombre del alumno es obligatorio'
  else if (nombre.length < 3 || nombre.length > 100) e.alumnoNombre = 'Entre 3 y 100 caracteres'
  else if (!NOMBRE.test(nombre)) e.alumnoNombre = 'Solo letras y espacios'

  if (!v.fecha) e.fecha = 'La fecha es obligatoria'

  const hora = entero(v.hora)
  if (hora === null) e.hora = 'La hora es obligatoria'
  else if (Number.isNaN(hora)) e.hora = 'Debe ser un número entero'
  else if (hora < 7 || hora > 19) e.hora = 'La hora debe estar entre 7 y 19'

  const dur = entero(v.duracionHoras)
  if (dur === null) e.duracionHoras = 'La duración es obligatoria'
  else if (Number.isNaN(dur) || dur < 1 || dur > 2) e.duracionHoras = 'La duración es de 1 o 2 horas'

  if (!['AGENDADA', 'DICTADA'].includes(v.estado)) e.estado = 'Elige AGENDADA o DICTADA'

  if (!v.vehiculoId) e.vehiculoId = 'Elige un vehículo'

  return e
}

/** Convierte los valores del formulario (strings) al DTO que espera el back. */
export function aDto(v) {
  const num = (x) => (x === '' ? null : Number(x))
  return {
    codigo: v.codigo.trim(),
    alumnoNombre: v.alumnoNombre.trim(),
    fecha: v.fecha || null,
    hora: num(v.hora),
    duracionHoras: num(v.duracionHoras),
    estado: v.estado,
    vehiculoId: num(v.vehiculoId),
  }
}

export function aFormulario(c) {
  return {
    codigo: c.codigo,
    alumnoNombre: c.alumnoNombre,
    fecha: c.fecha,
    hora: String(c.hora),
    duracionHoras: String(c.duracionHoras),
    estado: c.estado,
    vehiculoId: String(c.vehiculoId),
  }
}
