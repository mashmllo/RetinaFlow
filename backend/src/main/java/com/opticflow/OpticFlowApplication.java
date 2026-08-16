package com.opticflow;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

@SpringBootApplication
@ConfigurationPropertiesScan
public class OpticFlowApplication {

    public static void main(String[] args) {
        SpringApplication.run(OpticFlowApplication.class, args);
    }
}
