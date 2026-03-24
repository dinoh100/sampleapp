# Data Model

> Define the entities, attributes, and relationships that make up your
> system's data layer. This document helps you think through your schema
> before writing any code.

## 1. Entities

### Entity: Application

- **Description:** A job application submitted by a candidate. Represents the full lifecycle of a single candidate's pursuit of a role — from initial submission through screening, interviews, and final decision.
- **Collection:** `applications`
- **Attributes:**

| Attribute | Type | Required | Description |
|-----------|------|----------|-------------|
| `id` | `string` (UUID) | ✅ | Document key, generated at insert |
| `applicant_name` | `string` | ✅ | Full legal name |
| `applicant_email` | `string` | ✅ | Primary contact email |
| `applicant_phone` | `string` | — | Phone number |
| `linkedin_url` | `string` | — | LinkedIn profile URL |
| `github_url` | `string` | — | GitHub profile URL |
| `portfolio_url` | `string` | — | Personal site or portfolio |
| `resume_url` | `string` | — | Link to hosted resume/CV |
| `cover_letter` | `string` | — | Free-text cover letter body |
| `job_posting_id` | `string` | — | FK → `JobPosting.id` (null = open application) |
| `job_title` | `string` | ✅ | Role being applied for |
| `company_name` | `string` | ✅ | Target company |
| `department` | `string` | — | Department within the company |
| `status` | `enum` | ✅ | `submitted \| reviewing \| interview \| offer \| rejected \| withdrawn` |
| `applied_date` | `date` | ✅ | Set server-side to today; not trusted from client |
| `source` | `string` | — | Where the candidate heard about the role (LinkedIn, Referral, etc.) |
| `years_of_experience` | `float` | — | Total years of relevant experience |
| `desired_salary` | `float` | — | Candidate's salary expectation (USD) |
| `available_start_date` | `date` | — | Earliest date candidate can start |
| `work_authorization` | `string` | — | Visa/authorization status |
| `highest_education` | `string` | — | Highest degree attained |
| `skills` | `list[string]` | — | Self-reported skills/technologies |
| `location` | `string` | — | Candidate's current location |
| `remote_preferred` | `bool` | — | Whether candidate prefers remote work |
| `notes` | `string` | — | Internal notes from the applicant |

---

### Entity: JobPosting

- **Description:** A position that the company is actively hiring for. Job postings are the anchor that candidates apply to. They define the requirements, compensation, and hiring context for a role.
- **Collection:** `job_postings`
- **Attributes:**

| Attribute | Type | Required | Description |
|-----------|------|----------|-------------|
| `id` | `string` (UUID) | ✅ | Document key, generated at insert |
| `title` | `string` | ✅ | Job title (e.g. "Senior Software Engineer") |
| `description` | `string` | ✅ | Full job description / responsibilities |
| `requirements` | `string` | ✅ | Required qualifications and experience |
| `department` | `string` | ✅ | Department (e.g. Engineering, Product) |
| `location` | `string` | ✅ | Office location or "Remote" |
| `remote_allowed` | `bool` | ✅ | Whether fully remote work is allowed |
| `employment_type` | `enum` | ✅ | `full_time \| part_time \| contract \| internship` |
| `salary_min` | `float` | — | Minimum salary in USD |
| `salary_max` | `float` | — | Maximum salary in USD |
| `currency` | `string` | — | Salary currency code (default: `USD`) |
| `skills_required` | `list[string]` | — | Key skills/technologies for the role |
| `status` | `enum` | ✅ | `draft \| open \| closed \| filled` |
| `posted_date` | `date` | ✅ | Date the posting went live; set server-side |
| `closing_date` | `date` | — | Application deadline |
| `hiring_manager` | `string` | — | Name of the hiring manager |
| `team_size` | `int` | — | Current size of the hiring team |
| `application_count` | `int` | — | Denormalized count of applications (updated on each apply) |

---

### Entity: ApplicationReview

- **Description:** Structured feedback left by a reviewer (recruiter or hiring manager) on a specific application after evaluating a candidate at a particular stage. Multiple reviews can exist per application across different stages.
- **Collection:** `application_reviews`
- **Attributes:**

| Attribute | Type | Required | Description |
|-----------|------|----------|-------------|
| `id` | `string` (UUID) | ✅ | Document key, generated at insert |
| `application_id` | `string` | ✅ | FK → `Application.id` |
| `stage` | `enum` | ✅ | `screening \| technical \| cultural \| final` |
| `reviewer_name` | `string` | ✅ | Name of the reviewer |
| `reviewer_email` | `string` | ✅ | Email of the reviewer |
| `decision` | `enum` | ✅ | `advance \| hold \| reject` |
| `score` | `int` | — | Overall rating 1–5 |
| `strengths` | `string` | — | Free-text: what stood out positively |
| `concerns` | `string` | — | Free-text: hesitations or gaps |
| `notes` | `string` | — | Additional context or follow-up items |
| `reviewed_at` | `datetime` | ✅ | Timestamp of review; set server-side |

---

### Entity: Offer

- **Description:** A formal offer of employment extended to a candidate after they have successfully progressed through the review pipeline. An application can have at most one active offer at a time; previous offers may exist in a `rescinded` state. Tracks the full financial package and the candidate's response.
- **Collection:** `offers`
- **Attributes:**

| Attribute | Type | Required | Description |
|-----------|------|----------|-------------|
| `id` | `string` (UUID) | ✅ | Document key, generated at insert |
| `application_id` | `string` | ✅ | FK → `Application.id` |
| `applicant_name` | `string` | ✅ | Denormalized from `Application` for fast reads |
| `job_title` | `string` | ✅ | Denormalized from `Application` for fast reads |
| `salary_offered` | `float` | ✅ | Annual base salary offered |
| `currency` | `string` | ✅ | Currency code (default: `USD`) |
| `equity_percent` | `float` | — | Equity grant as a percentage (e.g. `0.25` = 0.25%) |
| `signing_bonus` | `float` | — | One-time signing bonus amount |
| `start_date` | `date` | ✅ | Proposed first day of employment |
| `expiry_date` | `date` | ✅ | Deadline for the candidate to respond |
| `status` | `enum` | ✅ | `pending \| accepted \| declined \| rescinded` |
| `notes` | `string` | — | Benefits summary, contingencies, or special terms |
| `offered_at` | `datetime` | ✅ | Timestamp when offer was created; set server-side |
| `responded_at` | `datetime` | — | Timestamp when candidate accepted or declined; set server-side |

---

## 2. Relationships

| From | To | Type | Description |
|------|----|------|-------------|
| `Application` | `JobPosting` | N:1 | Many candidates can apply to one job posting. `Application.job_posting_id` is the FK. A null value means an unsolicited/open application. |
| `ApplicationReview` | `Application` | N:1 | One application can receive multiple reviews across stages. `ApplicationReview.application_id` is the FK. |
| `ApplicationReview` | *(Reviewer)* | N:1 | Reviews are authored by a reviewer identified by `reviewer_email`. No separate `Reviewer` entity — reviewer identity is embedded. |
| `Offer` | `Application` | N:1 | An application can have multiple offers over time (e.g. one rescinded, one re-extended). `Offer.application_id` is the FK. At most one offer should be in `pending` or `accepted` state at a time. |

---

## 3. Constraints

- `Application.applied_date` is always set by the server (`date.today()`); it must never be accepted from the client payload.
- `Application.status` must follow the lifecycle order: `submitted → reviewing → interview → offer → (rejected | withdrawn)`. Direct jumps to terminal states (`rejected`, `withdrawn`) from any stage are allowed.
- `JobPosting.posted_date` is set server-side when `status` transitions from `draft` to `open`.
- A `JobPosting` with `status = closed` or `status = filled` must not accept new `Application` submissions.
- `ApplicationReview.score` must be an integer in the range `[1, 5]` if provided.
- `ApplicationReview.reviewed_at` is always set server-side to the current UTC datetime.
- `Offer.offered_at` is always set server-side to the current UTC datetime.
- `Offer.responded_at` is set server-side when the status transitions to `accepted` or `declined`; it must never be trusted from the client.
- At most one `Offer` per application should have `status` of `pending` or `accepted` at any given time.
- `Offer.expiry_date` must be after `Offer.start_date`.
- All Couchbase documents use a UUID as the document key (generated at insert, never reused).
- All `date` / `datetime` fields must be serialized to ISO strings (`model_dump(mode='json')`) before insertion into Couchbase.

---

## 4. Visualization

> Use **Piero's data modeling tool** to create a visual diagram of the
> entities and relationships above. Paste a link or screenshot here once
> the diagram is ready.

```
JobPosting (1) ──────< Application (N)
                           │
                           ├──< ApplicationReview (N)
                           │
                           └──< Offer (N)
```
