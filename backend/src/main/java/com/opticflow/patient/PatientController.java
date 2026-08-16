package com.opticflow.patient;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Past;
import jakarta.validation.constraints.Size;
import java.net.URI;
import java.security.Principal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.springframework.data.domain.Page;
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
@RequestMapping("/api/v1/patients")
public class PatientController {

    private final PatientService patientService;

    public PatientController(PatientService patientService) {
        this.patientService = patientService;
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'CLINIC_STAFF')")
    ResponseEntity<PatientResponse> create(
            @Valid @RequestBody CreatePatientRequest request,
            Principal principal,
            @RequestHeader(name = "X-Correlation-ID", required = false) String correlationId
    ) {
        var effectiveCorrelationId = correlationId == null || correlationId.isBlank()
                ? UUID.randomUUID().toString()
                : correlationId;
        var patient = patientService.create(
                request.syntheticName(),
                request.dateOfBirth(),
                request.sex(),
                request.notes(),
                principal.getName(),
                effectiveCorrelationId
        );
        return ResponseEntity
                .created(URI.create("/api/v1/patients/" + patient.getId()))
                .body(PatientResponse.from(patient));
    }

    @GetMapping("/{patientId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'CLINIC_STAFF', 'CLINICIAN')")
    PatientResponse get(@PathVariable UUID patientId) {
        return PatientResponse.from(patientService.require(patientId));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'CLINIC_STAFF', 'CLINICIAN')")
    PageResponse<PatientResponse> list(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        var results = patientService.list(page, size);
        return PageResponse.from(results.map(PatientResponse::from));
    }

    record CreatePatientRequest(
            @NotBlank @Size(max = 120) String syntheticName,
            @Past LocalDate dateOfBirth,
            @Size(max = 32) String sex,
            @Size(max = 4000) String notes
    ) {
    }

    public record PatientResponse(
            UUID id,
            String patientCode,
            String syntheticName,
            LocalDate dateOfBirth,
            String sex,
            String notes,
            Instant createdAt,
            Instant updatedAt
    ) {
        static PatientResponse from(Patient patient) {
            return new PatientResponse(
                    patient.getId(),
                    patient.getPatientCode(),
                    patient.getSyntheticName(),
                    patient.getDateOfBirth(),
                    patient.getSex(),
                    patient.getNotes(),
                    patient.getCreatedAt(),
                    patient.getUpdatedAt()
            );
        }
    }

    public record PageResponse<T>(
            List<T> content,
            int page,
            int size,
            long totalElements,
            int totalPages
    ) {
        public static <T> PageResponse<T> from(Page<T> page) {
            return new PageResponse<>(
                    page.getContent(),
                    page.getNumber(),
                    page.getSize(),
                    page.getTotalElements(),
                    page.getTotalPages()
            );
        }
    }
}
