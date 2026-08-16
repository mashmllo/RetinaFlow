package com.opticflow.casework;

import com.opticflow.identity.AppUser;
import com.opticflow.identity.MedicalRank;
import com.opticflow.patient.Patient;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import jakarta.persistence.Version;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "screening_case")
public class ScreeningCase {

    @Id
    private UUID id;

    @Column(name = "case_code", nullable = false, unique = true, length = 24)
    private String caseCode;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "patient_id", nullable = false)
    private Patient patient;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 40)
    private CaseStatus status;

    @Enumerated(EnumType.STRING)
    @Column(name = "required_signoff_rank", nullable = false, length = 32)
    private MedicalRank requiredSignoffRank;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "current_reviewer_id")
    private AppUser currentReviewer;

    @Version
    @Column(name = "lock_version", nullable = false)
    private long version;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "created_by", nullable = false)
    private AppUser createdBy;

    @Column(name = "submitted_at")
    private Instant submittedAt;

    @Column(name = "signed_off_at")
    private Instant signedOffAt;

    @Column(name = "closed_at")
    private Instant closedAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected ScreeningCase() {
    }

    public ScreeningCase(String caseCode, Patient patient, AppUser createdBy) {
        this.id = UUID.randomUUID();
        this.caseCode = caseCode;
        this.patient = patient;
        this.createdBy = createdBy;
        this.status = CaseStatus.DRAFT;
        this.requiredSignoffRank = MedicalRank.CONSULTANT;
    }

    @PrePersist
    void prePersist() {
        var now = Instant.now();
        if (id == null) {
            id = UUID.randomUUID();
        }
        createdAt = now;
        updatedAt = now;
    }

    @PreUpdate
    void preUpdate() {
        updatedAt = Instant.now();
    }

    public UUID getId() {
        return id;
    }

    public String getCaseCode() {
        return caseCode;
    }

    public Patient getPatient() {
        return patient;
    }

    public CaseStatus getStatus() {
        return status;
    }

    public MedicalRank getRequiredSignoffRank() {
        return requiredSignoffRank;
    }

    public AppUser getCurrentReviewer() {
        return currentReviewer;
    }

    public long getVersion() {
        return version;
    }

    public Instant getSubmittedAt() {
        return submittedAt;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }
}
