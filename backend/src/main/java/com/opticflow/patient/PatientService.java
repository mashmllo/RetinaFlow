package com.opticflow.patient;

import com.opticflow.audit.AuditService;
import com.opticflow.common.ApiException;
import com.opticflow.common.CodeGenerator;
import com.opticflow.identity.CurrentUserService;
import java.time.LocalDate;
import java.util.Map;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PatientService {

    private final PatientRepository patients;
    private final CurrentUserService currentUsers;
    private final CodeGenerator codeGenerator;
    private final AuditService auditService;

    public PatientService(
            PatientRepository patients,
            CurrentUserService currentUsers,
            CodeGenerator codeGenerator,
            AuditService auditService
    ) {
        this.patients = patients;
        this.currentUsers = currentUsers;
        this.codeGenerator = codeGenerator;
        this.auditService = auditService;
    }

    @Transactional
    public Patient create(
            String syntheticName,
            LocalDate dateOfBirth,
            String sex,
            String notes,
            String actorEmail,
            String correlationId
    ) {
        var actor = currentUsers.require(actorEmail);
        var patient = patients.save(new Patient(
                codeGenerator.patientCode(),
                syntheticName,
                dateOfBirth,
                sex,
                notes,
                actor
        ));
        auditService.record(
                null,
                actor,
                "PATIENT_CREATED",
                "PATIENT",
                patient.getId(),
                Map.of("patientCode", patient.getPatientCode()),
                correlationId
        );
        return patient;
    }

    @Transactional(readOnly = true)
    public Patient require(UUID id) {
        return patients.findById(id)
                .orElseThrow(() -> new ApiException(
                        HttpStatus.NOT_FOUND,
                        "RESOURCE_NOT_FOUND",
                        "Patient not found."
                ));
    }

    @Transactional(readOnly = true)
    public Page<Patient> list(int page, int size) {
        return patients.findAll(PageRequest.of(page, Math.min(size, 100)));
    }
}
