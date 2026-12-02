# Developer Guide

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start status -->
_Up to date._
<!-- sdlc:auto:end status -->

<!-- sdlc:auto:start source -->
Generated from commit `cd5648b` · model `claude-sonnet-5`
<!-- sdlc:auto:end source -->

<!-- sdlc:auto:start overview -->
Notepad is a Quorq-generated scaffold consisting of two independent applications in one repo: a Vite + React 19 single-page frontend containing the fully approved, reviewed screens (currently running on seeded sample data), and a FastAPI 0.115 backend that has only its health check and a seeded sign-in flow implemented, with every other route present as a typed stub awaiting an approved architecture. The backend uses SQLAlchemy models, Alembic migrations as the single source of schema truth, and defaults to a local SQLite file so it runs with no external database; PostgreSQL 16 is the approved production database and is required for the backend's own test suite.
<!-- sdlc:auto:end overview -->

<!-- sdlc:auto:start prerequisites -->
- Node.js (for the frontend, per frontend/package.json and vite.config.ts)
- Python 3.12 (per backend/Dockerfile)
- pip
- PostgreSQL 16 (required for backend pytest, see TESTING.md; not required for local dev which defaults to SQLite)
- Docker and Docker Compose (optional, to run the db service in docker-compose.yml)
<!-- sdlc:auto:end prerequisites -->

<!-- sdlc:auto:start setup -->
1. Clone the repository
2. cd backend && pip install -r requirements.txt
3. (optional) docker compose up -d db  # starts PostgreSQL 16 if you want to point DATABASE_URL at it instead of the SQLite default
4. (optional) set DATABASE_URL, ALLOWED_ORIGINS and other env vars as needed; without them the backend defaults to sqlite:///./app.db and allows the Vite dev server origins
5. cd backend && uvicorn app.main:app --reload  # runs migrations and seeds users on startup
6. cd frontend && npm install
7. (optional) set VITE_API_BASE_URL and VITE_API_PROJECT_ID (frontend/src/lib/api.ts) if the backend is not on http://localhost:8000
8. cd frontend && npm run dev
<!-- sdlc:auto:end setup -->

<!-- sdlc:auto:start run -->
| Name | Command | Description |
|---|---|---|
| backend dev | `uvicorn app.main:app --reload` | Runs the FastAPI app (run from backend/); on startup it applies Alembic migrations and seeds initial users |
| frontend dev | `npm run dev` | Starts the Vite dev server for the React SPA (run from frontend/) |
| frontend build | `npm run build` | Bundles the app with Vite; does not typecheck |
| frontend preview | `npm run preview` | Serves the production build locally |
| db (docker) | `docker compose up -d db` | Starts a PostgreSQL 16 container defined in docker-compose.yml |
| gen:api | `npm run gen:api` | Exports the backend's OpenAPI spec and regenerates frontend/src/api/schema.ts via openapi-typescript (run from frontend/) |
<!-- sdlc:auto:end run -->

<!-- sdlc:auto:start structure -->
| Path | Purpose |
|---|---|
| `backend/` | FastAPI service: app code, Alembic migrations, tests, Dockerfile, requirements |
| `backend/app/` | Application package: main.py entrypoint, database.py, models.py, schemas.py, api_model.py, auth.py, seed.py, routers/ |
| `backend/alembic/` | Alembic migration environment and versioned migration scripts; the sole source of the DB schema |
| `backend/tests/` | Pytest suite (unit/ and integration/) plus conftest.py fixtures |
| `backend/scripts/` | Utility scripts: export_openapi.py (used by gen:api) and smoke.py |
| `frontend/` | Vite + React SPA: approved, generated screens running on seeded sample data |
| `frontend/src/` | Application source: App.tsx shell, screens/, api/ client, lib/ (api, ui, icons, navigate), index.css |
| `frontend/e2e/` | Playwright end-to-end specs and support helpers |
| `.devcontainer/` | VS Code devcontainer configuration |
| `.quorq/` | Quorq platform metadata (handoff.json) |
| `docker-compose.yml` | Defines the local PostgreSQL 16 service |
| `sonar-project.properties` | SonarQube/SonarCloud analysis configuration |
<!-- sdlc:auto:end structure -->

<!-- sdlc:auto:start conventions -->
- One router per architecture component that owns endpoints; one route per endpoint declared in the approved API spec (backend/app/routers/, main.py)
- Unimplemented routes return a typed StubResponse rather than raising, keeping the service startable and its OpenAPI document complete
- All Pydantic models extend ApiModel so JSON fields are camelCase (backend/app/api_model.py)
- One SQLAlchemy model class per entity in the approved data model (backend/app/models.py)
- Database schema changes only through Alembic migrations in backend/alembic/versions/, never via create_all; the app runs migrations itself on startup (app/main.py:prepare_database)
- One request-scoped DB session per request via the get_db dependency (backend/app/database.py)
- Frontend API calls go exclusively through the generated client in src/api/client.ts (produced by npm run gen:api), never raw fetch
- Frontend screens live one module per approved screen under src/screens/, built against the shared component/icon vocabulary in src/lib/ui.tsx and src/lib/icons.tsx
- Session/auth bearer token is stored via localStorage helpers in src/lib/api.ts and sent ahead of the shared project bearer
<!-- sdlc:auto:end conventions -->

<!-- sdlc:auto:start testing -->
| Name | Command | Description |
|---|---|---|
| backend tests | `pytest` | Runs backend/tests (unit and integration); requires PostgreSQL per TESTING.md, writes JUnit XML to reports/junit/pytest.xml |
| backend lint | `ruff check .` | Lints the backend code (run from backend/) |
| backend format | `ruff format .` | Formats the backend code (run from backend/) |
| frontend unit tests | `npm run test` | Runs Vitest component tests under src/, with v8 coverage and JUnit output to reports/junit/vitest.xml |
| frontend typecheck | `npm run typecheck` | Runs tsc --noEmit (not run automatically by npm run build) |
| frontend lint | `npm run lint` | Runs ESLint over the whole frontend app; this is the gate the platform runs during development |
| frontend e2e | `npm run test:e2e` | Runs Playwright specs in e2e/; boots the backend (sqlite) and a production frontend build automatically unless E2E_BASE_URL is set |
| e2e browser install | `npm run test:e2e:install` | Installs the Chromium browser Playwright needs before the first e2e run |
<!-- sdlc:auto:end testing -->

<!-- sdlc:auto:start troubleshooting -->
| Problem | Solution |
|---|---|
| `pytest` fails with ImportError for `app` when run from backend/ | pytest.ini sets pythonpath = . for the configured testpaths; run pytest from the backend/ directory so this applies |
| Backend tests fail or are skipped without a running database | Per TESTING.md, the pytest suite requires PostgreSQL; start it with `docker compose up -d db` from the repo root and point DATABASE_URL at it |
| Startup raises 'alembic.ini is missing beside app/' | Ensure alembic.ini and the alembic/ directory are present next to backend/app (the Dockerfile copies both); do not run app/main.py from a stripped-down checkout |
| Frontend calls to the backend are blocked by CORS | Set ALLOWED_ORIGINS on the backend to the frontend's origin(s); by default only http://localhost:5173 and http://127.0.0.1:5173 are allowed |
| Frontend built with `npm run build` fails type checks unexpectedly | npm run build does not typecheck; run `npm run typecheck` separately to catch tsc errors before deploying |
| `npm run gen:api` fails to find a Python interpreter | It expects a backend virtualenv at backend/.venv (or a PYTHON env var pointing at one); create backend/.venv and install backend/requirements.txt into it first |
<!-- sdlc:auto:end troubleshooting -->
