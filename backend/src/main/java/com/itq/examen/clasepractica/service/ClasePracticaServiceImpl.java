package com.itq.examen.clasepractica.service;

import com.itq.examen.common.RecursoNoEncontradoException;
import com.itq.examen.common.ReglaNegocioException;
import com.itq.examen.clasepractica.dto.HoraDisponibleResponse;
import com.itq.examen.clasepractica.dto.ClasePracticaRequest;
import com.itq.examen.clasepractica.dto.ClasePracticaResponse;
import com.itq.examen.clasepractica.dto.VehiculoResponse;
import com.itq.examen.clasepractica.entity.ClasePractica;
import com.itq.examen.clasepractica.entity.EstadoClase;
import com.itq.examen.clasepractica.entity.Vehiculo;
import com.itq.examen.clasepractica.repository.ClasePracticaRepository;
import com.itq.examen.clasepractica.repository.VehiculoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import java.util.stream.IntStream;

@Service
@Transactional
public class ClasePracticaServiceImpl implements ClasePracticaService {

    private final ClasePracticaRepository claseRepo;
    private final VehiculoRepository vehiculoRepo;

    /** Inyeccion por constructor (sin @Autowired en campos). */
    public ClasePracticaServiceImpl(ClasePracticaRepository claseRepo, VehiculoRepository vehiculoRepo) {
        this.claseRepo = claseRepo;
        this.vehiculoRepo = vehiculoRepo;
    }

    @Override
    @Transactional(readOnly = true)
    public List<ClasePracticaResponse> listar() {
        return claseRepo.listarConVehiculo().stream().map(ClasePracticaResponse::from).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public ClasePracticaResponse buscarPorId(Long id) {
        return ClasePracticaResponse.from(obtener(id));
    }

    @Override
    @Transactional(readOnly = true)
    public ClasePracticaResponse buscarPorCodigo(String codigo) {
        return claseRepo.findByCodigo(codigo)
                .map(ClasePracticaResponse::from)
                .orElseThrow(() -> new RecursoNoEncontradoException("No existe una clase práctica con código " + codigo));
    }

    @Override
    public ClasePracticaResponse crear(ClasePracticaRequest req) {
        if (claseRepo.existsByCodigo(req.codigo())) {
            throw new ReglaNegocioException("Ya existe una clase práctica con el código " + req.codigo());
        }
        EstadoClase estado = EstadoClase.valueOf(req.estado());
        Vehiculo vehiculo = obtenerVehiculo(req.vehiculoId());
        if (estado == EstadoClase.AGENDADA
                && claseRepo.existsByVehiculoIdAndFechaAndHoraAndEstado(vehiculo.getId(), req.fecha(), req.hora(), EstadoClase.AGENDADA)) {
            throw horarioOcupado(vehiculo, req);
        }
        ClasePractica clase = new ClasePractica();
        copiar(req, estado, vehiculo, clase);
        return ClasePracticaResponse.from(claseRepo.saveAndFlush(clase));
    }

    @Override
    public ClasePracticaResponse actualizar(Long id, ClasePracticaRequest req) {
        ClasePractica clase = obtener(id);
        if (claseRepo.existsByCodigoAndIdNot(req.codigo(), id)) {
            throw new ReglaNegocioException("Ya existe otra clase práctica con el código " + req.codigo());
        }
        EstadoClase estado = EstadoClase.valueOf(req.estado());
        Vehiculo vehiculo = obtenerVehiculo(req.vehiculoId());
        if (estado == EstadoClase.AGENDADA
                && claseRepo.existsByVehiculoIdAndFechaAndHoraAndEstadoAndIdNot(
                        vehiculo.getId(), req.fecha(), req.hora(), EstadoClase.AGENDADA, id)) {
            throw horarioOcupado(vehiculo, req);
        }
        copiar(req, estado, vehiculo, clase);
        return ClasePracticaResponse.from(claseRepo.saveAndFlush(clase));
    }

    @Override
    public void eliminar(Long id) {
        if (!claseRepo.existsById(id)) {
            throw new RecursoNoEncontradoException("No existe la clase práctica con id " + id);
        }
        claseRepo.deleteById(id);
    }

    @Override
    @Transactional(readOnly = true)
    public List<VehiculoResponse> listarVehiculos() {
        return vehiculoRepo.findAll().stream().map(VehiculoResponse::from).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<HoraDisponibleResponse> disponibilidad(Long vehiculoId, LocalDate fecha) {
        obtenerVehiculo(vehiculoId); // 404 si el vehiculo no existe
        Map<Integer, ClasePractica> ocupadas = claseRepo
                .findByVehiculoIdAndFechaAndEstado(vehiculoId, fecha, EstadoClase.AGENDADA)
                .stream()
                .collect(Collectors.toMap(ClasePractica::getHora, Function.identity(), (a, b) -> a));
        return IntStream.rangeClosed(7, 19)
                .mapToObj(h -> ocupadas.containsKey(h)
                        ? HoraDisponibleResponse.ocupada(h, ocupadas.get(h).getCodigo(), ocupadas.get(h).getAlumnoNombre())
                        : HoraDisponibleResponse.libre(h))
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<ClasePracticaResponse> agenda(LocalDate fecha) {
        return claseRepo.listarPorFecha(fecha).stream().map(ClasePracticaResponse::from).toList();
    }

    @Override
    public ClasePracticaResponse dictar(Long id) {
        ClasePractica r = obtener(id);
        if (r.getEstado() == EstadoClase.DICTADA) {
            throw new ReglaNegocioException("La clase " + r.getCodigo() + " ya está DICTADA");
        }
        r.setEstado(EstadoClase.DICTADA);
        return ClasePracticaResponse.from(claseRepo.saveAndFlush(r));
    }

    // ---------------------------------------------------------------- auxiliares

    private ClasePractica obtener(Long id) {
        return claseRepo.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("No existe la clase práctica con id " + id));
    }

    private Vehiculo obtenerVehiculo(Long id) {
        return vehiculoRepo.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("No existe el vehículo con id " + id));
    }

    /** REGLA DE NEGOCIO (409): un vehiculo no puede tener dos clases AGENDADAS en la misma fecha y hora. */
    private ReglaNegocioException horarioOcupado(Vehiculo v, ClasePracticaRequest req) {
        return new ReglaNegocioException("El vehículo " + v.getPlaca() + " ya tiene una clase AGENDADA el "
                + req.fecha() + " a las " + req.hora() + ":00");
    }

    private void copiar(ClasePracticaRequest req, EstadoClase estado, Vehiculo vehiculo, ClasePractica clase) {
        clase.setCodigo(req.codigo().trim());
        clase.setAlumnoNombre(req.alumnoNombre().trim());
        clase.setFecha(req.fecha());
        clase.setHora(req.hora());
        clase.setDuracionHoras(req.duracionHoras());
        clase.setEstado(estado);
        clase.setVehiculo(vehiculo);
    }
}
