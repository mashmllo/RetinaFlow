# OpticFlow

**OpticFlow** is a full-stack glaucoma screening workflow platform for retinal fundus image review, cup-to-disc ratio tracking, referral triage, audit logging, dashboard analytics, and optional AI-assisted glaucoma risk scoring.

The project is designed as a software engineering portfolio project that demonstrates healthcare workflow modelling, medical image handling, role-based access control, controlled case state transitions, reviewer decision workflows, and optional AI microservice integration.

> OpticFlow is an educational software engineering project. It is not intended for clinical diagnosis, treatment decisions, or real-world medical use.

---

## Table of Contents

- [Overview](#overview)
- [Why OpticFlow](#why-opticflow)
- [Features](#features)
- [User Roles](#user-roles)
- [Screening Workflow](#screening-workflow)
- [Glaucoma Review Fields](#glaucoma-review-fields)
- [Referral Logic](#referral-logic)
- [Tech Stack](#tech-stack)
- [System Architecture](#system-architecture)
- [Project Structure](#project-structure)
- [Dataset Policy](#dataset-policy)
- [Sample Data](#sample-data)
- [Using PAPILA Locally](#using-papila-locally)
- [API Overview](#api-overview)
- [Database Design](#database-design)
- [Getting Started](#getting-started)
- [Demo Workflow](#demo-workflow)
- [Future Improvements](#future-improvements)
- [Disclaimer](#disclaimer)
- [License](#license)

---

## Overview

Glaucoma is an eye disease that can damage the optic nerve and may lead to irreversible vision loss if not detected and managed early.

OpticFlow simulates a glaucoma screening workflow where clinic staff create screening cases, upload fundus images, and submit them for reviewer assessment. Reviewers can inspect the uploaded images, record cup-to-disc ratio findings, classify glaucoma suspicion level, assign referral urgency, and generate reports.

The platform focuses on building a realistic workflow system rather than only a simple image classifier.

A supported external dataset for local development is **PAPILA**, a public dataset containing fundus images and clinical data from both eyes of the same patient for glaucoma assessment. The Figshare dataset page describes PAPILA as providing medical data, fundus images, and cup/optic-disc segmentations. The associated Scientific Data article is published under a Creative Commons Attribution 4.0 International licence. :contentReference[oaicite:0]{index=0}

---

## Why OpticFlow

Many portfolio projects are simple CRUD applications. OpticFlow is designed to stand out by combining:

- Healthcare workflow modelling
- Retinal fundus image upload and storage
- Cup-to-disc ratio review
- Glaucoma suspicion grading
- Role-based access control
- Controlled case state transitions
- Audit logging for traceability
- Referral triage logic
- Dashboard analytics
- Optional AI microservice integration

This makes the project suitable for demonstrating full-stack engineering, backend system design, healthtech awareness, and AI-assisted workflow design.

---

## Features

### Core Features

- User authentication
- Role-based access control
- Synthetic patient creation
- Glaucoma screening case creation
- Retinal fundus image upload
- Left-eye and right-eye image support
- Case submission workflow
- Reviewer grading workflow
- Cup-to-disc ratio recording
- Glaucoma suspicion classification
- Referral urgency assignment
- Screening report generation
- Audit log tracking
- Dashboard analytics

### Optional AI Features

- AI-assisted glaucoma risk scoring
- Confidence score display
- Suggested referral urgency
- Human-in-the-loop reviewer confirmation
- Separate FastAPI inference service

The AI prediction is treated as a suggestion only. The final decision must be made by the reviewer.

---

## User Roles

OpticFlow supports three main user roles.

| Role | Description |
|---|---|
| Admin | Manages users, views dashboards, and monitors audit logs |
| Clinic Staff | Creates patient cases, uploads fundus images, and submits cases |
| Ophthalmology Reviewer | Reviews cases, records findings, and generates recommendations |

---

## Screening Workflow

Each screening case follows a controlled workflow.

```text
DRAFT
  ↓
SUBMITTED
  ↓
UNDER_REVIEW
  ├── NEEDS_MORE_INFO
  │       ↓
  │   SUBMITTED
  │
  └── GRADED
          ↓
      REFERRED / CLOSED