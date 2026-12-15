package com.itq.examen.clasepractica.repository;

import com.itq.examen.clasepractica.entity.ClasePractica;
import com.itq.examen.clasepractica.entity.EstadoClase;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface ClasePracticaRepository extends JpaRepository<ClasePractica, Long> {

    /** join fetch: trae el vehiculo en la misma consulta (evita N+1). */
    @Query("select c from ClasePractica c join fetch c.vehiculo order by c.fecha desc, c.hora desc")
    List<ClasePractica> listarConVehiculo();

    Optional<ClasePractica> findByCodigo(String codigo);

    boolean existsByCodigo(String codigo);

    boolean existsByCodigoAndIdNot(String codigo, Long id);

    /** Regla de negocio al crear. */
    boolean existsByVehiculoIdAndFechaAndHoraAndEstado(Long vehiculoId, LocalDate fecha, Integer hora, EstadoClase estado);

    /** Regla de negocio al editar: excluye la propia clase. */
    boolean existsByVehiculoIdAndFechaAndHoraAndEstadoAndIdNot(Long vehiculoId, LocalDate fecha, Integer hora,
                                                               EstadoClase estado, Long id);

    /** Agenda: todos los registros de una fecha con su vehiculo (una sola consulta). */
    @Query("select c from ClasePractica c join fetch c.vehiculo where c.fecha = :fecha order by c.hora")
    List<ClasePractica> listarPorFecha(@Param("fecha") LocalDate fecha);

    /** Disponibilidad: registros activos de un vehiculo en una fecha. */
    List<ClasePractica> findByVehiculoIdAndFechaAndEstado(Long vehiculoId, LocalDate fecha, EstadoClase estado);
}
