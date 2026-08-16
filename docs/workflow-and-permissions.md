# Workflow and Permission Specification

This document defines which state transitions are allowed and who may perform them. The Spring Boot backend is responsible for enforcement.

## Case statuses

- `DRAFT`
- `SUBMITTED`
- `AI_REVIEW`
- `NEEDS_MORE_INFO`
- `AWAITING_MEDICAL_REVIEW`
- `UNDER_MEDICAL_REVIEW`
- `AI_REVISION_REQUESTED`
- `ESCALATED`
- `SIGNED_OFF`
- `REFERRED`
- `CLOSED`

AI execution failures are recorded on `AIReviewRun`. When a run fails, the case returns from `AI_REVIEW` to `SUBMITTED` and an `AI_REVIEW_FAILED` audit event is written. This keeps operational failure separate from the clinical case state.

## State transition table

| From | Action | To | Allowed actor | Required conditions |
| --- | --- | --- | --- | --- |
| — | Create case | `DRAFT` | Clinic Staff, Admin | Patient exists |
| `DRAFT` | Submit | `SUBMITTED` | Case creator, Clinic Staff, Admin | Required images and document are present and valid |
| `SUBMITTED` | Start AI review | `AI_REVIEW` | System | No active AI run exists |
| `AI_REVIEW` | Request information | `NEEDS_MORE_INFO` | System | AI identifies missing or ungradable input |
| `AI_REVIEW` | Complete draft | `AWAITING_MEDICAL_REVIEW` | System | Valid AI report version created |
| `AI_REVIEW` | Record run failure | `SUBMITTED` | System | Failure details and retry eligibility recorded |
| `NEEDS_MORE_INFO` | Resubmit | `SUBMITTED` | Clinic Staff, Admin | Requested information supplied |
| `AWAITING_MEDICAL_REVIEW` | Claim review | `UNDER_MEDICAL_REVIEW` | Eligible clinician | Rank meets queue requirement; no other active reviewer |
| `UNDER_MEDICAL_REVIEW` | Save amendment | `UNDER_MEDICAL_REVIEW` | Current reviewer | New report version created |
| `UNDER_MEDICAL_REVIEW` | Request information | `NEEDS_MORE_INFO` | Current reviewer | Reason is required |
| `UNDER_MEDICAL_REVIEW` | Request AI revision | `AI_REVISION_REQUESTED` | Current reviewer | Feedback and source report version are recorded |
| `AI_REVISION_REQUESTED` | Start AI revision | `AI_REVIEW` | System | New AI run references reviewer feedback |
| `UNDER_MEDICAL_REVIEW` | Escalate | `ESCALATED` | Current reviewer | Reason and next permitted rank are recorded |
| `ESCALATED` | Accept escalation | `UNDER_MEDICAL_REVIEW` | Eligible higher-rank clinician | Reviewer rank is at least the escalation target |
| `UNDER_MEDICAL_REVIEW` | Sign off | `SIGNED_OFF` | Authorised clinician | Final report exists and rank satisfies all sign-off rules |
| `SIGNED_OFF` | Refer | `REFERRED` | Signing clinician, Admin system action | Signed report recommends referral |
| `SIGNED_OFF` | Close | `CLOSED` | Signing clinician, Admin system action | Signed report does not require referral |
| `REFERRED` | Close | `CLOSED` | Authorised clinician, Admin | Referral outcome recorded |

Any transition not listed here is rejected with `409 CASE_TRANSITION_NOT_ALLOWED`.

## Rank and escalation rules

1. Rank order is Medical Officer, Associate Consultant, Consultant, Senior Consultant, then Head of Department.
2. An escalation normally targets the next rank in that order.
3. Urgent routing may skip ranks only if an administrator enables that policy.
4. The Head of Department cannot escalate further; they may request information, request an AI revision, amend, reject, or sign off.
5. A clinician may read any case in a queue visible to their rank, but only the current reviewer may mutate its medical review.
6. Claiming a case uses optimistic locking so two clinicians cannot become the current reviewer.
7. An MO can read, claim, amend, request information, request an AI revision, and escalate.
8. An MO can never sign off.
9. The MVP disables Associate Consultant final sign-off.
10. Consultant, Senior Consultant, and Head of Department may sign off if their rank meets the case's required minimum.
11. A case initially reviewed by an MO has a minimum sign-off rank of Consultant, even when the AI recommends a lower review rank.
12. AI routing may raise the required sign-off rank but may not lower the policy minimum.

The effective required rank is:

```text
max(
  institution policy minimum,
  workflow-derived minimum,
  AI-recommended minimum accepted by routing policy
)
```

## Permission matrix

| Capability | Admin | Clinic Staff | MO | Associate Consultant | Consultant | Senior Consultant | HOD | System |
| --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Create patient and case | Yes | Yes | No | No | No | No | No | No |
| Upload or replace input | Yes | Yes | No | No | No | No | No | No |
| Submit or resubmit | Yes | Yes | No | No | No | No | No | No |
| Read AI report | Yes | Limited | Yes | Yes | Yes | Yes | Yes | Yes |
| Claim eligible case | No | No | Yes | Yes | Yes | Yes | Yes | No |
| Add medical amendment | No | No | Yes | Yes | Yes | Yes | Yes | No |
| Request more information | No | No | Yes | Yes | Yes | Yes | Yes | Yes |
| Request AI revision | No | No | Yes | Yes | Yes | Yes | Yes | No |
| Escalate | No | No | Yes | Yes | Yes | Yes | No | No |
| Sign off | No | No | No | No by default | Yes | Yes | Yes | No |
| Refer or close signed case | Policy only | No | No | No | Yes | Yes | Yes | No |
| Configure rank policy | Yes | No | No | No | No | No | No | No |
| View complete audit history | Yes | No | Assigned case | Assigned case | Assigned case | Assigned case | Assigned case | Service only |

`Clinic Staff` receives only the operational case outcome and information requests. Medical observations and draft reports are not exposed by default.

## Sign-off validation

A sign-off request succeeds only when all conditions are true:

1. The case is `UNDER_MEDICAL_REVIEW`.
2. The caller is the current reviewer.
3. The caller has application role `CLINICIAN`.
4. The caller has sign-off authority under current policy.
5. The caller's rank is greater than or equal to `requiredSignoffRank`.
6. The selected report version belongs to the case.
7. A new immutable `FINAL` report version has been created.
8. The caller confirms the sign-off statement.
9. There is no unresolved request for information or pending escalation.
10. The case version supplied through `If-Match` still matches.

## Information-request behaviour

An information request records:

- requested items
- human-readable reason
- requesting AI run or clinician
- originating report version
- timestamp
- resolution status

When Clinic Staff supplies replacement inputs, earlier assets remain stored as `SUPERSEDED`. Resubmission creates a new AI run using a new input-manifest hash.

## Report revision behaviour

- AI drafts, AI revisions, clinician amendments, and final reports are distinct immutable versions.
- A reviewer amendment records a machine-readable patch and produces a complete new report version.
- AI revision feedback is treated as input to a new AI run.
- AI-generated content never modifies clinician-authored content in place.
- Final sign-off records the exact report content hash.

## Concurrency and idempotency

- Mutating case requests require `If-Match` with the current case version.
- Upload completion, case submission, AI-run creation, escalation, and sign-off accept an `Idempotency-Key`.
- Reusing a key with the same request returns the original result.
- Reusing a key with different content returns `409 IDEMPOTENCY_KEY_REUSED`.
