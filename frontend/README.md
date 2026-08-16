# OpticFlow Frontend

React and TypeScript frontend for the OpticFlow AI-assisted glaucoma review workflow.

## Current integration

The frontend is connected to the implemented Spring Boot endpoints for:

- JWT login and session restoration
- current-user role and medical-rank display
- protected application routes
- Clinic Staff/Admin route restrictions
- patient creation and patient selection
- draft screening-case creation
- live case dashboard and status metrics
- automatic bearer-token attachment
- expired or rejected session handling
- structured backend validation and connection errors

Image uploads, AI review, medical review, escalation, reports, and audit APIs are not implemented yet. Their existing screens remain prototypes and are not linked from the primary navigation.

## Run locally

Start the backend and PostgreSQL first from the repository root:

```bash
docker compose up --build
```

Alternatively, run only the frontend development server:

```bash
cd frontend
npm ci
npm run dev
```

By default the frontend calls `http://localhost:8080/api/v1`. Override the backend origin when necessary:

```bash
VITE_API_URL=http://localhost:8080 npm run dev
```

## Demo login

The default Clinic Staff account is:

```text
Email: staff@opticflow.local
Password: demo-password
```

The login screen also provides shortcuts for Medical Officer and Consultant demo accounts. Full demo account details are in [the backend README](../backend/README.md).

## Commands

```bash
npm run dev
npm run lint
npm run build
npm run preview
```

## Authentication behavior

The MVP stores the short-lived access token, expiry, and current user in browser local storage. On application startup, `/auth/me` validates a stored session before protected content is shown. Any `401` response clears the local session and returns the user to login.

For a production medical system, authentication would require a stronger institutional identity solution and a safer refresh-token design. The current implementation is for an educational local demonstration only.
