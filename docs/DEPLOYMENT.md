# OUT OF ORDER — Production Deployment Guide

This guide describes the deployment shape expected by the current MVP. It is not a claim that a production environment has already been provisioned.

## Architecture

- React/Vite frontend: build with `npm ci && npm run build`; publish `frontend/dist` through a static host or reverse proxy.
- Django API: run `gunicorn config.wsgi:application` behind an HTTPS reverse proxy.
- Database: managed PostgreSQL with TLS and automated backups.
- Routing: the frontend defaults to the same-origin `/api` path. Configure the reverse proxy to forward `/api/` to Django and serve other paths from the React static build.

## Required environment

Set these values in the hosting provider's secret manager, not in Git:

- `DJANGO_DEBUG=false`
- `DJANGO_SECRET_KEY`: unique, high-entropy secret.
- `DJANGO_ALLOWED_HOSTS`: exact API hostnames, comma-separated.
- `DATABASE_URL`: `postgresql://USER:PASSWORD@HOST:5432/DBNAME`; the application enforces TLS.
- `CORS_ALLOWED_ORIGINS`: exact frontend origins, including scheme.

Production startup intentionally fails if PostgreSQL `DATABASE_URL` is missing, malformed, or uses a non-PostgreSQL scheme. SQLite is for local development and tests only.

## Release steps

From the backend directory:

```bash
python manage.py check --deploy
python manage.py migrate
python manage.py collectstatic --noinput
gunicorn config.wsgi:application --bind 0.0.0.0:8000 --workers 3 --access-logfile -
```

Build the frontend:

```bash
cd frontend
npm ci
npm run build
```

Set `VITE_API_BASE_URL` only when the API is hosted on a different origin, for example `https://api.example.com/api`. If omitted, the app calls same-origin `/api`.

## Access provisioning

Create named analyst/admin accounts through a secure one-time administrative process. Assign the appropriate Django groups in Django Admin. Do not commit credentials, seed shared accounts, or put passwords in frontend environment variables.

Analyst API tokens expire after 12 hours and are revoked when an expired token is presented. The login endpoint is throttled at 30 requests per hour per client identity.

## Operational acceptance checklist

- [ ] HTTPS and reverse-proxy forwarding verified.
- [ ] PostgreSQL connectivity, migrations, backup schedule and restore drill verified.
- [ ] Public archive exposes demo records only; private case access requires authentication.
- [ ] Analyst, viewer and administrator permissions tested using separate accounts.
- [ ] Token expiry and logout verified.
- [ ] Audit events, application logs, uptime monitoring and alerting configured.
- [ ] Edge rate limits and request-size limits configured.
- [ ] Organization/tenant-level isolation implemented and independently reviewed before multiple customers share the same deployment.
- [ ] Privacy, retention, deletion and incident-response policies agreed before ingesting real customer evidence.

The CI `check --deploy` step validates Django's deployment configuration using CI-only values. It does not connect to a real PostgreSQL server, configure a host, or replace a deployment-specific security review. This repository remains an MVP until the operational checklist is completed.
