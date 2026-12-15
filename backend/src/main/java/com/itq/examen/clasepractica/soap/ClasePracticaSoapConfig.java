package com.itq.examen.clasepractica.soap;

import jakarta.xml.ws.Endpoint;
import org.apache.cxf.Bus;
import org.apache.cxf.jaxws.EndpointImpl;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/** Publica el servicio en /ws/clases-practicas  (WSDL: /ws/clases-practicas?wsdl). */
@Configuration
public class ClasePracticaSoapConfig {

    @Bean
    public Endpoint clasePracticaEndpoint(Bus bus, ClasePracticaSoapServiceImpl impl) {
        EndpointImpl endpoint = new EndpointImpl(bus, impl);
        endpoint.publish("/clases-practicas");
        return endpoint;
    }
}
