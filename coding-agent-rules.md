# Coding Agent Rules

> These rules tell your AI coding assistant how to behave in this project.
> Fill them in so the agent produces consistent, high-quality code that
> matches your team's conventions.

## 1. Project Conventions

- **Backend language:** Python 3.13
- **Backend framework:** FastAPI 0.116 with Pydantic v2 models
- **Frontend language:** TypeScript (strict mode)
- **Frontend framework:** React 19 + React Router 7 (SSR), shadcn/ui component library, Tailwind CSS v4
- **Package manager:** `uv` (Python), `bun` (Node)
- **Database:** Couchbase (document store); collections are auto-created on first access
- **Runtime:** Polytope containerized sandbox; services communicate via internal DNS names

## 2. File & Folder Structure

```
lab3/
├── clients/
│   └── python/clients/couchbase/   # Shared Couchbase BaseModelCouchbase client
├── models/
│   └── python/models/
│       ├── entities/               # One file per entity (e.g. applications.py)
│       └── operations/             # One file per business operation (e.g. create_application.py)
├── services/
│   ├── python-fast-api/src/
│   │   ├── routes/                 # One file per resource router (e.g. applications.py)
│   │   ├── conf/                   # Environment configuration
│   │   └── main.py                 # Registers all routers
│   └── react-web-app/app/
│       ├── routes/                 # One file per page route
│       └── components/ui/          # shadcn/ui primitives (do not modify)
├── config/                         # Polytope service configs (couchbase buckets, etc.)
├── data-model.md
├── design-spec.md
└── coding-agent-rules.md
```

## 3. Commit Practices

- **Commit message format:** Conventional Commits — `type(scope): short description`
  - Types: `feat`, `fix`, `chore`, `docs`, `refactor`, `test`
  - Example: `feat(applications): add review endpoint`
- **Branch naming:** `feature/<short-description>`, `fix/<short-description>`

## 4. Code Style

- **Formatting:** Black-compatible 4-space indentation (Python); Prettier defaults (TypeScript)
- **Naming:**
  - Python: `snake_case` for variables/functions/files, `PascalCase` for classes
  - TypeScript: `camelCase` for variables/functions, `PascalCase` for components/types
  - API routes: lowercase plural nouns (`/applications`, `/job-postings`)
- **Patterns to prefer:**
  - Define entities in `models/entities/`, operations in `models/operations/`; import both into API routes
  - Pydantic models for all request/response shapes in FastAPI routes
  - `model_dump(mode='json')` when serializing Pydantic models for Couchbase insertion
  - React Router `action` functions for any form POST (never call the Python API directly from the browser)
  - `useFetcher` for client-side form submissions in React Router
- **Anti-patterns to avoid:**
  - Do not call the Python API URL directly from browser-side React code — always go through a React Router action
  - Do not use `model_dump()` without `mode='json'` when inserting into Couchbase (breaks date serialization)
  - Do not add features or abstractions not explicitly requested

## 5. Testing Strategy

- **Test framework:** pytest (Python)
- **Coverage expectations:** Operations and API route happy paths must have at least one integration test
- **What to test:** `models/operations/` functions against a real Couchbase instance; FastAPI routes via `httpx.AsyncClient`

## 6. AI Assistant Guardrails

- **Always:**
  - Read existing entity/operation/route files before creating new ones to follow the established pattern
  - Use `model_dump(mode='json')` when passing Pydantic data to Couchbase
  - Add new routers to `main.py` immediately after creating them
  - Use the internal service URL (`VITE_PYTHON_FAST_API_CLIENT_URL`) in React Router actions, never in client-side code
- **Never:**
  - Modify files in `components/ui/` (shadcn primitives)
  - Add backwards-compatibility shims or unused exports
  - Create helper utilities for one-off operations
  - Skip `model_dump(mode='json')` for any Couchbase write
- **Ask before:**
  - Adding a new top-level service or container to `polytope.yml`
  - Changing the Couchbase bucket schema in `config/couchbase-server/couchbase.yaml`
  - Modifying shared client code in `clients/python/`
