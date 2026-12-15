package com.itq.examen.clasepractica.soap;

import jakarta.jws.WebMethod;
import jakarta.jws.WebParam;
import jakarta.jws.WebResult;
import jakarta.jws.WebService;

/** Contrato SOAP (JAX-WS). El WSDL se genera a partir de esta interfaz. */
@WebService(name = "ClasePracticaSoap", targetNamespace = ClasePracticaSoapService.NS)
public interface ClasePracticaSoapService {

    String NS = "http://soap.examen.itq.com/clases-practicas";

    @WebMethod(operationName = "consultarClasePorCodigo")
    @WebResult(name = "clase")
    ClasePracticaSoapDto consultarClasePorCodigo(@WebParam(name = "codigo") String codigo)
            throws ClaseNoEncontradaFault;
}
