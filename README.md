# OpticFlow

**OpticFlow** is a portfolio healthtech project for modelling a glaucoma screening workflow around retinal fundus image review, referral triage, audit logging, and optional AI-assisted risk scoring.

The goal is to demonstrate full-stack system design for a realistic clinical-style review process, not to ship a medical product.

> OpticFlow is an educational software engineering project. It is not intended for diagnosis, treatment, or real-world clinical use.

---

## Overview

OpticFlow simulates a workflow where clinic staff create screening cases, attach retinal fundus images, and submit them for ophthalmology review. Reviewers can then inspect the images, record cup-to-disc ratio findings, classify glaucoma suspicion, assign referral urgency, and generate traceable case outcomes.

This repository currently contains:

- the project README
- a local `dataset/papila/` folder for development data
- the original `PAPILA.zip` archive

The application code described below is the intended product structure for the wider project.

---

## Why This Project

Many portfolio apps stop at CRUD. OpticFlow is designed to show broader engineering concerns:

- role-based workflows
- medically themed data handling
- controlled case state transitions
- reviewer decision support
- audit logging and traceability
- future AI service integration

---

## Planned Features

### Core workflow

- user authentication
- role-based access control
- synthetic patient creation
- screening case creation
- left-eye and right-eye fundus image support
- reviewer grading workflow
- cup-to-disc ratio recording
- glaucoma suspicion classification
- referral urgency assignment
- audit logging
- dashboard analytics

### Optional AI support

- AI-assisted glaucoma risk scoring
- confidence score display
- suggested referral urgency
- human-in-the-loop reviewer confirmation
- separate inference service

Any AI output in this project should be treated as a suggestion only.

---

## User Roles

| Role | Description |
| --- | --- |
| Admin | Manages users, dashboards, and audit visibility |
| Clinic Staff | Creates screening cases, uploads images, and submits cases |
| Reviewer | Reviews cases, records findings, and generates recommendations |

---

## Screening Workflow

```text
DRAFT
  |
  v
SUBMITTED
  |
  v
UNDER_REVIEW
  |---> NEEDS_MORE_INFO
  |        |
  |        v
  |     SUBMITTED
  |
  `---> GRADED
           |
           v
     REFERRED / CLOSED
```

### Case Statuses

| Status | Meaning |
| --- | --- |
| `DRAFT` | Case has been created but not submitted |
| `SUBMITTED` | Case is waiting for reviewer assessment |
| `UNDER_REVIEW` | Reviewer is actively assessing the case |
| `NEEDS_MORE_INFO` | Case requires better images or more details |
| `GRADED` | Reviewer has completed the assessment |
| `REFERRED` | Patient requires referral |
| `CLOSED` | Case has been completed |

The backend should prevent invalid transitions, such as closing a case before review is complete.

---

## Review Fields

Reviewers can record the following glaucoma-focused fields:

| Field | Example |
| --- | --- |
| Left eye cup-to-disc ratio | `0.42` |
| Right eye cup-to-disc ratio | `0.71` |
| Optic disc notes | `Possible enlarged cup in right eye` |
| Glaucoma suspicion | `Low`, `Moderate`, `High`, `Ungradable` |
| Image quality | `Good`, `Acceptable`, `Poor`, `Ungradable` |
| Referral urgency | `Routine`, `Semi-urgent`, `Urgent`, `Repeat imaging` |
| Reviewer notes | Free-text assessment |

Example assessment:

```text
Left Eye CDR: 0.42
Right Eye CDR: 0.71
Glaucoma Suspicion: High
Referral Urgency: Urgent
Reviewer Notes: Enlarged optic cup in right eye. Specialist review recommended.
```

---

## Referral Logic

OpticFlow uses simple, transparent demo rules:

| Finding | Referral Urgency |
| --- | --- |
| CDR < 0.5 and no suspicious findings | Routine |
| CDR 0.5-0.6 or mild asymmetry | Semi-urgent |
| CDR > 0.6 or strong asymmetry between eyes | Urgent |
| Ungradable image | Repeat imaging |

These rules are intentionally simplified and are not clinical guidelines.

---

## Planned Tech Stack

```text
Frontend: React + TypeScript
Backend: Spring Boot
Database: PostgreSQL
Object Storage: MinIO
AI Service: FastAPI
Deployment: Docker Compose
CI/CD: GitHub Actions
```

---

## Planned Architecture

```text
[React Frontend]
       |
       v
[Spring Boot Backend API]
       |
       +--> [PostgreSQL Database]
       |       - users
       |       - patients
       |       - screening_cases
       |       - eye_images
       |       - glaucoma_reviews
       |       - audit_logs
       |
       +--> [Object Storage]
       |       - retinal image files
       |
       `--> [FastAPI AI Service]
               - glaucoma risk scoring
               - confidence score
               - suggested urgency
```

---

## Repository Contents

Current top-level contents:

```text
OpticFlow/
|-- dataset/
|   `-- papila/
|-- PAPILA.zip
|-- LICENSE
`-- README.md
```

The repository does not yet contain the planned application folders such as `frontend/`, `backend/`, or `ai-service/`.

---

## Dataset Policy

This repository should not be used to publish real patient data.

The included local dataset folder is intended for development and experimentation. If you share this repository publicly, make sure you have the right to distribute every dataset artifact you keep in it.

Recommended practice:

- keep external medical datasets out of public commits unless redistribution is explicitly allowed
- use synthetic sample metadata for demos
- document local-only dataset setup separately from deployable application code

---

## PAPILA Dataset

`PAPILA` is a public glaucoma-related retinal fundus dataset commonly used for optic disc and cup analysis workflows.

In this repository, the dataset is currently stored under:

```text
dataset/papila/
```

There is also a local archive at:

```text
PAPILA.zip
```

If you later split application code from local data, a cleaner structure would be:

```text
project-root/
|-- app/
|-- scripts/
`-- dataset/
    `-- papila/
```

---

## Local Usage

If you want to use this repository as the starting point for the full OpticFlow app, a practical next step is:

1. Keep `dataset/papila/` as the local data source.
2. Add separate `frontend/`, `backend/`, and optional `ai-service/` directories.
3. Add scripts for importing PAPILA metadata into your application database.
4. Keep synthetic demo records separate from real or public-source dataset files.

---

## Example Case Output

```text
OpticFlow Glaucoma Screening Report

Patient Code: P-00042
Case ID: C-00042
Screening Date: 2026-05-11

Left Eye CDR: 0.42
Right Eye CDR: 0.71
Asymmetry Flag: Yes

Glaucoma Suspicion: High
Referral Urgency: Urgent

AI Suggestion:
High Risk
Confidence: 91%

Reviewer Assessment:
Right eye shows enlarged optic cup and asymmetry compared with the left eye. Specialist review recommended.

Recommendation:
Refer to ophthalmology clinic for further glaucoma assessment.
```

---

## Future Improvements

- add the frontend, backend, and AI service codebases
- build a proper case review UI
- add optic disc and cup visualisation tools
- support PDF report export
- add unit and integration tests
- add Docker-based local development
- add CI workflows

---

## Disclaimer

OpticFlow is an educational project.

It is not a medical device, not a diagnostic tool, and not a replacement for professional clinical judgement.

Any AI-generated prediction in this project is for demonstration only and must not be treated as medical advice.

---

## License

This project is licensed under the MIT License.

See [LICENSE](LICENSE) for details.
