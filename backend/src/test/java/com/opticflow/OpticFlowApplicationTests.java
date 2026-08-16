package com.opticflow;

import static org.assertj.core.api.Assertions.assertThat;

import com.opticflow.audit.AuditEventRepository;
import com.opticflow.auth.AuthService;
import com.opticflow.casework.CaseStatus;
import com.opticflow.casework.ScreeningCaseService;
import com.opticflow.identity.AppUserRepository;
import com.opticflow.identity.MedicalRank;
import com.opticflow.patient.PatientService;
import java.time.LocalDate;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest
class OpticFlowApplicationTests {

    @Autowired
    private AppUserRepository users;

    @Autowired
    private AuthService authService;

    @Autowired
    private PatientService patientService;

    @Autowired
    private ScreeningCaseService caseService;

    @Autowired
    private AuditEventRepository auditEvents;

    @Test
    void seedsTheCompleteDemoRoleHierarchy() {
        assertThat(users.findByEmailIgnoreCase("staff@opticflow.local")).isPresent();
        assertThat(users.findByEmailIgnoreCase("mo@opticflow.local")
                .orElseThrow()
                .getMedicalRank())
                .isEqualTo(MedicalRank.MEDICAL_OFFICER);
        assertThat(users.findByEmailIgnoreCase("hod@opticflow.local")
                .orElseThrow()
                .getMedicalRank())
                .isEqualTo(MedicalRank.HEAD_OF_DEPARTMENT);
    }

    @Test
    void authenticatesASeededUserAndIssuesAJwt() {
        var result = authService.login("staff@opticflow.local", "demo-password");

        assertThat(result.accessToken()).isNotBlank();
        assertThat(result.user().applicationRole()).isEqualTo("CLINIC_STAFF");
        assertThat(result.user().medicalRank()).isNull();
    }

    @Test
    @Transactional
    void createsAPatientAndDraftCaseWithAuditEvents() {
        var correlationId = UUID.randomUUID().toString();
        var patient = patientService.create(
                "Synthetic Patient",
                LocalDate.of(1975, 4, 3),
                "FEMALE",
                "Demo record",
                "staff@opticflow.local",
                correlationId
        );
        var screeningCase = caseService.create(
                patient.getId(),
                "staff@opticflow.local",
                correlationId
        );

        assertThat(patient.getPatientCode()).startsWith("P-");
        assertThat(screeningCase.getCaseCode()).startsWith("C-");
        assertThat(screeningCase.getStatus()).isEqualTo(CaseStatus.DRAFT);
        assertThat(screeningCase.getRequiredSignoffRank()).isEqualTo(MedicalRank.CONSULTANT);
        assertThat(auditEvents.count()).isEqualTo(2);
    }

    @Test
    void rankOrderingEnforcesConsultantMinimum() {
        assertThat(MedicalRank.MEDICAL_OFFICER.meetsOrExceeds(MedicalRank.CONSULTANT)).isFalse();
        assertThat(MedicalRank.ASSOCIATE_CONSULTANT.meetsOrExceeds(MedicalRank.CONSULTANT)).isFalse();
        assertThat(MedicalRank.CONSULTANT.meetsOrExceeds(MedicalRank.CONSULTANT)).isTrue();
        assertThat(MedicalRank.HEAD_OF_DEPARTMENT.meetsOrExceeds(MedicalRank.CONSULTANT)).isTrue();
    }
}
