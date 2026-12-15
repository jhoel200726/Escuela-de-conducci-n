package com.itq.examen.clasepractica.soap;

import com.itq.examen.common.RecursoNoEncontradoException;
import com.itq.examen.clasepractica.dto.ClasePracticaResponse;
import com.itq.examen.clasepractica.service.ClasePracticaService;
import jakarta.jws.WebService;
import org.springframework.stereotype.Component;

/**
 * Endpoint SOAP. NO repite logica: llama al MISMO ClasePracticaService que usa el Controller REST.
 */
@Component
@WebService(
        serviceName = "ClasePracticaService",
        portName = "ClasePracticaPort",
        targetNamespace = ClasePracticaSoapService.NS,
        endpointInterface = "com.itq.examen.clasepractica.soap.ClasePracticaSoapService")
public class ClasePracticaSoapServiceImpl implements ClasePracticaSoapService {

    private final ClasePracticaService service;

    public ClasePracticaSoapServiceImpl(ClasePracticaService service) {
        this.service = service;
    }

    @Override
    public ClasePracticaSoapDto consultarClasePorCodigo(String codigo) throws ClaseNoEncontradaFault {
        if (codigo == null || codigo.isBlank()) {
            throw new ClaseNoEncontradaFault("Debe enviar un código");
        }
        try {
            return toSoap(service.buscarPorCodigo(codigo.trim()));
        } catch (RecursoNoEncontradoException ex) {
            throw new ClaseNoEncontradaFault(ex.getMessage());   // -> SOAP Fault
        }
    }

    private ClasePracticaSoapDto toSoap(ClasePracticaResponse r) {
        ClasePracticaSoapDto dto = new ClasePracticaSoapDto();
        dto.setId(r.id());
        dto.setCodigo(r.codigo());
        dto.setAlumnoNombre(r.alumnoNombre());
        dto.setFecha(r.fecha().toString());
        dto.setHora(r.hora());
        dto.setDuracionHoras(r.duracionHoras());
        dto.setEstado(r.estado());
        dto.setVehiculoPlaca(r.vehiculoPlaca());
        dto.setVehiculoModelo(r.vehiculoModelo());
        dto.setCostoTotal(r.costoTotal());
        return dto;
    }
}
