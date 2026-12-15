-- =====================================================================
--  TEMA 13 · Escuela de conducción: clases prácticas
--  Crea las 2 tablas desde cero + semilla de 5 registros por tabla.
--  psql -U postgres -d examen_lp2 -f docs/tema13/bd.sql
-- =====================================================================
DROP TABLE IF EXISTS clase_practica;
DROP TABLE IF EXISTS vehiculo;

-- Tabla relacionada --------------------------------------------------
CREATE TABLE vehiculo (
    id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    placa       VARCHAR(8)    NOT NULL,
    modelo      VARCHAR(60)   NOT NULL,
    costo_hora  NUMERIC(10,2) NOT NULL,
    CONSTRAINT uq_vehiculo_placa   UNIQUE (placa),
    CONSTRAINT ck_vehiculo_placa   CHECK (placa ~ '^[A-Z]{3}-[0-9]{4}$'),
    CONSTRAINT ck_vehiculo_costo   CHECK (costo_hora > 0)
);

-- Tabla principal ----------------------------------------------------
CREATE TABLE clase_practica (
    id             BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    codigo         VARCHAR(8)   NOT NULL,
    alumno_nombre  VARCHAR(100) NOT NULL,
    fecha          DATE         NOT NULL,
    hora           INTEGER      NOT NULL,
    duracion_horas INTEGER      NOT NULL,
    estado         VARCHAR(10)  NOT NULL DEFAULT 'AGENDADA',
    vehiculo_id    BIGINT       NOT NULL REFERENCES vehiculo (id),
    CONSTRAINT uq_clase_codigo    UNIQUE (codigo),
    CONSTRAINT ck_clase_codigo    CHECK (codigo ~ '^CLS-[0-9]{4}$'),
    CONSTRAINT ck_clase_hora      CHECK (hora BETWEEN 7 AND 19),
    CONSTRAINT ck_clase_duracion  CHECK (duracion_horas BETWEEN 1 AND 2),
    CONSTRAINT ck_clase_estado    CHECK (estado IN ('AGENDADA', 'DICTADA'))
);

-- Última barrera de la regla de negocio: un vehículo no puede tener dos
-- clases AGENDADAS en la misma fecha y hora (índice único parcial).
CREATE UNIQUE INDEX ux_clase_vehiculo_horario_agendada
    ON clase_practica (vehiculo_id, fecha, hora)
    WHERE estado = 'AGENDADA';

-- Semilla ------------------------------------------------------------
INSERT INTO vehiculo (placa, modelo, costo_hora) VALUES
('PBA-1234', 'Chevrolet Aveo 2020',   15.00),
('PCD-5678', 'Kia Rio 2021',          16.50),
('PEF-9012', 'Hyundai Accent 2019',   14.00),
('PGH-3456', 'Suzuki Swift 2022',     17.25),
('PIJ-7890', 'Toyota Yaris 2023',     18.00);

INSERT INTO clase_practica (codigo, alumno_nombre, fecha, hora, duracion_horas, estado, vehiculo_id) VALUES
('CLS-0001', 'María Fernanda Torres', '2026-12-14',  8, 1, 'DICTADA',  1),
('CLS-0002', 'Carlos Andrés Pérez',   '2026-12-18', 10, 2, 'AGENDADA', 1),
('CLS-0003', 'Ana Lucía Guamán',      '2026-12-18', 10, 1, 'AGENDADA', 2),
('CLS-0004', 'Jorge Luis Andrade',    '2026-12-19', 15, 2, 'AGENDADA', 3),
('CLS-0005', 'Daniela Cevallos',      '2026-12-20',  7, 1, 'AGENDADA', 4);

SELECT 'vehiculo' AS tabla, count(*) FROM vehiculo
UNION ALL
SELECT 'clase_practica', count(*) FROM clase_practica;
