package com.opticflow.identity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "app_user")
public class AppUser {

    @Id
    private UUID id;

    @Column(nullable = false, unique = true, length = 320)
    private String email;

    @Column(name = "password_hash", nullable = false)
    private String passwordHash;

    @Column(name = "display_name", nullable = false, length = 120)
    private String displayName;

    @Enumerated(EnumType.STRING)
    @Column(name = "application_role", nullable = false, length = 32)
    private ApplicationRole applicationRole;

    @Enumerated(EnumType.STRING)
    @Column(name = "medical_rank", length = 32)
    private MedicalRank medicalRank;

    @Column(nullable = false)
    private boolean active;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected AppUser() {
    }

    public AppUser(
            String email,
            String passwordHash,
            String displayName,
            ApplicationRole applicationRole,
            MedicalRank medicalRank
    ) {
        this.id = UUID.randomUUID();
        this.email = email.toLowerCase();
        this.passwordHash = passwordHash;
        this.displayName = displayName;
        this.applicationRole = applicationRole;
        this.medicalRank = medicalRank;
        this.active = true;
    }

    @PrePersist
    void prePersist() {
        var now = Instant.now();
        if (id == null) {
            id = UUID.randomUUID();
        }
        createdAt = now;
        updatedAt = now;
        validateRank();
    }

    @PreUpdate
    void preUpdate() {
        updatedAt = Instant.now();
        validateRank();
    }

    private void validateRank() {
        if (applicationRole != ApplicationRole.CLINICIAN && medicalRank != null) {
            throw new IllegalStateException("Only clinicians may have a medical rank");
        }
        if (applicationRole == ApplicationRole.CLINICIAN && medicalRank == null) {
            throw new IllegalStateException("Clinicians must have a medical rank");
        }
    }

    public UUID getId() {
        return id;
    }

    public String getEmail() {
        return email;
    }

    public String getPasswordHash() {
        return passwordHash;
    }

    public String getDisplayName() {
        return displayName;
    }

    public ApplicationRole getApplicationRole() {
        return applicationRole;
    }

    public MedicalRank getMedicalRank() {
        return medicalRank;
    }

    public boolean isActive() {
        return active;
    }
}
