package com.itq.examen.clasepractica.controller;

import com.itq.examen.clasepractica.dto.VehiculoResponse;
import com.itq.examen.clasepractica.service.ClasePracticaService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/** Catalogo para el select del formulario. */
@RestController
@RequestMapping("/api/v1/vehiculos")
public class VehiculoController {

    private final ClasePracticaService service;

    public VehiculoController(ClasePracticaService service) {
        this.service = service;
    }

    @GetMapping
    public List<VehiculoResponse> listar() {
        return service.listarVehiculos();
    }
}
