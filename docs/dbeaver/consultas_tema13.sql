-- =====================================================================
--  TEMA 13 · Consultas para DBeaver (base examen_lp2)
--  Ejecuta una consulta con Ctrl+Enter (Cmd+Enter en Mac) con el cursor dentro.
--  Las de la sección 4 DEBEN fallar: demuestran las restricciones (última barrera).
-- =====================================================================

-- 1. Listado como lo muestra la API (RF2: nombre del vehículo relacionado)
SELECT cp.id, cp.codigo, cp.alumno_nombre, v.placa || ' - ' || v.modelo AS vehiculo,
       cp.fecha, lpad(cp.hora::text, 2, '0') || ':00' AS hora, cp.duracion_horas, cp.estado,
       v.costo_hora * cp.duracion_horas AS costo_total
FROM clase_practica cp
JOIN vehiculo v ON v.id = cp.vehiculo_id
ORDER BY cp.fecha, cp.hora;

-- 2. Buscar por código (lo mismo que hace la operación SOAP consultarClasePorCodigo)
SELECT cp.*, v.placa, v.modelo
FROM clase_practica cp JOIN vehiculo v ON v.id = cp.vehiculo_id
WHERE cp.codigo = 'CLS-0001';

-- 3. Regla de negocio: ¿algún vehículo con dos clases AGENDADAS en la misma fecha y hora?
--    Debe devolver 0 filas.
SELECT vehiculo_id, fecha, hora, count(*) AS clases
FROM clase_practica
WHERE estado = 'AGENDADA'
GROUP BY vehiculo_id, fecha, hora
HAVING count(*) > 1;

-- 3b. Disponibilidad de un vehículo en una fecha (igual que GET /disponibilidad)
SELECT h AS hora,
       CASE WHEN cp.id IS NULL THEN 'LIBRE' ELSE 'OCUPADA · ' || cp.codigo || ' · ' || cp.alumno_nombre END AS estado
FROM generate_series(7, 19) AS h
LEFT JOIN clase_practica cp ON cp.vehiculo_id = 1 AND cp.fecha = DATE '2026-12-18' AND cp.hora = h AND cp.estado = 'AGENDADA'
ORDER BY h;

-- 3c. Agenda de un día (igual que GET /agenda)
SELECT v.placa, cp.hora, cp.duracion_horas, cp.codigo, cp.alumno_nombre, cp.estado
FROM clase_practica cp JOIN vehiculo v ON v.id = cp.vehiculo_id
WHERE cp.fecha = DATE '2026-12-18'
ORDER BY cp.hora, v.placa;

-- 3d. Horas y dinero por cobrar por vehículo (solo AGENDADAS)
SELECT v.placa, v.modelo, count(cp.id) AS clases,
       coalesce(sum(cp.duracion_horas), 0) AS horas,
       coalesce(sum(v.costo_hora * cp.duracion_horas), 0) AS por_cobrar
FROM vehiculo v
LEFT JOIN clase_practica cp ON cp.vehiculo_id = v.id AND cp.estado = 'AGENDADA'
GROUP BY v.id, v.placa, v.modelo
ORDER BY por_cobrar DESC;

-- 4. Restricciones: CADA una debe dar ERROR (el back las traduce a 409, nunca 500)
-- 4a. Horario ocupado -> ux_clase_vehiculo_horario_agendada
INSERT INTO clase_practica (codigo, alumno_nombre, fecha, hora, duracion_horas, estado, vehiculo_id)
VALUES ('CLS-0090', 'Prueba Choque', '2026-12-18', 10, 1, 'AGENDADA', 1);
-- 4b. Código duplicado -> uq_clase_codigo
INSERT INTO clase_practica (codigo, alumno_nombre, fecha, hora, duracion_horas, estado, vehiculo_id)
VALUES ('CLS-0001', 'Prueba Duplicado', '2026-12-25', 9, 1, 'AGENDADA', 2);
-- 4c. Hora fuera de rango -> ck_clase_hora
INSERT INTO clase_practica (codigo, alumno_nombre, fecha, hora, duracion_horas, estado, vehiculo_id)
VALUES ('CLS-0091', 'Prueba Hora', '2026-12-25', 20, 1, 'AGENDADA', 2);
-- 4d. Duración inválida -> ck_clase_duracion
INSERT INTO clase_practica (codigo, alumno_nombre, fecha, hora, duracion_horas, estado, vehiculo_id)
VALUES ('CLS-0092', 'Prueba Duracion', '2026-12-25', 9, 3, 'AGENDADA', 2);
-- 4e. Vehículo inexistente -> FK
INSERT INTO clase_practica (codigo, alumno_nombre, fecha, hora, duracion_horas, estado, vehiculo_id)
VALUES ('CLS-0093', 'Prueba FK', '2026-12-25', 9, 1, 'AGENDADA', 999);

-- 5. Ver todas las restricciones de las dos tablas (útil para explicar el diseño)
SELECT tc.table_name, tc.constraint_name, tc.constraint_type, cc.check_clause
FROM information_schema.table_constraints tc
LEFT JOIN information_schema.check_constraints cc ON cc.constraint_name = tc.constraint_name
WHERE tc.table_name IN ('vehiculo', 'clase_practica') AND tc.constraint_name NOT LIKE '%not_null%'
ORDER BY tc.table_name, tc.constraint_type;

SELECT indexname, indexdef FROM pg_indexes WHERE tablename = 'clase_practica';

-- 6. Usuarios del proyecto base (la clave está en BCrypt, nunca en texto plano)
SELECT id, username, rol, left(password_hash, 7) || '…' AS hash FROM usuario;
