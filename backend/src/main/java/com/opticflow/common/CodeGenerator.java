package com.opticflow.common;

import java.util.UUID;
import org.springframework.stereotype.Component;

@Component
public class CodeGenerator {

    public String patientCode() {
        return "P-" + shortId();
    }

    public String caseCode() {
        return "C-" + shortId();
    }

    private String shortId() {
        return UUID.randomUUID().toString().substring(0, 8).toUpperCase();
    }
}
