package com.itq.examen.clasepractica.soap;

import jakarta.xml.ws.WebFault;

/** Se devuelve al cliente como SOAP Fault cuando el codigo no existe. */
@WebFault(name = "ClaseNoEncontrada", targetNamespace = ClasePracticaSoapService.NS)
public class ClaseNoEncontradaFault extends Exception {

    public ClaseNoEncontradaFault(String message) {
        super(message);
    }
}
