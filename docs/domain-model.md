# OpticFlow Domain Model

This document defines the Phase 1 persistence model for the OpticFlow MVP. It is the source of truth for the initial Spring Boot entities and Flyway migrations.

## Design principles

- Clinical decisions belong to authenticated human users.
- AI output is preliminary and is stored separately from final clinical decisions.
- Reports are immutable versions. A correction creates a new version.
- Rank is separate from application role.
- Case state changes are validated by the backend.
- Every material action creates an append-only audit event.
- Uploaded assets live in object storage; PostgreSQL stores metadata and provenance.
- Identifiers exposed by the API use UUIDs. Human-friendly case and patient codes are separate unique fields.

## Entity relationship diagram

```mermaid
erDiagram
    USER ||--o{ SCREENING_CASE : creates
    USER ||--o{ UPLOADED_ASSET : uploads
    USER ||--o{ MEDICAL_REVIEW : performs
    USER ||--o{ SIGN_OFF : signs
    USER ||--o{ AUDIT_EVENT : acts

    PATIENT ||--o{ SCREENING_CASE : has
    SCREENING_CASE ||--o{ UPLOADED_ASSET : contains
    SCREENING_CASE ||--o{ AI_REVIEW_RUN : processes
    SCREENING_CASE ||--o{ REPORT_VERSION : owns
    SCREENING_CASE ||--o{ MEDICAL_REVIEW : receives
    SCREENING_CASE ||--o{ ESCALATION : follows
    SCREENING_CASE ||--o| SIGN_OFF : completes
    SCREENING_CASE ||--o{ AUDIT_EVENT : records

    AI_REVIEW_RUN ||--o| REPORT_VERSION : produces
    REPORT_VERSION ||--o{ REPORT_VERSION : supersedes
    REPORT_VERSION ||--o{ MEDICAL_REVIEW : reviewed_as
    REPORT_VERSION ||--o| SIGN_OFF : finalised_by
    MEDICAL_REVIEW ||--o| ESCALATION : creates

    USER {
        uuid id PK
        string email UK
        string password_hash
        string display_name
        string application_role
        string medical_rank
        boolean active
        timestamptz created_at
        timestamptz updated_at
    }

    PATIENT {
        uuid id PK
        string patient_code UK
        string synthetic_name
        date date_of_birth
        string sex
        jsonb metadata
        uuid created_by FK
        timestamptz created_at
        timestamptz updated_at
    }

    SCREENING_CASE {
        uuid id PK
        string case_code UK
        uuid patient_id FK
        string status
        string required_signoff_rank
        uuid current_reviewer_id FK
        integer lock_version
        uuid created_by FK
        timestamptz submitted_at
        timestamptz signed_off_at
        timestamptz closed_at
        timestamptz created_at
        timestamptz updated_at
    }

    UPLOADED_ASSET {
        uuid id PK
        uuid case_id FK
        string asset_type
        string original_filename
        string media_type
        bigint size_bytes
        string object_key UK
        string sha256
        integer version
        string processing_status
        uuid uploaded_by FK
        timestamptz created_at
    }

    AI_REVIEW_RUN {
        uuid id PK
        uuid case_id FK
        string status
        string pipeline_version
        string model_provider
        string model_name
        string model_version
        string prompt_version
        string input_manifest_hash
        jsonb stage_results
        string failure_code
        text failure_detail
        timestamptz started_at
        timestamptz completed_at
        timestamptz created_at
    }

    REPORT_VERSION {
        uuid id PK
        uuid case_id FK
        integer version
        string source
        uuid based_on_version_id FK
        uuid ai_review_run_id FK
        uuid created_by FK
        jsonb content
        string content_hash
        timestamptz created_at
    }

    MEDICAL_REVIEW {
        uuid id PK
        uuid case_id FK
        uuid report_version_id FK
        uuid reviewer_id FK
        string reviewer_rank_snapshot
        string decision
        text notes
        jsonb amendments
        timestamptz created_at
    }

    ESCALATION {
        uuid id PK
        uuid case_id FK
        uuid medical_review_id FK
        string from_rank
        string to_rank
        uuid assigned_reviewer_id FK
        string status
        text reason
        timestamptz accepted_at
        timestamptz resolved_at
        timestamptz created_at
    }

    SIGN_OFF {
        uuid id PK
        uuid case_id FK
        uuid report_version_id FK
        uuid signer_id FK
        string signer_rank_snapshot
        string content_hash
        text statement
        timestamptz signed_at
    }

    AUDIT_EVENT {
        uuid id PK
        uuid case_id FK
        uuid actor_id FK
        string actor_type
        string event_type
        string entity_type
        uuid entity_id
        jsonb details
        string correlation_id
        timestamptz occurred_at
    }
```

## Enumerations

### Application role

| Value | Purpose |
| --- | --- |
| `ADMIN` | User administration, policy configuration, dashboards, and audit access |
| `CLINIC_STAFF` | Patient creation, case creation, uploads, and submission |
| `CLINICIAN` | Medical review, amendment, escalation, and permitted sign-off |

### Medical rank

Ranks are ordered so the backend can compare reviewer authority.

| Value | Order | Default final sign-off authority |
| --- | ---: | --- |
| `MEDICAL_OFFICER` | 10 | No |
| `ASSOCIATE_CONSULTANT` | 20 | Configurable; disabled for the MVP |
| `CONSULTANT` | 30 | Yes |
| `SENIOR_CONSULTANT` | 40 | Yes |
| `HEAD_OF_DEPARTMENT` | 50 | Yes |

Only users with the `CLINICIAN` role may have a medical rank. The MVP default minimum sign-off rank is `CONSULTANT`.

### Asset type

- `LEFT_EYE_IMAGE`
- `RIGHT_EYE_IMAGE`
- `SUPPORTING_DOCUMENT`
- `GENERATED_REPORT`

### Asset processing status

- `UPLOADED`
- `VALIDATED`
- `REJECTED`
- `SUPERSEDED`

### AI review run status

- `QUEUED`
- `VALIDATING`
- `EXTRACTING_DOCUMENTS`
- `CHECKING_IMAGE_QUALITY`
- `ANALYSING`
- `DRAFTING_REPORT`
- `NEEDS_MORE_INFO`
- `COMPLETED`
- `FAILED`
- `CANCELLED`

### Report source

- `AI_DRAFT`
- `AI_REVISION`
- `CLINICIAN_AMENDMENT`
- `FINAL`

### Medical review decision

- `CLAIMED`
- `AMENDED`
- `REJECTED_AI_ASSESSMENT`
- `REQUESTED_MORE_INFO`
- `REQUESTED_AI_REVISION`
- `ESCALATED`
- `SIGNED_OFF`

### Escalation status

- `PENDING`
- `ACCEPTED`
- `RESOLVED`
- `CANCELLED`

## Important constraints

1. `(case_id, version)` is unique for `report_version`.
2. `(case_id, asset_type, version)` is unique for `uploaded_asset`.
3. A case has at most one active `PENDING` or `ACCEPTED` escalation.
4. A case has at most one current sign-off. Corrections supersede the previous final report and are audit events; rows are never silently replaced.
5. A `FINAL` report must be based on an earlier report version.
6. A sign-off must reference a `FINAL` report version from the same case.
7. `signer_rank_snapshot` must meet or exceed the case's `required_signoff_rank`.
8. A Medical Officer can never create a sign-off.
9. AI runs and AI-authored report versions do not have a human `created_by`; their provenance comes from `ai_review_run_id`.
10. Uploaded files and report contents are never hard-deleted through normal application operations.
11. `audit_event` is append-only and cannot be updated by application users.
12. Optimistic locking through `screening_case.lock_version` prevents two reviewers from applying conflicting transitions.

## Report content storage

`report_version.content` uses JSONB because AI and clinical report fields will evolve. Fields that participate in permissions, routing, or queries remain normalised on the case or related entities.

Every report version stores a canonical SHA-256 `content_hash`. Sign-off copies that hash so the application can prove which exact report content was approved.

## Audit event minimum set

- `PATIENT_CREATED`
- `CASE_CREATED`
- `ASSET_UPLOADED`
- `ASSET_VALIDATED`
- `CASE_SUBMITTED`
- `AI_REVIEW_STARTED`
- `AI_STAGE_COMPLETED`
- `AI_REVIEW_COMPLETED`
- `AI_REVIEW_FAILED`
- `REPORT_VERSION_CREATED`
- `MEDICAL_REVIEW_CLAIMED`
- `REPORT_AMENDED`
- `MORE_INFORMATION_REQUESTED`
- `AI_REVISION_REQUESTED`
- `CASE_ESCALATED`
- `ESCALATION_ACCEPTED`
- `REPORT_SIGNED_OFF`
- `CASE_REFERRED`
- `CASE_CLOSED`

Each event includes a correlation ID so one user request or AI run can be reconstructed across services.
