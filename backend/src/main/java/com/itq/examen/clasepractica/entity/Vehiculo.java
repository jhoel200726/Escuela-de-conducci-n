package com.itq.examen.clasepractica.entity;

import jakarta.persistence.*;

import java.math.BigDecimal;

/** Tabla relacionada: vehiculo de la escuela de conduccion. */
@Entity
@Table(name = "vehiculo")
public class Vehiculo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 8)
    private String placa;

    @Column(nullable = false, length = 60)
    private String modelo;

    @Column(name = "costo_hora", nullable = false, precision = 10, scale = 2)
    private BigDecimal costoHora;

    public Long getId() { return id; }
    public String getPlaca() { return placa; }
    public String getModelo() { return modelo; }
    public BigDecimal getCostoHora() { return costoHora; }
}
