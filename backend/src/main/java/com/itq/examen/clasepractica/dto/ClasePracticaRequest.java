package com.itq.examen.clasepractica.dto;

import jakarta.validation.constraints.*;

import java.time.LocalDate;

/** DTO de entrada (POST y PUT). Primera barrera: Bean Validation con @Valid. */
public record ClasePracticaRequest(

        @NotBlank(message = "El código es obligatorio")
        @Pattern(regexp = "^CLS-\\d{4}$", message = "El código debe tener el formato CLS-0001")
        String codigo,

        @NotBlank(message = "El nombre del alumno es obligatorio")
        @Size(min = 3, max = 100, message = "El nombre debe tener entre 3 y 100 caracteres")
        @Pattern(regexp = "^[\\p{L} ]+$", message = "El nombre solo puede tener letras y espacios")
        String alumnoNombre,

        @NotNull(message = "La fecha es obligatoria")
        LocalDate fecha,

        @NotNull(message = "La hora es obligatoria")
        @Min(value = 7, message = "La hora mínima es 7")
        @Max(value = 19, message = "La hora máxima es 19")
        Integer hora,

        @NotNull(message = "La duración es obligatoria")
        @Min(value = 1, message = "La duración mínima es 1 hora")
        @Max(value = 2, message = "La duración máxima es 2 horas")
        Integer duracionHoras,

        @NotBlank(message = "El estado es obligatorio")
        @Pattern(regexp = "^(AGENDADA|DICTADA)$", message = "El estado debe ser AGENDADA o DICTADA")
        String estado,

        @NotNull(message = "Debes elegir un vehículo")
        @Positive(message = "El vehículo no es válido")
        Long vehiculoId) {
}
