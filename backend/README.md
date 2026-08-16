# OpticFlow Backend

Spring Boot backend for OpticFlow's authenticated patient, case, medical-review, and AI-orchestration workflow.

## Current implementation

- Spring Boot 4.1.0 targeting Java 21
- PostgreSQL persistence with Flyway migrations
- stateless JWT authentication using HS256
- role and medical-rank model
- seeded demonstration users
- synthetic patient creation and retrieval
- draft screening-case creation and retrieval
- optimistic case versioning
- automatic patient and case audit events
- health endpoint

The upload, AI review, escalation, report-version, and sign-off APIs remain planned.

## Run with Docker Compose

From the repository root:

```bash
docker compose up --build
```

Services:

| Service | URL |
| --- | --- |
| Frontend | `http://localhost:5173` |
| Backend API | `http://localhost:8080/api/v1` |
| Backend health | `http://localhost:8080/actuator/health` |
| PostgreSQL | `localhost:5432` |

## Demo users

All local demo users use `demo-password` unless `DEMO_USER_PASSWORD` is set.

| Email | Role | Medical rank |
| --- | --- | --- |
| `admin@opticflow.local` | Admin | — |
| `staff@opticflow.local` | Clinic Staff | — |
| `mo@opticflow.local` | Clinician | Medical Officer |
| `associate@opticflow.local` | Clinician | Associate Consultant |
| `consultant@opticflow.local` | Clinician | Consultant |
| `senior@opticflow.local` | Clinician | Senior Consultant |
| `hod@opticflow.local` | Clinician | Head of Department |

These credentials are for local demonstration only. Disable user seeding and replace the JWT secret outside local development.

## Authenticate

```bash
curl --request POST http://localhost:8080/api/v1/auth/login \
  --header 'Content-Type: application/json' \
  --data '{"email":"staff@opticflow.local","password":"demo-password"}'
```

Use the returned access token:

```bash
curl http://localhost:8080/api/v1/auth/me \
  --header 'Authorization: Bearer YOUR_ACCESS_TOKEN'
```

## Implemented endpoints

| Method | Path | Access |
| --- | --- | --- |
| `POST` | `/api/v1/auth/login` | Public |
| `GET` | `/api/v1/auth/me` | Authenticated |
| `POST` | `/api/v1/patients` | Admin or Clinic Staff |
| `GET` | `/api/v1/patients` | Authenticated project users |
| `GET` | `/api/v1/patients/{patientId}` | Authenticated project users |
| `POST` | `/api/v1/cases` | Admin or Clinic Staff |
| `GET` | `/api/v1/cases` | Authenticated project users |
| `GET` | `/api/v1/cases/{caseId}` | Authenticated project users |

## Configuration

| Variable | Default |
| --- | --- |
| `SPRING_DATASOURCE_URL` | `jdbc:postgresql://localhost:5432/opticflow` |
| `SPRING_DATASOURCE_USERNAME` | `opticflow` |
| `SPRING_DATASOURCE_PASSWORD` | `opticflow` |
| `JWT_ISSUER` | `opticflow-local` |
| `JWT_SECRET` | Local-only development secret |
| `JWT_ACCESS_TOKEN_MINUTES` | `30` |
| `SEED_DEMO_USERS` | `true` |
| `DEMO_USER_PASSWORD` | `demo-password` |
| `APP_CORS_ALLOWED_ORIGINS` | `http://localhost:5173` |

`JWT_SECRET` must contain at least 32 bytes.

## Tests

The backend Docker build runs:

```bash
mvn -B -ntp verify
```

Tests use an in-memory H2 database in PostgreSQL compatibility mode and cover:

- seeded roles and medical ranks
- demo authentication and JWT issuance
- patient and draft-case creation
- patient and case audit records
- Consultant minimum-rank comparisons
