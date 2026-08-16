# Initial API Contract

This document defines the REST surface needed for the first end-to-end OpticFlow milestone. The backend will expose it under `/api/v1`.

The Phase 2 backend currently implements login, current-user lookup, patient creation/list/detail, and draft-case creation/list/detail. The remaining endpoints in this document describe the target contract for later phases.

## Conventions

- JSON uses camelCase.
- Public IDs are UUIDs; `patientCode` and `caseCode` are display identifiers.
- Timestamps use ISO 8601 UTC.
- List endpoints use cursor pagination.
- Mutating case operations require `If-Match` after case creation.
- Creation and workflow-action endpoints accept `Idempotency-Key`.
- Errors use the shared envelope below.

```json
{
  "error": {
    "code": "CASE_TRANSITION_NOT_ALLOWED",
    "message": "A case cannot be signed off from AWAITING_MEDICAL_REVIEW.",
    "fieldErrors": [],
    "correlationId": "6512016d-9ab8-42f2-ac4b-edfba9e60fd3"
  }
}
```

## Authentication

| Method | Path | Purpose |
| --- | --- | --- |
| `POST` | `/auth/login` | Exchange email and password for access and refresh tokens |
| `POST` | `/auth/refresh` | Rotate an access token |
| `POST` | `/auth/logout` | Revoke the refresh token |
| `GET` | `/auth/me` | Return the current user, role, rank, and permissions |

## Patients

| Method | Path | Purpose |
| --- | --- | --- |
| `POST` | `/patients` | Create a synthetic patient |
| `GET` | `/patients` | Search patients |
| `GET` | `/patients/{patientId}` | Read patient details |
| `PATCH` | `/patients/{patientId}` | Update allowed synthetic demographics |

## Cases

| Method | Path | Purpose |
| --- | --- | --- |
| `POST` | `/cases` | Create a draft case |
| `GET` | `/cases` | List cases visible to the caller |
| `GET` | `/cases/{caseId}` | Return case summary, permissions, and current state |
| `POST` | `/cases/{caseId}/submit` | Submit or resubmit a complete case |
| `POST` | `/cases/{caseId}/claim` | Claim a case for medical review |
| `POST` | `/cases/{caseId}/request-information` | Request missing or replacement inputs |
| `POST` | `/cases/{caseId}/request-ai-revision` | Start a revision using reviewer feedback |
| `POST` | `/cases/{caseId}/escalations` | Escalate to the next permitted rank |
| `POST` | `/cases/{caseId}/sign-off` | Create the final report and sign-off |
| `POST` | `/cases/{caseId}/refer` | Mark a signed case as referred |
| `POST` | `/cases/{caseId}/close` | Close a signed or referred case |

### Case response

```json
{
  "id": "bafac6dc-6b7a-4e26-bb83-a0284e1324c1",
  "caseCode": "C-00042",
  "patient": {
    "id": "d60a2779-6995-432a-826f-63aeec152732",
    "patientCode": "P-00042"
  },
  "status": "AWAITING_MEDICAL_REVIEW",
  "requiredSignoffRank": "CONSULTANT",
  "currentReviewer": null,
  "latestReportVersion": 1,
  "version": 7,
  "allowedActions": [
    "CLAIM"
  ],
  "submittedAt": "2026-07-29T02:15:00Z",
  "updatedAt": "2026-07-29T02:17:04Z"
}
```

`allowedActions` is advisory for the UI. The backend always performs the authoritative permission check.

## Assets

Uploads use a three-step flow so large files do not pass through the Spring Boot process.

| Method | Path | Purpose |
| --- | --- | --- |
| `POST` | `/cases/{caseId}/assets/uploads` | Create an upload and return a short-lived object-storage URL |
| `POST` | `/cases/{caseId}/assets/{assetId}/complete` | Confirm checksum, size, and upload completion |
| `GET` | `/cases/{caseId}/assets` | List current and superseded assets |
| `GET` | `/cases/{caseId}/assets/{assetId}/download` | Return an authorised short-lived download URL |

Initial validation rules:

- eye images: `image/jpeg` or `image/png`
- supporting documents: `application/pdf`
- checksum: SHA-256 required
- maximum sizes are configured by asset type
- filenames are display metadata and are never used as object keys

## AI review runs

| Method | Path | Purpose |
| --- | --- | --- |
| `POST` | `/cases/{caseId}/ai-reviews` | Queue an AI run; normally called by the backend workflow |
| `GET` | `/cases/{caseId}/ai-reviews` | List runs and stages |
| `GET` | `/cases/{caseId}/ai-reviews/{runId}` | Read status, provenance, stages, and failure details |
| `POST` | `/cases/{caseId}/ai-reviews/{runId}/retry` | Retry an eligible failed run |
| `POST` | `/internal/ai-reviews/{runId}/events` | Receive authenticated stage updates from the AI service |

### AI run response

```json
{
  "id": "e299d569-27e8-4226-955c-d6519bd62709",
  "caseId": "bafac6dc-6b7a-4e26-bb83-a0284e1324c1",
  "status": "ANALYSING",
  "pipelineVersion": "opticflow-review-v1",
  "currentStage": "ANALYSING",
  "completedStages": [
    "VALIDATING",
    "EXTRACTING_DOCUMENTS",
    "CHECKING_IMAGE_QUALITY"
  ],
  "startedAt": "2026-07-29T02:15:03Z",
  "completedAt": null
}
```

## Reports

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/cases/{caseId}/reports` | List report versions and provenance |
| `GET` | `/cases/{caseId}/reports/{version}` | Read one report version |
| `POST` | `/cases/{caseId}/reports/{version}/amendments` | Create a clinician-authored report version |
| `GET` | `/cases/{caseId}/reports/final.pdf` | Download the signed final report |

### Structured report schema

```json
{
  "schemaVersion": "1.0",
  "submissionCompleteness": {
    "status": "COMPLETE",
    "missingItems": []
  },
  "imageQuality": {
    "leftEye": {
      "grade": "GOOD",
      "reason": null
    },
    "rightEye": {
      "grade": "ACCEPTABLE",
      "reason": "Disc boundary is partially obscured."
    }
  },
  "measurements": {
    "leftEyeCupToDiscRatio": 0.42,
    "rightEyeCupToDiscRatio": 0.71,
    "asymmetry": 0.29
  },
  "observations": [
    {
      "code": "POSSIBLE_ENLARGED_OPTIC_CUP",
      "eye": "RIGHT",
      "description": "Possible enlarged optic cup in the right eye.",
      "confidence": 0.91,
      "evidenceAssetIds": [
        "d5a63b10-a55d-4558-a455-856c841bc84d"
      ]
    }
  ],
  "preliminarySuspicion": "HIGH",
  "overallConfidence": 0.91,
  "uncertainties": [
    {
      "code": "PARTIAL_DISC_BOUNDARY",
      "description": "Right disc boundary is partially obscured.",
      "impact": "May affect the cup-to-disc ratio estimate."
    }
  ],
  "suggestedUrgency": "URGENT",
  "recommendedReviewerRank": "CONSULTANT",
  "requestedInformation": [],
  "summary": "Preliminary findings suggest suspicious right-eye optic disc asymmetry."
}
```

Allowed values:

- completeness: `COMPLETE`, `INCOMPLETE`
- image grade: `GOOD`, `ACCEPTABLE`, `POOR`, `UNGRADABLE`
- suspicion: `LOW`, `MODERATE`, `HIGH`, `UNGRADABLE`
- urgency: `ROUTINE`, `SEMI_URGENT`, `URGENT`, `REPEAT_IMAGING`

The report schema is shared between Spring Boot, FastAPI, and the frontend. Schema validation happens at every service boundary.

## Medical reviews and escalations

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/cases/{caseId}/medical-reviews` | List reviewer decisions |
| `GET` | `/cases/{caseId}/escalations` | List the escalation chain |
| `POST` | `/cases/{caseId}/escalations/{escalationId}/accept` | Accept an eligible escalation |

### Escalation request

```json
{
  "reason": "AI confidence is high, but the image boundary is partially obscured and Consultant confirmation is required.",
  "targetRank": "CONSULTANT"
}
```

The server validates `targetRank` against rank order and current routing policy.

### Sign-off request

```json
{
  "reportVersion": 3,
  "statement": "I have reviewed the source material, AI preliminary assessment, and amendments, and approve this report.",
  "outcome": "REFER"
}
```

The sign-off response returns the immutable final report version, signer details, report hash, and new case version.

## Queues and dashboard

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/queues/my-review` | Cases claimable or assigned to the clinician |
| `GET` | `/queues/escalations` | Escalations visible to the caller's rank |
| `GET` | `/dashboard/metrics` | Role-filtered operational metrics |

Useful queue filters:

- case status
- required reviewer rank
- suspicion
- urgency
- assigned reviewer
- submitted date

## Audit

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/cases/{caseId}/audit-events` | Read an authorised case timeline |
| `GET` | `/audit-events` | Admin search across the audit log |

The audit API never exposes password hashes, tokens, raw object-storage credentials, or unrestricted model-provider payloads.

## Real-time updates

The MVP may use polling for AI-run progress. The preferred follow-up is:

```text
GET /api/v1/cases/{caseId}/events
Content-Type: text/event-stream
```

Events include AI stage changes, information requests, new report versions, escalation assignment, and sign-off.

## Standard error codes

- `AUTHENTICATION_REQUIRED`
- `PERMISSION_DENIED`
- `VALIDATION_FAILED`
- `RESOURCE_NOT_FOUND`
- `CASE_TRANSITION_NOT_ALLOWED`
- `CASE_VERSION_CONFLICT`
- `CASE_ALREADY_CLAIMED`
- `SIGNOFF_RANK_INSUFFICIENT`
- `UNRESOLVED_INFORMATION_REQUEST`
- `ACTIVE_ESCALATION_EXISTS`
- `AI_RUN_ALREADY_ACTIVE`
- `AI_RUN_NOT_RETRYABLE`
- `UPLOAD_INCOMPLETE`
- `UNSUPPORTED_MEDIA_TYPE`
- `CHECKSUM_MISMATCH`
- `IDEMPOTENCY_KEY_REUSED`

## First vertical-slice acceptance test

The initial backend and frontend integration is complete when this sequence succeeds:

1. Clinic Staff signs in.
2. Clinic Staff creates a patient and draft case.
3. Clinic Staff uploads two eye images and one PDF.
4. Clinic Staff submits the case.
5. A mock AI run creates report version 1 and routes it to medical review.
6. An MO claims the case, creates an amendment, and escalates it.
7. A Consultant accepts the escalation and signs off report version 3.
8. The case is referred or closed.
9. The audit timeline contains every action in order.
10. Attempts by the MO to sign off return `403 SIGNOFF_RANK_INSUFFICIENT`.
