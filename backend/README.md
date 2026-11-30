# OUT OF ORDER — Backend

Django REST API for the incident archive and investigation workspace.

## Local setup

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
python manage.py makemigrations
python manage.py migrate
python manage.py runserver
```

On Windows PowerShell, activate the environment with:

```powershell
.venv\Scripts\Activate.ps1
```

The API is available at `http://127.0.0.1:8000/api/`.

## Initial endpoints

- `GET /api/health/` — service health
- `GET /api/cases/` — paginated incident archive; optional `status`, `severity`, and `search` query parameters
- `GET /api/cases/{uuid}/` — case details, evidence, timeline events, and hypotheses
- `GET /api/cases/{uuid}/analysis/` — deterministic evidence graph, reconstructed timeline, relationship reasons, and hypothesis assessment

## Data model

`IncidentCase`, `Evidence`, `IncidentEvent`, `Hypothesis`, and `HypothesisEvidence` form the initial domain model.

## Tests

```bash
python manage.py test
```

Demo records must be marked with `is_demo=True`. Never insert real customer data into the public demonstration dataset.