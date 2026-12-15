package com.itq.examen.clasepractica.service;

import com.itq.examen.clasepractica.dto.HoraDisponibleResponse;
import com.itq.examen.clasepractica.dto.ClasePracticaRequest;
import com.itq.examen.clasepractica.dto.ClasePracticaResponse;
import com.itq.examen.clasepractica.dto.VehiculoResponse;

import java.time.LocalDate;
import java.util.List;

/** Contrato del Service. REST y SOAP dependen de esta interfaz, no de la implementacion. */
public interface ClasePracticaService {

    List<ClasePracticaResponse> listar();

    ClasePracticaResponse buscarPorId(Long id);

    ClasePracticaResponse buscarPorCodigo(String codigo);

    ClasePracticaResponse crear(ClasePracticaRequest request);

    ClasePracticaResponse actualizar(Long id, ClasePracticaRequest request);

    void eliminar(Long id);

    List<VehiculoResponse> listarVehiculos();

    /** Horas 7–19 de un vehiculo en una fecha: libres u ocupadas por un registro AGENDADA. */
    List<HoraDisponibleResponse> disponibilidad(Long vehiculoId, LocalDate fecha);

    /** Todos los registros de una fecha (vista de agenda). */
    List<ClasePracticaResponse> agenda(LocalDate fecha);

    /** Acción rápida: pasa el registro a DICTADA. */
    ClasePracticaResponse dictar(Long id);
}
