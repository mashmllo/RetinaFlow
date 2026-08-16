package com.opticflow.casework;

import com.opticflow.audit.AuditService;
import com.opticflow.common.ApiException;
import com.opticflow.common.CodeGenerator;
import com.opticflow.identity.CurrentUserService;
import com.opticflow.patient.PatientRepository;
import java.util.Map;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ScreeningCaseService {

    private final ScreeningCaseRepository cases;
    private final PatientRepository patients;
    private final CurrentUserService currentUsers;
    private final CodeGenerator codeGenerator;
    private final AuditService auditService;

    public ScreeningCaseService(
            ScreeningCaseRepository cases,
            PatientRepository patients,
            CurrentUserService currentUsers,
            CodeGenerator codeGenerator,
            AuditService auditService
    ) {
        this.cases = cases;
        this.patients = patients;
        this.currentUsers = currentUsers;
        this.codeGenerator = codeGenerator;
        this.auditService = auditService;
    }

    @Transactional
    public ScreeningCase create(UUID patientId, String actorEmail, String correlationId) {
        var actor = currentUsers.require(actorEmail);
        var patient = patients.findById(patientId)
                .orElseThrow(() -> new ApiException(
                        HttpStatus.NOT_FOUND,
                        "RESOURCE_NOT_FOUND",
                        "Patient not found."
                ));
        var screeningCase = cases.save(new ScreeningCase(codeGenerator.caseCode(), patient, actor));
        auditService.record(
                screeningCase.getId(),
                actor,
                "CASE_CREATED",
                "SCREENING_CASE",
                screeningCase.getId(),
                Map.of(
                        "caseCode", screeningCase.getCaseCode(),
                        "patientId", patient.getId().toString()
                ),
                correlationId
        );
        return screeningCase;
    }

    @Transactional(readOnly = true)
    public ScreeningCase require(UUID id) {
        return cases.findById(id)
                .orElseThrow(() -> new ApiException(
                        HttpStatus.NOT_FOUND,
                        "RESOURCE_NOT_FOUND",
                        "Screening case not found."
                ));
    }

    @Transactional(readOnly = true)
    public Page<ScreeningCase> list(int page, int size) {
        return cases.findAll(PageRequest.of(page, Math.min(size, 100)));
    }
}
