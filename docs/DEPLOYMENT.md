# OUT OF ORDER - Free-tier deployment

## Architecture
- Django API: EthioDeploy Free. Sleeps after 30 minutes idle.
- React/Vite frontend: Cloudflare Pages, free *.pages.dev hostname.
- PostgreSQL: Neon Free, pooled connection string with SSL.
- No paid custom domain is assumed. A real domain registration is not free.

## EthioDeploy
1. Connect GitHub repository VORNEX-01/out-of-order.
2. Free tier allows one project per account. Do not delete or overwrite another project without explicit approval.
3. Build: pip install -r requirements.txt && python manage.py collectstatic --noinput
4. Start: python manage.py migrate && gunicorn config.wsgi:application --bind 0.0.0.0:$PORT --workers 1
5. Environment:
   - DJANGO_DEBUG=false
   - DJANGO_SECRET_KEY=<random secret>
   - DJANGO_ALLOWED_HOSTS=<slug>.ethiodeploy.app
   - DATABASE_URL=<Neon pooled URL>
   - CORS_ALLOWED_ORIGINS=https://<pages-project>.pages.dev
   - CSRF_TRUSTED_ORIGINS=https://<slug>.ethiodeploy.app
6. Keep the EthioDeploy hostname in allowed hosts even if a custom domain is added later.

## Neon
1. Create a Free project in Neon, preferably near the backend region.
2. Copy the pooled connection string (hostname includes -pooler) into EthioDeploy as DATABASE_URL.
3. Never commit database credentials. Django enforces SSL for PostgreSQL.
4. Run migrations on first deploy and verify the database connection in logs.

## Cloudflare Pages
1. Workers & Pages -> Create -> Pages -> Connect to Git.
2. Select VORNEX-01/out-of-order, branch main.
3. Root directory: frontend. Build: npm ci && npm run build. Output: dist.
4. Build variable: VITE_API_BASE_URL=https://<slug>.ethiodeploy.app/api
5. Copy the exact pages.dev URL into EthioDeploy CORS_ALLOWED_ORIGINS and redeploy backend.
6. _redirects and _headers are included for SPA fallback and basic security headers.

## Acceptance checks
- Frontend pages.dev loads via HTTPS.
- API /api/health/ returns 200.
- Public archive loads without CORS errors.
- Test login, role permissions, token expiry and logout.
- Create a case, evidence, event, note and hypothesis; verify persistence after backend restart.
- Verify Neon data persists across deployments.

## Free-tier limitations
EthioDeploy Free sleeps after 30 minutes idle; first request may take up to 30 seconds to wake. It supports one project per account. Neon Free has usage and compute limits. pages.dev is a provider subdomain, not a purchased custom domain. No uptime SLA is implied.
