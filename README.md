# OpticFlow

**OpticFlow** is a portfolio healthtech project that models an AI-assisted glaucoma screening, medical review, escalation, and sign-off workflow.

The application demonstrates how an agentic AI system can prepare a preliminary assessment from uploaded retinal fundus images and supporting documents, while keeping qualified doctors responsible for every final clinical decision.

> OpticFlow is an educational software engineering project. It is not a medical device and is not intended for diagnosis, treatment, or real-world clinical use.

---

## Product Goal

OpticFlow is intended to support the complete path from case intake to final medical sign-off:

1. Clinic staff create a synthetic patient and screening case.
2. Retinal images and supporting documents are uploaded.
3. The AI checks that the submission is complete and that the images are usable.
4. The AI analyses the available material and prepares a structured preliminary assessment.
5. A doctor reviews the AI report, supporting evidence, confidence, and uncertainties.
6. The doctor may approve, amend, reject, or escalate the report.
7. Cases can move through progressively senior medical reviewers.
8. A sufficiently senior doctor provides the final sign-off.
9. Every AI action, edit, escalation, and sign-off is recorded in an audit trail.

The goal is to demonstrate full-stack system design for a realistic clinical-style review process, not to replace professional clinical judgement.

---

## Agentic AI Workflow

The AI component is more than a single risk-scoring endpoint. It acts as a controlled case-review agent that can:

- validate that required images and documents are present
- check retinal image quality and detect ungradable inputs
- request missing information or replacement images
- analyse the case for suspected glaucoma-related findings
- record cup-to-disc ratio estimates and asymmetry indicators
- produce a structured draft report
- show confidence, supporting observations, and uncertainties
- suggest referral urgency
- recommend the minimum reviewer rank required
- route the case to the correct review queue
- revise a draft after reviewer feedback without overwriting earlier versions
- recommend escalation when findings are severe, confidence is low, or the case is ambiguous

AI output is always a **preliminary assessment**. It must never be represented as a confirmed diagnosis or become final without an authorised doctor's sign-off.

---

## Medical Review Hierarchy

The planned review hierarchy is:

```text
Medical Officer (MO)
        |
        v
Associate Consultant
        |
        v
Consultant
        |
        v
Senior Consultant
        |
        v
Head of Department
```

### Sign-off rules

| Role | Read AI report | Add notes or amendments | Escalate | Final sign-off |
| --- | --- | --- | --- | --- |
| Medical Officer | Yes | Yes | Yes | No |
| Associate Consultant | Yes | Yes | Yes | Subject to configured policy |
| Consultant | Yes | Yes | Yes | Yes |
| Senior Consultant | Yes | Yes | Yes | Yes |
| Head of Department | Yes | Yes | Yes | Yes |

When an MO handles a case, the final report must be signed off by at least a **Consultant**. The MO can still review the AI report, add a clinical summary, and prepare the case for a senior reviewer.

Review and sign-off policies should be configurable rather than hard-coded so that the demonstration can model different institutions.

---

## Case Workflow

```text
DRAFT
  |
  v
SUBMITTED
  |
  v
AI_REVIEW
  |---> NEEDS_MORE_INFO
  |          |
  |          v
  |       SUBMITTED
  |
  v
AWAITING_MEDICAL_REVIEW
  |
  v
UNDER_MEDICAL_REVIEW
  |---> NEEDS_MORE_INFO
  |---> AI_REVISION_REQUESTED
  |---> ESCALATED --------------------.
  |                                    |
  |                                    v
  |                         NEXT REVIEWER RANK
  |                                    |
  '------------------------------------'
  |
  v
SIGNED_OFF
  |
  +---> REFERRED
  |
  `---> CLOSED
```

### Case statuses

| Status | Meaning |
| --- | --- |
| `DRAFT` | A case has been created but not submitted |
| `SUBMITTED` | The case is ready for automated intake checks |
| `AI_REVIEW` | The AI is validating and analysing the case |
| `NEEDS_MORE_INFO` | Better images, documents, or clinical details are required |
| `AWAITING_MEDICAL_REVIEW` | An AI draft is ready for a doctor |
| `UNDER_MEDICAL_REVIEW` | A doctor is actively reviewing the case |
| `AI_REVISION_REQUESTED` | A reviewer has requested a revised AI draft |
| `ESCALATED` | The case has been sent to a more senior reviewer |
| `SIGNED_OFF` | An authorised doctor has approved the final report |
| `REFERRED` | The signed-off outcome recommends specialist referral |
| `CLOSED` | The case workflow is complete |

The backend must enforce valid transitions and rank-based permissions. A case cannot be referred or closed before the required medical sign-off.

---

## Report Contents

Each AI draft should contain:

| Field | Example |
| --- | --- |
| Submission completeness | `Complete` |
| Image quality | `Good`, `Acceptable`, `Poor`, or `Ungradable` |
| Left eye cup-to-disc ratio | `0.42` |
| Right eye cup-to-disc ratio | `0.71` |
| Observed features | `Possible enlarged cup in right eye` |
| Preliminary suspicion | `Low`, `Moderate`, `High`, or `Ungradable` |
| Confidence | `91%` |
| Uncertainties | `Disc boundary partially obscured` |
| Suggested urgency | `Routine`, `Semi-urgent`, `Urgent`, or `Repeat imaging` |
| Recommended reviewer rank | `Consultant` |

The final report should additionally preserve:

- the original AI draft
- all AI revisions
- reviewer amendments and comments
- escalation reasons and reviewer history
- the final clinical assessment
- the signing doctor's identity, rank, and timestamp

---

## Human Oversight and Safety

- The AI cannot sign off, refer, or close a case.
- A doctor must be able to reject or amend every AI-generated field.
- Low-confidence or conflicting findings should be surfaced, not hidden.
- Ungradable images should trigger a request for repeat imaging.
- High-risk or ambiguous cases should be eligible for escalation.
- Earlier report versions must remain available after revision.
- Clinical actions must be attributable to a specific authenticated user.
- Simplified demo rules must not be presented as clinical guidelines.

---

## User Roles

| Role | Description |
| --- | --- |
| Admin | Manages users, role policies, dashboards, queues, and audit visibility |
| Clinic Staff | Creates cases, uploads images and documents, and submits them |
| Medical Officer | Reviews AI reports, adds notes, and escalates for required sign-off |
| Associate Consultant | Reviews and escalates cases according to configured policy |
| Consultant | Reviews cases and can provide the minimum sign-off required for MO-led cases |
| Senior Consultant | Reviews, signs off, and handles escalated complex cases |
| Head of Department | Handles the highest escalation level and has full review authority |

---

## Planned Features

### Core platform

- authentication and role-based access control
- synthetic patient and screening case management
- retinal image and supporting-document upload
- reviewer queues organised by status and rank
- versioned reports and reviewer comments
- configurable escalation and sign-off rules
- dashboard analytics
- complete audit logging

### AI service

- submission completeness checks
- image-quality assessment
- glaucoma-related risk and feature analysis
- explainable structured draft reports
- confidence and uncertainty reporting
- suggested referral urgency
- reviewer-rank and escalation recommendations
- human-feedback-driven report revision

### Reporting

- traceable final screening report
- sign-off identity and timestamp
- escalation history
- PDF export

---

## Planned Architecture

```text
[React Frontend]
       |
       v
[Spring Boot Backend API]
       |
       +--> [PostgreSQL]
       |       - users and roles
       |       - patients and cases
       |       - uploaded assets
       |       - AI review runs
       |       - versioned reports
       |       - medical reviews
       |       - escalations and sign-offs
       |       - audit events
       |
       +--> [MinIO Object Storage]
       |       - retinal images
       |       - supporting documents
       |       - generated reports
       |
       `--> [FastAPI AI Orchestrator]
               - intake validation
               - image-quality checks
               - model inference
               - report drafting
               - confidence and uncertainty
               - routing recommendations
```

### Planned technology

```text
Frontend: React + TypeScript
Backend: Spring Boot
Database: PostgreSQL
Object Storage: MinIO
AI Orchestration and Inference: FastAPI
Deployment: Docker Compose
CI/CD: GitHub Actions
```

---

## Design Specifications

Phase 1 translates the product vision into implementation contracts:

- [Domain model](docs/domain-model.md) — entities, relationships, enumerations, persistence constraints, and audit events
- [Workflow and permissions](docs/workflow-and-permissions.md) — case transitions, medical-rank authority, escalation, and sign-off validation
- [Initial API contract](docs/api-contract.md) — REST endpoints, structured AI report schema, errors, and the first vertical-slice acceptance test

These specifications are the source of truth for the initial Spring Boot backend and should evolve alongside database migrations and API tests.

---

## Example Report Lifecycle

```text
Case ID: C-00042
Patient Code: P-00042

AI Preliminary Assessment — Version 1
Image Quality: Acceptable
Left Eye CDR: 0.42
Right Eye CDR: 0.71
Preliminary Suspicion: High
Confidence: 91%
Uncertainty: Right disc boundary is partially obscured
Suggested Urgency: Urgent
Recommended Reviewer Rank: Consultant

MO Review
Reviewer: doctor_01
Decision: Escalate
Comment: Findings reviewed. Consultant confirmation requested.

Consultant Review
Reviewer: doctor_02
Decision: Amend and sign off
Final Assessment: Suspicious right-eye optic disc asymmetry.
Recommendation: Refer for further ophthalmology assessment.
```

---

## MVP Definition

The first complete demonstration should allow a user to:

1. Sign in with a role and medical rank.
2. Create a synthetic patient and case.
3. Upload left-eye and right-eye images plus a supporting document.
4. Run an AI review and receive a versioned structured report.
5. Review the AI evidence, confidence, and uncertainties.
6. Amend, reject, approve, or escalate the report.
7. Enforce the rule that an MO-led case requires at least Consultant sign-off.
8. Complete the case only after valid sign-off.
9. View the complete audit and escalation history.

---

## Current Repository Status

The repository currently contains:

```text
OpticFlow/
|-- backend/              # Spring Boot API and PostgreSQL migrations
|-- docs/                 # Domain, workflow, and API specifications
|-- frontend/             # React and TypeScript UI mock-up
|-- docker-compose.yml    # Local frontend, backend, and database stack
|-- LICENSE
`-- README.md
```

The backend foundation includes JWT authentication, seeded role/rank users, PostgreSQL migrations, audit records, and initial patient/case APIs. The frontend is connected to authentication, patient creation, draft-case creation, and live case listing. Uploads, AI orchestration, medical review, escalation, and sign-off enforcement remain to be implemented.

### Run the full local stack

```bash
docker compose up --build
```

Then open `http://localhost:5173`. The backend health endpoint is available at `http://localhost:8080/actuator/health`.

See [backend/README.md](backend/README.md) for demo accounts, configuration, and implemented endpoints.

### Run only the frontend

```bash
cd frontend
npm ci
npm run dev
```

Then open the local URL printed by Vite, normally `http://localhost:5173`.

---

## Dataset Policy

This repository must not be used to publish real patient data.

- use synthetic patient records for the demonstration
- keep external medical datasets out of public commits unless redistribution is allowed
- separate local research datasets from deployable application data
- never describe demo AI output as medical advice

The PAPILA dataset may be used locally for development and experimentation with glaucoma-related retinal fundus images, subject to its licence and redistribution terms.

---

## Planned Next Steps

- add object storage and case asset uploads
- add case submission and AI-run progress
- implement versioned AI and medical review records
- add the FastAPI AI orchestration service
- align the remaining prototype screens with the AI review and escalation workflow
- add escalation queues and sign-off enforcement
- add unit, integration, and end-to-end tests
- add CI workflows

---

## Disclaimer

OpticFlow is an educational project.

It is not a medical device, not a diagnostic tool, and not a replacement for professional clinical judgement. AI-generated assessments are demonstrations only and must not be treated as medical advice.

---

## License

This project is licensed under the MIT License. See [LICENSE](LICENSE) for details.
