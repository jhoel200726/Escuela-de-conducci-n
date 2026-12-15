package com.itq.examen.clasepractica.soap;

import jakarta.xml.bind.annotation.XmlAccessType;
import jakarta.xml.bind.annotation.XmlAccessorType;
import jakarta.xml.bind.annotation.XmlType;

import java.math.BigDecimal;

/** Objeto que viaja dentro del mensaje SOAP (JAXB lo convierte a XML). */
@XmlAccessorType(XmlAccessType.FIELD)
@XmlType(name = "clasePractica", propOrder = {
        "id", "codigo", "alumnoNombre", "fecha", "hora", "duracionHoras", "estado",
        "vehiculoPlaca", "vehiculoModelo", "costoTotal"})
public class ClasePracticaSoapDto {

    private Long id;
    private String codigo;
    private String alumnoNombre;
    private String fecha;
    private Integer hora;
    private Integer duracionHoras;
    private String estado;
    private String vehiculoPlaca;
    private String vehiculoModelo;
    private BigDecimal costoTotal;

    public ClasePracticaSoapDto() {
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getCodigo() { return codigo; }
    public void setCodigo(String codigo) { this.codigo = codigo; }
    public String getAlumnoNombre() { return alumnoNombre; }
    public void setAlumnoNombre(String alumnoNombre) { this.alumnoNombre = alumnoNombre; }
    public String getFecha() { return fecha; }
    public void setFecha(String fecha) { this.fecha = fecha; }
    public Integer getHora() { return hora; }
    public void setHora(Integer hora) { this.hora = hora; }
    public Integer getDuracionHoras() { return duracionHoras; }
    public void setDuracionHoras(Integer duracionHoras) { this.duracionHoras = duracionHoras; }
    public String getEstado() { return estado; }
    public void setEstado(String estado) { this.estado = estado; }
    public String getVehiculoPlaca() { return vehiculoPlaca; }
    public void setVehiculoPlaca(String vehiculoPlaca) { this.vehiculoPlaca = vehiculoPlaca; }
    public String getVehiculoModelo() { return vehiculoModelo; }
    public void setVehiculoModelo(String vehiculoModelo) { this.vehiculoModelo = vehiculoModelo; }
    public BigDecimal getCostoTotal() { return costoTotal; }
    public void setCostoTotal(BigDecimal costoTotal) { this.costoTotal = costoTotal; }
}
