package com.itq.examen.clasepractica.repository;

import com.itq.examen.clasepractica.entity.Vehiculo;
import org.springframework.data.jpa.repository.JpaRepository;

public interface VehiculoRepository extends JpaRepository<Vehiculo, Long> {
}
