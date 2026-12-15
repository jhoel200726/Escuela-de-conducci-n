import { http } from '../../api/http.js'

const BASE = '/api/v1/clases-practicas'

export const clasesApi = {
  listar: () => http(BASE),
  buscar: (id) => http(`${BASE}/${id}`),
  crear: (datos) => http(BASE, { method: 'POST', body: datos }),
  actualizar: (id, datos) => http(`${BASE}/${id}`, { method: 'PUT', body: datos }),
  eliminar: (id) => http(`${BASE}/${id}`, { method: 'DELETE' }),
  dictar: (id) => http(`${BASE}/${id}/dictar`, { method: 'PATCH' }),
  agenda: (fecha) => http(`${BASE}/agenda?fecha=${fecha}`),
  disponibilidad: (vehiculoId, fecha) => http(`${BASE}/disponibilidad?vehiculoId=${vehiculoId}&fecha=${fecha}`),
  vehiculos: () => http('/api/v1/vehiculos'),
}
