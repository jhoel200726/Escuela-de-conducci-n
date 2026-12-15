package com.itq.examen.clasepractica.controller;

import com.itq.examen.clasepractica.dto.HoraDisponibleResponse;
import com.itq.examen.clasepractica.dto.ClasePracticaRequest;
import com.itq.examen.clasepractica.dto.ClasePracticaResponse;
import com.itq.examen.clasepractica.service.ClasePracticaService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.net.URI;
import java.time.LocalDate;
import java.util.List;

/** Controller delgado: recibe HTTP, valida con @Valid y delega todo al Service. */
@RestController
@RequestMapping("/api/v1/clases-practicas")
public class ClasePracticaController {

    private final ClasePracticaService service;

    public ClasePracticaController(ClasePracticaService service) {
        this.service = service;
    }

    @GetMapping
    public List<ClasePracticaResponse> listar() {
        return service.listar();                                   // 200
    }

    /** GET /api/v1/clases-practicas/disponibilidad?vehiculoId=1&fecha=2026-12-18 */
    @GetMapping("/disponibilidad")
    public List<HoraDisponibleResponse> disponibilidad(@RequestParam Long vehiculoId,
                                                       @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fecha) {
        return service.disponibilidad(vehiculoId, fecha);
    }

    /** GET /api/v1/clases-practicas/agenda?fecha=2026-12-18 */
    @GetMapping("/agenda")
    public List<ClasePracticaResponse> agenda(@RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fecha) {
        return service.agenda(fecha);
    }

    @GetMapping("/{id}")
    public ClasePracticaResponse buscar(@PathVariable Long id) {
        return service.buscarPorId(id);                            // 200 o 404
    }

    @PostMapping
    public ResponseEntity<ClasePracticaResponse> crear(@Valid @RequestBody ClasePracticaRequest request) {
        ClasePracticaResponse creada = service.crear(request);
        URI location = ServletUriComponentsBuilder.fromCurrentRequest()
                .path("/{id}").buildAndExpand(creada.id()).toUri();
        return ResponseEntity.created(location).body(creada);      // 201 + Location
    }

    @PutMapping("/{id}")
    public ClasePracticaResponse actualizar(@PathVariable Long id, @Valid @RequestBody ClasePracticaRequest request) {
        return service.actualizar(id, request);                    // 200, 400, 404 o 409
    }

    /** PATCH /api/v1/clases-practicas/{id}/dictar  → 200, 404 o 409 si ya estaba DICTADA */
    @PatchMapping("/{id}/dictar")
    public ClasePracticaResponse dictar(@PathVariable Long id) {
        return service.dictar(id);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {  // solo ADMIN (SecurityConfig)
        service.eliminar(id);
        return ResponseEntity.noContent().build();                 // 204
    }
}
