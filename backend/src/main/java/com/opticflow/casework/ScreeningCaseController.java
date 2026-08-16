package com.opticflow.casework;

import com.opticflow.patient.PatientController.PageResponse;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import java.net.URI;
import java.security.Principal;
import java.time.Instant;
import java.util.UUID;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/cases")
public class ScreeningCaseController {

    private final ScreeningCaseService caseService;

    public ScreeningCaseController(ScreeningCaseService caseService) {
        this.caseService = caseService;
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'CLINIC_STAFF')")
    ResponseEntity<CaseResponse> create(
            @Valid @RequestBody CreateCaseRequest request,
            Principal principal,
            @RequestHeader(name = "X-Correlation-ID", required = false) String correlationId
    ) {
        var effectiveCorrelationId = correlationId == null || correlationId.isBlank()
                ? UUID.randomUUID().toString()
                : correlationId;
        var screeningCase = caseService.create(request.patientId(), principal.getName(), effectiveCorrelationId);
        return ResponseEntity
                .created(URI.create("/api/v1/cases/" + screeningCase.getId()))
                .eTag(Long.toString(screeningCase.getVersion()))
                .body(CaseResponse.from(screeningCase));
    }

    @GetMapping("/{caseId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'CLINIC_STAFF', 'CLINICIAN')")
    ResponseEntity<CaseResponse> get(@PathVariable UUID caseId) {
        var screeningCase = caseService.require(caseId);
        return ResponseEntity.ok()
                .eTag(Long.toString(screeningCase.getVersion()))
                .body(CaseResponse.from(screeningCase));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'CLINIC_STAFF', 'CLINICIAN')")
    PageResponse<CaseResponse> list(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        var results = caseService.list(page, size);
        return PageResponse.from(results.map(CaseResponse::from));
    }

    record CreateCaseRequest(@NotNull UUID patientId) {
    }

    public record CaseResponse(
            UUID id,
            String caseCode,
            PatientSummary patient,
            String status,
            String requiredSignoffRank,
            ReviewerSummary currentReviewer,
            long version,
            Instant submittedAt,
            Instant createdAt,
            Instant updatedAt
    ) {
        static CaseResponse from(ScreeningCase screeningCase) {
            var reviewer = screeningCase.getCurrentReviewer() == null
                    ? null
                    : new ReviewerSummary(
                            screeningCase.getCurrentReviewer().getId(),
                            screeningCase.getCurrentReviewer().getDisplayName(),
                            screeningCase.getCurrentReviewer().getMedicalRank().name()
                    );
            return new CaseResponse(
                    screeningCase.getId(),
                    screeningCase.getCaseCode(),
                    new PatientSummary(
                            screeningCase.getPatient().getId(),
                            screeningCase.getPatient().getPatientCode()
                    ),
                    screeningCase.getStatus().name(),
                    screeningCase.getRequiredSignoffRank().name(),
                    reviewer,
                    screeningCase.getVersion(),
                    screeningCase.getSubmittedAt(),
                    screeningCase.getCreatedAt(),
                    screeningCase.getUpdatedAt()
            );
        }
    }

    public record PatientSummary(UUID id, String patientCode) {
    }

    public record ReviewerSummary(UUID id, String displayName, String medicalRank) {
    }
}
