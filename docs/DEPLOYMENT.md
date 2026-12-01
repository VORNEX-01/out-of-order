# OUT OF ORDER — Production Deployment

This repository includes a Render Blueprint at the repository root. It defines a React static site, a Django API, and a managed PostgreSQL database in Frankfurt.

## Deployment architecture

- Frontend: Render Static Site, built from `frontend/`, served globally over HTTPS.
- API: Render Python Web Service, built from `backend/`, served by Gunicorn.
- Database: Render managed PostgreSQL, private connection string injected as `DATABASE_URL`.
- Domain and DNS: Cloudflare Registrar + Cloudflare DNS. The intended layout is the root domain and `www` for the frontend, and `api.<domain>` for Django.

## Baseline hosting cost

The checked Render pricing currently lists:
- API web service, `0.5c-512mb`: USD 7/month.
- PostgreSQL, `0.1c-256mb`: USD 6/month.
- Static frontend: no compute charge.
- Estimated baseline: USD 13/month, excluding domain registration, taxes, bandwidth/build overages, and future scaling.

The Cloudflare Registrar price list currently lists `.com` at USD 11.17/year and `.dev` at USD 12.20/year. These are extension prices only; availability of a specific name must be checked before purchase. Review live checkout totals before confirming.

Free Render services are not selected in this Blueprint: free web services can spin down, and free PostgreSQL databases expire after 30 days. This project needs persistent storage for a real deployment.

## Create the Render resources

1. Sign in to Render with the GitHub account that has access to `VORNEX-01/out-of-order`.
2. Choose **New → Blueprint** and select this repository and the `main` branch.
3. Review the three resources and their plans before applying:
   - `out-of-order-api`: USD 7/month
   - `out-of-order-db`: USD 6/month
   - `out-of-order-web`: static hosting, no compute charge
4. Apply the Blueprint. Render generates `DJANGO_SECRET_KEY`, injects the PostgreSQL connection string, installs dependencies, collects static files, runs migrations, and starts Gunicorn.
5. Confirm the API health check at `/api/health/` and inspect the first deploy logs.
6. Confirm the static frontend loads and can fetch the public demo archive from the API.

Do not add real customer evidence until access isolation, retention/deletion, backup/restore, and incident-response procedures have been reviewed.

## Custom domain on Cloudflare

Recommended public naming:
- `<domain>` and `www.<domain>` → frontend static site
- `api.<domain>` → Django API service

1. Register the selected domain through Cloudflare Registrar only after confirming the exact name and checkout total. Cloudflare Registrar uses Cloudflare nameservers.
2. In Render, add the root domain and `www` to the static frontend service. Add `api.<domain>` to the API service.
3. In Cloudflare DNS, add CNAME records to the exact `onrender.com` hostnames shown by Render:
   - `@` → frontend service hostname
   - `www` → frontend service hostname
   - `api` → API service hostname
4. Keep these records **DNS only** (gray cloud) while Render verifies the domain and issues TLS certificates. Remove conflicting `AAAA` records.
5. In Cloudflare SSL/TLS, use **Full**. After Render shows valid certificates, proxying can be enabled if desired.
6. Update the API's `CORS_ALLOWED_ORIGINS` to the final frontend origin(s), and `CSRF_TRUSTED_ORIGINS` to the API origin. Update the frontend `VITE_API_BASE_URL` to `https://api.<domain>/api`, then redeploy both services.

Render's Cloudflare-specific DNS instructions: https://render.com/docs/configure-cloudflare-dns

## Environment and security

The Blueprint sets:
- `DJANGO_DEBUG=false`
- a Render-generated `DJANGO_SECRET_KEY`
- `DATABASE_URL` from the managed PostgreSQL service
- explicit initial Render hostnames for `ALLOWED_HOSTS`, CORS and CSRF

Django also adds Render's `RENDER_EXTERNAL_HOSTNAME` to `ALLOWED_HOSTS`. Never commit production secrets or credentials.

## Release and acceptance checklist

- [ ] Render Blueprint reviewed and applied.
- [ ] PostgreSQL migrations completed successfully.
- [ ] API health check returns HTTP 200.
- [ ] Frontend loads over HTTPS and API requests succeed.
- [ ] Root, `www`, and `api` custom domains verified.
- [ ] Render TLS certificates valid; Cloudflare SSL mode set to Full.
- [ ] Analyst, viewer and administrator permissions tested using separate accounts.
- [ ] Token expiry and logout verified.
- [ ] Backup schedule and a restore drill verified.
- [ ] Logs, uptime monitoring, alerting, rate limits and request-size limits configured.
- [ ] Organization/tenant isolation independently reviewed before multiple customers share a deployment.
- [ ] Privacy, retention, deletion and incident-response policies agreed before ingesting real customer evidence.

This is an MVP deployment blueprint, not a production-readiness certification. Tenant isolation and operational controls remain release blockers for real customer data.
