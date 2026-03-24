# System Design Specification

> Fill in each section below to describe what you're building. This document
> will serve as the single source of truth for your project scope and
> architecture decisions.

## 1. Project Overview

A full-stack job application portal that allows candidates to browse open positions and submit applications, while giving hiring teams a structured way to track and review submissions. Built with a Python FastAPI backend, Couchbase document store, and a React SSR frontend — all running in a Polytope containerized sandbox to demonstrate rapid full-stack development with an AI coding agent.

## 2. Problem Statement

Hiring teams spend time manually triaging applications received via email or generic forms. Candidates have no visibility into their application status, and reviewers have no shared place to record structured feedback. This system replaces ad-hoc email-based hiring with a purpose-built portal that captures rich applicant data, ties applications to specific job postings, and tracks reviewer decisions in one place.

## 3. Functional Requirements

- [x] Candidates can submit a job application with personal, professional, and screening information
- [x] Applications are persisted to Couchbase with a unique ID returned to the candidate
- [x] API exposes `POST /applications/`, `GET /applications/`, `GET /applications/{id}`
- [ ] Job postings can be created and listed (title, description, requirements, salary range, location, type)
- [ ] Candidates can browse open job postings and apply to a specific posting
- [ ] Applications reference a job posting by ID
- [ ] Reviewers can submit structured feedback (decision, score, notes) per application
- [ ] Applications and reviews are linked: `GET /applications/{id}/reviews`
- [ ] Frontend displays a job listings page, a job detail/apply page, and a review summary

## 4. Non-Functional Requirements

- [x] The browser never calls the Python API directly — all mutations go through React Router server actions
- [x] Dates serialized as ISO strings before Couchbase insertion (`model_dump(mode='json')`)
- [ ] All API endpoints return consistent `{id, data}` envelope shapes
- [ ] Job postings are filterable by status (open/closed/draft) and department
- [ ] The UI is responsive and supports dark mode via system preference

## 5. System Architecture

```
Browser
  │  HTTPS (React Router SSR)
  ▼
react-web-app (Bun + React Router 7)
  │  HTTP internal  (VITE_PYTHON_FAST_API_CLIENT_URL)
  ▼
python-fast-api (FastAPI + Uvicorn)
  │  Couchbase SDK
  ▼
couchbase-server
  └── bucket: main
        └── scope: _default
              ├── collection: applications
              ├── collection: job_postings
              ├── collection: application_reviews
              └── collection: offers
```

## 6. Components

| Component | Responsibility | Exposes |
|-----------|---------------|---------|
| `react-web-app` | SSR frontend; renders pages, handles form submissions via actions | Pages: `/` (job listings), `/jobs/:id` (detail/apply), `/applications/:id/review`, `/applications/:id/offer` |
| `python-fast-api` | REST API; validates requests, calls operations, returns JSON | `POST/GET /applications/`, `GET /applications/:id`, `POST/GET /job-postings/`, `POST/GET /applications/:id/reviews`, `POST/GET /applications/:id/offers`, `PATCH /offers/:id` |
| `models/entities/` | Pydantic entity definitions + Couchbase collection bindings | `Application`, `JobPosting`, `ApplicationReview`, `Offer` classes |
| `models/operations/` | Business logic functions (one per action) | `create_application()`, `create_job_posting()`, `create_review()`, `create_offer()` |
| `clients/couchbase/` | Generic Couchbase CRUD base class | `BaseModelCouchbase` with `create`, `get`, `list`, `update`, `delete` |
| `couchbase-server` | Document storage | Collections per entity type |

## 7. Data Flow

**Candidate applies to a job:**
1. Browser loads `/jobs/:id` — React Router loader fetches job posting from Python API (server-side)
2. Candidate fills out form and submits
3. Browser POSTs form data to React Router action (same origin, no CORS)
4. Action calls `POST /applications/` on Python API using internal container URL
5. FastAPI validates the request body, calls `create_application()` operation
6. Operation builds `ApplicationData`, calls `Application.create()` which inserts into Couchbase `applications` collection
7. Application ID returned up the chain; React Router redirects to success screen

**Reviewer submits feedback:**
1. Reviewer opens `/applications/:id/review`
2. Submits structured feedback form
3. React Router action calls `POST /applications/:id/reviews` on Python API
4. `create_review()` operation stores an `ApplicationReview` linked by `application_id`

## 8. Client-Server Relationships

- **Browser → react-web-app:** Standard HTTPS; React Router handles routing and SSR. Forms submit to the same origin via `fetcher.submit(..., { encType: "application/json" })`.
- **react-web-app → python-fast-api:** HTTP on the internal Polytope network using `VITE_PYTHON_FAST_API_CLIENT_URL` (`http://python-fast-api:<port>`). Never exposed to the browser.
- **python-fast-api → couchbase-server:** Couchbase Python SDK over internal network; credentials via environment variables.
- **API contract:** All endpoints return `{ id: string, data: {...} }` for single documents and `[{ id, data }]` for lists.

## 9. Invariances & Constraints

- An application must always reference a valid `job_posting_id` (or be a standalone open application)
- `applied_date` is always set server-side to `date.today()` — never trusted from the client
- `status` field on `Application` follows the lifecycle: `submitted → reviewing → interview → offer → rejected | withdrawn`
- `ApplicationReview.decision` is one of: `advance`, `reject`, `hold`
- `Offer.offered_at` and `Offer.responded_at` are always set server-side
- At most one `Offer` per application should be in `pending` or `accepted` state at a time
- `Offer.status` transitions: `pending → accepted | declined | rescinded`
- Couchbase documents are keyed by UUID generated at insert time
- All date fields must be serialized via `model_dump(mode='json')` before Couchbase insertion

## 10. Milestones

| # | Milestone | Deliverable | Definition of Done |
|---|-----------|-------------|-------------------|
| 1 | Core application submission | `Application` entity, `create_application` operation, `POST /applications/` API, job portal frontend | Candidate can submit a form and get a reference ID; document appears in Couchbase |
| 2 | Job postings | `JobPosting` entity, CRUD API, job listings page + job detail/apply page | Reviewer can create a posting; candidate can browse and apply to a specific job |
| 3 | Application reviews | `ApplicationReview` entity, `POST /applications/:id/reviews` API, reviewer feedback form | Reviewer can record a structured decision; reviews are retrievable per application |
| 4 | Offer management | `Offer` entity, `POST/GET /applications/:id/offers` API, `PATCH /offers/:id`, offer form with status controls | Hiring team can extend an offer with salary/equity/timeline; candidate response (accept/decline) is tracked |
