package com.itq.examen.clasepractica.dto;

import com.itq.examen.clasepractica.entity.Vehiculo;

import java.math.BigDecimal;

/** Para llenar el select del formulario (RF6). */
public record VehiculoResponse(Long id, String placa, String modelo, BigDecimal costoHora) {

    public static VehiculoResponse from(Vehiculo v) {
        return new VehiculoResponse(v.getId(), v.getPlaca(), v.getModelo(), v.getCostoHora());
    }
}
