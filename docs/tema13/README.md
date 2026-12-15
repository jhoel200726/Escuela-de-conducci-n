# Tema 13 · Escuela de conducción: clases prácticas

Diseño del front: **DESIGN-4 (Freshman · cine sobre terciopelo negro)**.

## Cómo probarlo

1. Ejecuta `docs/tema13/bd.sql` en la base `examen_lp2` (crea `vehiculo` (placa UNIQUE con formato AAA-1234, modelo, costo_hora NUMERIC(10,2) > 0) y `clase_practica` (codigo UNIQUE CLS-0001, alumno_nombre, fecha DATE, hora 7–19, duracion_horas 1–2, estado AGENDADA/DICTADA, vehiculo_id FK); 5 registros por tabla).
2. Levanta el back (`ExamenApplication`) y el front (`npm run dev`).
3. Entra en `http://localhost:5173/clases-practicas` con un usuario de prueba.
4. Importa `docs/insomnia-tema13.json` en Insomnia (carpeta *Tema 13*). Todas las peticiones traen Basic Auth configurado.

| Usuario | Clave | Rol |
|---|---|---|
| `admin` | `admin123` | ADMIN · puede eliminar |
| `operador` | `oper123` | OPERADOR · DELETE → 403 |

## Endpoints

| Método | Ruta | Respuesta |
|---|---|---|
| GET | `/api/v1/clases-practicas` | 200 · lista con el nombre de vehiculo (RF2) |
| GET | `/api/v1/clases-practicas/{id}` | 200 · 404 |
| POST | `/api/v1/clases-practicas` | 201 + `Location` · 400 · 404 (vehiculo no existe) · 409 |
| PUT | `/api/v1/clases-practicas/{id}` | 200 · 400 · 404 · 409 |
| DELETE | `/api/v1/clases-practicas/{id}` | 204 (ADMIN) · 403 (OPERADOR) · 404 |
| GET | `/api/v1/vehiculos` | 200 · datos del select (RF6) |
| GET | `/api/v1/clases-practicas/disponibilidad?vehiculoId=1&fecha=2026-12-18` | 200 · horas 7–19 libres u ocupadas · 400 sin fecha · 404 vehiculo inexistente |
| GET | `/api/v1/clases-practicas/agenda?fecha=2026-12-18` | 200 · todos los registros del día |
| PATCH | `/api/v1/clases-practicas/{id}/dictar` | 200 · pasa a DICTADA · 404 · 409 si ya estaba DICTADA |
| SOAP | `/ws/clases-practicas` → `consultarClasePorCodigo(codigo)` | datos reales · SOAP Fault si no existe |
| GET | `/ws/clases-practicas?wsdl` | WSDL |

Sin sesión ni Basic Auth, cualquier ruta del módulo responde **401**.

Cuerpo JSON (POST/PUT): `codigo, alumnoNombre, fecha, hora, duracionHoras, estado, vehiculoId`.

## Funcionalidades extra (además de lo que pide el examen)

- **Disponibilidad por horas** en el formulario: al elegir vehiculo y fecha se piden las horas al back; las ocupadas salen tachadas y no se pueden elegir, así el usuario evita el 409 antes de enviar. Al editar, la hora del propio registro sigue disponible.
- **Agenda del día**: cuadrícula vehiculo × hora para los próximos 7 días. Clic en una celda ocupada → editar; clic en una libre → formulario con vehiculo, fecha y hora ya llenos.
- **Acción rápida `PATCH /{id}/dictar`**: pasa el registro a DICTADA sin abrir el formulario. Usa el mismo Service; si ya estaba DICTADA responde 409.
- **Indicadores**: activos, dictadas y dinero proyectado.
- **Tabla**: filtro por estado, búsqueda, orden por cualquier columna, paginación de 8 en 8 y **exportar CSV** (abre bien en Excel).
- **Toasts** de confirmación al crear, editar, dictar o eliminar.

## DBeaver

Guía de conexión y consultas listas en [`docs/dbeaver/`](../dbeaver/README.md): listado con JOIN, comprobación de la regla, disponibilidad, agenda, ingresos y cinco INSERT inválidos que demuestran las restricciones.

## Regla de negocio (RF4 · 409)

Un vehículo no puede tener dos clases **AGENDADAS** en la misma fecha y hora.

Se aplica en **tres barreras**:

1. **Front** (`validar*.js`): formato y rangos de cada campo; Guardar queda deshabilitado mientras haya errores.
2. **Service** (`ClasePracticaServiceImpl`): `@Valid` en el DTO (400 con error por campo). Después, en el Service, el código duplicado y el choque de horario (`existsByVehiculoIdAndFechaAndHoraAndEstado`) lanzan `ReglaNegocioException` → **409** con mensaje claro. Al editar se usa la variante `...AndIdNot` para no chocar consigo mismo.
3. **PostgreSQL** (`bd.sql`): `UNIQUE`, `CHECK` e índice único parcial `ux_clase_vehiculo_horario_agendada`. Si algo se salta el Service (por ejemplo, dos peticiones al mismo tiempo), `GlobalExceptionHandler` traduce `DataIntegrityViolationException` a **409**, nunca a 500.

El estado DICTADA no bloquea el horario: solo se cuentan las clases AGENDADAS.

## Guion de la defensa

| Qué se pide | Cómo hacerlo |
|---|---|
| Crear desde el front | **Nuevo/a** → llenar → Guardar. Vuelve al listado con aviso y la fila nueva. |
| Editar desde el front | **Editar** en una fila → cambiar → Guardar. |
| Eliminar desde el front | Entrar como `admin` → **Eliminar** → confirmar → 204. |
| **400** | Insomnia *05 Crear inválida*. En el front: marca *Modo prueba: enviar sin validar en el front* y guarda con datos malos; los mensajes del back aparecen debajo de cada campo. En modo normal escribe código `CLS-12`, alumno `J4`, hora `21` y mira los errores en vivo. |
| **409** | Crear con vehículo **PBA-1234**, fecha **2026-12-18**, hora **10**, estado **AGENDADA** (choca con CLS-0002). También: código repetido `CLS-0001`. |
| **401** | Insomnia *10 Listar SIN autenticación*. |
| **403** | Entrar como `operador` → **Eliminar** → el aviso muestra «403 · Sin permiso». O Insomnia *11*. |
| SOAP existente | Insomnia *15* o SoapUI con `docs/soap/tema13_consultar_existente.xml` → devuelve los datos de `CLS-0001`. |
| SOAP Fault | Insomnia *16* o `docs/soap/tema13_consultar_inexistente.xml` → `<soap:Fault>` con el mensaje «No existe…». |

### SoapUI

1. *File → New SOAP Project* → WSDL: `http://localhost:8080/ws/clases-practicas?wsdl`.
2. En la petición generada: pestaña **Auth** → *Basic* → `admin` / `admin123` → marca *Authenticate pre-emptively*.
3. Pega el contenido del XML de `docs/soap/` y envía.

## Mapa de requisitos → código

| Req. | Dónde está |
|---|---|
| R1 | `docs/tema13/bd.sql` |
| R2 | `clasepractica/controller` → `service` (interfaz inyectada por constructor) → `repository`; DTO `dto/*Request` y `dto/*Response` |
| R3 | `service/ClasePracticaServiceImpl` (regla 409) + anotaciones en `dto/ClasePracticaRequest` + `GlobalExceptionHandler` |
| R4 | `frontend/src/modules/clases-practicas/` + `lib/useFormulario.js` |
| R5 | `config/SecurityConfig.java` |
| R6 | `clasepractica/soap/` (el `*SoapServiceImpl` llama al mismo `ClasePracticaService` que REST; `ClaseNoEncontradaFault` → SOAP Fault) |
| R7 | Commits, etiqueta `examen-final`, este README e `IA.md` |

## Decisiones técnicas que puedes justificar (I4)

- **La regla va en el Service y no en el Controller.** Así la reutilizan REST y SOAP, y el Controller solo traduce HTTP (SRP). Si estuviera en el front, cualquiera con Insomnia la saltaría.
- **409 y no 400.** El JSON es válido (400 es para datos mal formados). Lo que falla es el estado actual del recurso: el horario ya está ocupado. Por eso es un conflicto.
- **Índice único parcial en vez de un UNIQUE normal.** Un UNIQUE(fk, fecha, hora) impediría tener una clase DICTADA y otra activa en el mismo horario. El índice parcial (`WHERE estado = ...`) aplica la regla exacta y protege ante condiciones de carrera.
- **DTO de entrada y salida.** No se expone la entidad JPA: se controla qué entra (validación) y qué sale (nombre de vehiculo, sin relaciones lazy).
- **`saveAndFlush`.** Obliga a ejecutar el INSERT/UPDATE dentro del método, así una violación de la BD se convierte en 409 en el handler y no explota al hacer commit.
- **`join fetch` en el listado.** Trae vehiculo en la misma consulta (evita N+1).

## Front (DESIGN-4 (Freshman · cine sobre terciopelo negro))

lienzo negro plano sin tarjetas, sombras ni degradados; la palabra «autoescuela» en itálica ultraligera (Cormorant Garamond, sustituto de Editorial New) es la imagen del hero; «+ MENU» como única navegación; cinta fija abajo con las próximas clases AGENDADAS (como créditos de festival); etiquetas en Bebas Neue (sustituto de Altform) y frases entre corchetes en Caveat (sustituto de Wasted Year); hairlines blancas de 1 px como única estructura; rojo #ff2936 solo para errores y estados activos; three.js solo como polvo de proyector muy tenue (`FilmGrain.jsx`). Formulario reactivo con `useFormulario`: los errores se recalculan en cada cambio, aparecen debajo de cada campo y **Guardar** queda deshabilitado mientras haya alguno. Los 400 del back se pintan por campo y los 409/403/404 en un aviso arriba.
