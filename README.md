# OUT OF ORDER
### The Incident Gazette — a forensic journal of digital failure.

**OUT OF ORDER** is an interactive incident-investigation experience built around a simple idea: when systems fail, the truth is rarely in one place. It is scattered across timelines, logs, transactions, service relationships, and conflicting accounts.

The public experience is an editorial-style investigative landing page: a dark newsroom masthead, redacted-looking evidence sheets, case dispatches, a forensic method spread, and interactive case dossiers. The interface uses a black, signal-red, silver and archival-paper palette rather than a conventional SaaS dashboard.

> **Project status:** Early development. Case data is illustrative and does not represent real organizations or incidents.

---

## The experience

- **The Incident Gazette** — a long-form editorial landing page with animated signal graphics and motion-led storytelling.
- **Interactive Case Dossier** — open a case in a modal to inspect its event sequence, evidence records and preliminary finding.
- **Case Register** — search and select the available incident files in a focused archive modal.

- **Case Archive** — browse incidents and understand their operational context.
- **Event Timeline** — reconstruct what happened and when.
- **Evidence Desk** — inspect logs, requests, transactions, and incident notes.
- **Connection Map** — follow relationships between services, events, and entities.
- **Hypothesis Board** — compare explanations against supporting and contradicting evidence.
- **Final Findings** — present root cause, confidence, and estimated impact with traceable reasoning.

## Engineering direction

The product is designed as a real full-stack application, not a static concept page.

| Layer | Planned technology |
|---|---|
| Frontend | React, TypeScript |
| UI and interaction | Tailwind CSS, Framer Motion |
| Backend | Python, Django, Django REST Framework |
| Data | PostgreSQL |
| Core logic | Python-based evidence correlation and investigation rules |

The analysis engine is intended to use explicit, inspectable application logic. AI services are not a prerequisite for the core investigation workflow.

## Product principles

1. **Evidence before conclusions.** Every finding should be traceable to evidence.
2. **Readable complexity.** Dense technical information should remain navigable.
3. **Real interaction.** Filters, timelines, relationships, and investigation states should do meaningful work.
4. **Honest data.** Demonstration cases are clearly identified as illustrative.
5. **Explainable reasoning.** Confidence and conclusions should have understandable foundations.

## Documentation

The Persian project guide will explain the product, its modules, architecture, data flow, and key terminology in a study-friendly format.

## Development

The repository is being built incrementally. Features will be documented as they become implemented and tested; planned capabilities are not presented as completed functionality.

**Built with VORNEX** 

---

# نسخه فارسی

## OUT OF ORDER
### هر اختلالی داستانی دارد؛ کشف کن واقعاً چه اتفاقی افتاده است.

**OUT OF ORDER** یک تجربه تعاملی برای بررسی رخدادها و اختلالات پیچیده است. ایده اصلی ساده است: وقتی یک سیستم دچار مشکل می‌شود، معمولاً حقیقت در یک نقطه قرار ندارد؛ بلکه میان خطاها، لاگ‌ها، تراکنش‌ها، زمان‌بندی رویدادها و گزارش‌های متناقض پخش شده است.

در این پروژه، کاربر یک پرونده را بررسی می‌کند، شواهد خام را می‌خواند، ترتیب اتفاقات را بازسازی می‌کند، توضیح‌های احتمالی را با هم مقایسه می‌کند و در نهایت به یک نتیجه مستند می‌رسد.

> **وضعیت پروژه:** در مراحل ابتدایی توسعه. داده‌های پرونده‌ها صرفاً نمونه و نمایشی هستند و به سازمان یا رخداد واقعی اشاره ندارند.

## بخش‌های اصلی محصول

- **آرشیو پرونده‌ها (Case Archive):** مشاهده پرونده‌ها و شناخت زمینه هر رخداد.
- **خط زمانی رویدادها (Event Timeline):** بازسازی ترتیب اتفاقات و زمان وقوع آن‌ها.
- **میز شواهد (Evidence Desk):** بررسی لاگ‌ها، درخواست‌ها، تراکنش‌ها و یادداشت‌های رخداد.
- **نقشه ارتباطات (Connection Map):** مشاهده ارتباط میان سرویس‌ها، رویدادها و موجودیت‌ها.
- **تابلوی فرضیه‌ها (Hypothesis Board):** مقایسه توضیح‌های احتمالی با شواهد موافق و مخالف.
- **گزارش نهایی (Final Findings):** ارائه علت ریشه‌ای، میزان اطمینان و خسارت تخمینی همراه با مسیر استدلال.

## مسیر فنی پروژه

این محصول به‌عنوان یک برنامه Full-Stack واقعی ساخته می‌شود، نه یک صفحه نمایشی ثابت.

| لایه | فناوری موردنظر |
|---|---|
| فرانت‌اند | React و TypeScript |
| رابط کاربری و تعاملات | Tailwind CSS و Framer Motion |
| بک‌اند | Python، Django و Django REST Framework |
| پایگاه داده | PostgreSQL |
| منطق اصلی تحلیل | موتور اختصاصی ارتباط شواهد و قواعد بررسی رخداد با Python |

هدف این است که منطق تحلیل بر پایه قواعد مشخص و قابل‌بررسی برنامه‌نویسی شود. برای اجرای جریان اصلی بررسی پرونده، وابستگی به سرویس هوش مصنوعی ضروری نخواهد بود.

## اصول طراحی و توسعه

1. **اول شواهد، بعد نتیجه:** هر نتیجه باید به شواهد مشخص قابل‌ردیابی باشد.
2. **پیچیدگی قابل‌فهم:** اطلاعات فنی متراکم باید همچنان قابل پیمایش و فهم باشد.
3. **تعامل واقعی:** فیلترها، خط زمانی، ارتباطات و وضعیت تحقیقات باید عملکرد معنادار داشته باشند.
4. **صداقت در داده‌ها:** پرونده‌های نمایشی به‌روشنی نمونه و ساختگی معرفی می‌شوند.
5. **استدلال قابل توضیح:** مبنای نتیجه‌گیری و میزان اطمینان باید قابل فهم باشد.

## مستندات

راهنمای فارسی پروژه، محصول، ماژول‌ها، معماری، جریان داده و اصطلاحات مهم را به زبان ساده و مناسب مطالعه توضیح خواهد داد.

## وضعیت توسعه

پروژه مرحله‌به‌مرحله توسعه داده می‌شود. قابلیت‌ها پس از پیاده‌سازی و آزمایش مستند خواهند شد؛ قابلیت‌های برنامه‌ریزی‌شده به‌عنوان امکانات تکمیل‌شده معرفی نمی‌شوند.

---
 
**ساخته‌شده با VORNEX**


## Run locally

### 1. Start the API

```bash
cd backend
python -m venv .venv
# Activate the virtual environment, then:
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_demo
python manage.py runserver
```

The API health endpoint is available at `http://127.0.0.1:8000/api/health/`.

### 2. Start the web app

In a second terminal:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`). If the API is unavailable, the archive falls back to clearly illustrative local sample records.



### API endpoints

- `GET /api/health/` — API health.
- `GET /api/cases/` — searchable, filterable incident archive.
- `GET /api/cases/{uuid}/` — case detail with evidence, events, and hypotheses.
- `GET /api/cases/{uuid}/analysis/` — deterministic evidence correlation, relationship graph, timeline, and hypothesis assessment.

### Repository map

- `frontend/` — React + TypeScript web application.
- `backend/` — Django REST API, domain models, and demo data command.
- `backend/core/management/commands/seed_demo.py` — reproducible illustrative incident records.
- `docs/PROJECT_GUIDE_FA.md` — Persian product and engineering guide.
- `.github/workflows/quality.yml` — automated build and test checks.


## Current workspace pages

- **Overview** � operational metrics, recent cases, and service status.
- **Case Register** � search and filter cases, inspect the timeline, evidence, and analysis, and open authenticated analyst workflows.
- **Evidence Desk** � inspect source records and raw payloads for the selected case.
- **Hypothesis Board** � review the relationship graph, competing hypotheses, and provisional findings.
- **Activity Log** � inspect the authenticated audit trail.
- **Reports** � review case findings and export a Markdown or JSON investigation record.
- **Workspace Settings** � inspect the current environment and session state.

Workspace pages have shareable hash routes. The application includes token-based analyst sign-in, case creation and updates, evidence ingestion and updates, analyst notes, hypothesis creation and updates, evidence-to-hypothesis links, and audit history. These are MVP workflows; the product is not yet production-ready.
