package com.itq.examen.clasepractica.dto;

import com.itq.examen.clasepractica.entity.ClasePractica;
import com.itq.examen.clasepractica.entity.Vehiculo;

import java.math.BigDecimal;
import java.time.LocalDate;

/** DTO de salida: nunca se expone la entidad JPA. Incluye el nombre del vehiculo (RF2). */
public record ClasePracticaResponse(
        Long id,
        String codigo,
        String alumnoNombre,
        LocalDate fecha,
        Integer hora,
        Integer duracionHoras,
        String estado,
        Long vehiculoId,
        String vehiculoPlaca,
        String vehiculoModelo,
        String vehiculoNombre,
        BigDecimal costoTotal) {

    public static ClasePracticaResponse from(ClasePractica c) {
        Vehiculo v = c.getVehiculo();
        return new ClasePracticaResponse(
                c.getId(), c.getCodigo(), c.getAlumnoNombre(), c.getFecha(), c.getHora(),
                c.getDuracionHoras(), c.getEstado().name(),
                v.getId(), v.getPlaca(), v.getModelo(), v.getPlaca() + " - " + v.getModelo(),
                v.getCostoHora().multiply(BigDecimal.valueOf(c.getDuracionHoras())));
    }
}
