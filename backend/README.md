# OUT OF ORDER — Backend

Django REST API for the incident archive and investigation workspace.

## Local setup

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
python manage.py migrate
python manage.py seed_demo
python manage.py runserver
```

On Windows PowerShell, activate the environment with:

```powershell
.venv\Scripts\Activate.ps1
```

The default development API is available at `http://127.0.0.1:8000/api/`.

## Read endpoints

- `GET /api/health/` — service health
- `GET /api/cases/` — paginated incident archive; optional `status`, `severity`, and `search` query parameters
- `GET /api/cases/{uuid}/` — case details, evidence, timeline events, and hypotheses
- `GET /api/cases/{uuid}/analysis/` — deterministic evidence graph, reconstructed timeline, relationship reasons, and hypothesis assessment

## Authentication

Write operations use Django REST Framework Token Authentication.

- `POST /api/auth/token/` — exchange Django username/password for an API token
- `GET /api/auth/me/` — return the authenticated analyst identity

Create an analyst account locally with:

```bash
python manage.py createsuperuser
```

Send the token in the request header:

```http
Authorization: Token <your-token>
```

## Write endpoints

All endpoints below require authentication.

- `POST /api/cases/manage/` — create an incident case
- `PATCH /api/cases/{uuid}/manage/` — update case details or status
- `POST /api/evidence/ingest/` — ingest an evidence record
- `GET|POST /api/cases/{uuid}/notes/` — list or create analyst notes
- `GET|POST /api/cases/{uuid}/hypotheses/` — list or create hypotheses
- `POST /api/hypothesis-evidence/` — link evidence to a hypothesis with a supporting/contradicting stance
- `GET /api/cases/{uuid}/audit/` — retrieve the case audit trail

Private analyst notes are visible only to their author. Team notes are visible to authenticated analysts. Evidence-to-hypothesis links are restricted to records belonging to the same case.

## Data model

`IncidentCase`, `Evidence`, `IncidentEvent`, `Hypothesis`, `HypothesisEvidence`, `AnalystNote`, and `AuditEntry` form the current domain model.

## Tests

```bash
python manage.py test
```

Demo records must be marked with `is_demo=True`. Never insert real customer data into the public demonstration dataset.

## Security scope

Token authentication and protected write routes are an MVP foundation, not a complete production security model. Role-based permissions, account provisioning, token lifecycle controls, rate limiting, deployment secrets, HTTPS configuration, and operational security review remain required before production use.

### Update operations

- `PATCH /api/evidence/{uuid}/` � update an existing evidence record without allowing it to be moved to another case.
- `PATCH /api/cases/{case_uuid}/hypotheses/{hypothesis_uuid}/` � update a hypothesis within its owning case.
- Setting a hypothesis as primary clears the previous primary candidate in that case.

- `POST /api/auth/logout/` � revoke the current analyst token.

## Roles and write permissions

- Django staff/superusers have administrator write access.
- Authenticated users in the `Analysts` or `Administrators` group can create and update investigation records.
- Other authenticated users are viewers and cannot change records or read the audit trail.
- Assign group membership through Django Admin. The groups are created by an administrator when needed.

When `DJANGO_DEBUG=false`, `DJANGO_SECRET_KEY` is mandatory. Production settings enable HTTPS redirect, HSTS, secure/HTTP-only cookies, and a strict referrer policy. Do not reuse the development fallback secret in deployment.

The token endpoint is scoped-throttled to 50 requests per hour per client identity in the current MVP configuration. Review the rate and proxy/IP configuration before deployment.
