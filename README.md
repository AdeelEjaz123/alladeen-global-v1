# AllahDeen Global

AllahDeen Global is a React/Vite application with Supabase Authentication and a separate local PostgreSQL API for Job Seeker data.

## Requirements

- Node.js 20 or newer and npm.
- PostgreSQL installed locally, running on `localhost:5432`.
- A Supabase project configured for email/password authentication.

The development API only accepts a PostgreSQL connection to the `alladeen_dev` database on localhost and binds to `127.0.0.1`. Confirm PostgreSQL is configured with `listen_addresses = 'localhost'`; do not bind it to `*` or expose port 5432 to the internet.

## Local setup

1. Create the local database using pgAdmin or `psql`:

   ```sql
   CREATE DATABASE alladeen_dev;
   ```

   Use the existing local `postgres` database account. If the database already exists, do not recreate or drop it.

2. Install the project dependencies:

   ```powershell
   npm install
   ```

3. Configure the Vite frontend by copying `.env.example` to `.env.local`. Set the Supabase project URL and publishable key. Keep the API URL pointed at the local API:

   ```dotenv
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=your-supabase-publishable-key
   VITE_API_URL=http://127.0.0.1:3001/api
   ```

4. Configure the backend by copying `backend/.env.example` to `backend/.env`. Enter the PostgreSQL password directly in that local file; do not paste it into chat or commit the file. Set the same Supabase project URL and publishable key:

   ```dotenv
   NODE_ENV=development
   API_HOST=127.0.0.1
   API_PORT=3001
   APP_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
   DATABASE_URL=postgresql://postgres:YOUR_LOCAL_PASSWORD@localhost:5432/alladeen_dev
   SUPABASE_URL=https://your-project.supabase.co
   SUPABASE_PUBLISHABLE_KEY=your-supabase-publishable-key
   PRIVATE_UPLOAD_DIR=./.private-uploads
   ```

   `.env.local` and `backend/.env` are ignored by Git. Database credentials and private uploads must never be placed in a `VITE_` variable or the frontend.

5. Apply the standalone PostgreSQL migrations:

   ```powershell
   npm run migrate:api
   ```

   The command applies `backend/migrations` in order and records checksums in `schema_migrations`. Applied migration files must not be edited; create a new numbered migration for future schema changes. These are local PostgreSQL migrations, not Supabase migrations.

6. Start the API and frontend in separate terminals:

   ```powershell
   npm run dev:api
   ```

   ```powershell
   npm run dev
   ```

   The API health check is at `http://127.0.0.1:3001/health`. It reports database connectivity without exposing credentials. Stop both development processes when finished.

## Authentication and access control

- Supabase continues to handle signup, email verification, login, password reset, and logout. Public signups start as Job Seekers.
- The frontend sends the current Supabase access token to the API. The API verifies it with Supabase `auth.getUser()` and derives the database user ID from that verified result.
- Profile, document, and role-request endpoints scope records to the verified user. The API does not accept a browser-supplied user ID as authorization.
- Document bytes are stored in the private `backend/.private-uploads` directory by default, not in PostgreSQL or a public/static folder. Only document metadata is stored in PostgreSQL. There are no public document URLs; download endpoints require authentication and ownership or trusted Admin membership.
- Employers and Agents do not receive access to sensitive candidate documents. Candidate-linked Agent features and role dashboards remain future work.
- Role application requirements are not invented: the UI identifies role-specific document checklists as awaiting Admin configuration.
- Initial profile review requires a profile photo, CV, and both sides of the national ID. Passport upload is optional; police, family-registration, and medical certificates are not requested in this workflow.

## Admin Portal & Access Control

The AllahDeen Global Admin Portal is accessible at `/admin`. It provides an administrative operations dashboard for reviewing Job Seeker document submissions, awarding candidate verification, processing additional role requests (Agent, Employer/Job Provider, Training Institution), and viewing full audit trails.

### Safe Admin Provisioning

Administrative permissions are verified on the backend by checking the `platform_admins` PostgreSQL table. Non-admins cannot access `/admin` or any `/api/admin/*` endpoint (the backend responds with `403 Forbidden`). Client-side state, metadata, or request parameters can never elevate privileges.

To provision a platform administrator safely:

1. **Via CLI script (Recommended):**
   ```powershell
   npm run admin:assign add <CONFIRMED_SUPABASE_USER_UUID>
   ```

   To list all current administrators:
   ```powershell
   npm run admin:assign list
   ```

   To revoke administrator privileges:
   ```powershell
   npm run admin:assign remove <CONFIRMED_SUPABASE_USER_UUID>
   ```

2. **Via PostgreSQL (Direct SQL):**
   ```sql
   INSERT INTO platform_admins (user_id)
   VALUES ('<CONFIRMED_SUPABASE_USER_UUID>')
   ON CONFLICT (user_id) DO NOTHING;
   ```

### Admin Portal Features (Phase 1)

- **Overview Dashboard:** Live counters for pending document reviews, pending role applications, pending candidate verifications, approved talent, granted roles, and recent audit activity.
- **Document Review Queue:** Filter documents by status (`pending_review`, `corrections_requested`, `approved`, `rejected`) and type. Preview or download candidate documents via authenticated private stream. Mark as approved or request corrections/reject with mandatory explanations.
- **Candidate Verification:** Complete inspection of candidate profiles. Checks the 4 mandatory verification documents (`profile_photo`, `cv`, `national_id_front`, `national_id_back`). Awards the Verified Talent badge once all required documents are approved.
- **Role Application Review:** Review submitted details for Agent, Employer, and Training Institution applications. Approving an application issues an isolated role grant in `additional_role_grants` without conferring admin access. Rejection requires a mandatory reason shown to the user.
- **Audit History:** Comprehensive log of every administrative decision with timestamps, actors, targets, and state transitions.

## Agent Workspace (/agent)

The Agent Workspace is accessible at `/agent` for users with an Admin-approved Agent role (`additional_role_grants` with `role_type = 'agent'`). Non-agents, pending applicants, and rejected applicants receive `403 Forbidden` and a clear access denial screen explaining the policy.

### Key Business Rules & Security Safeguards

- **Strict Server-Verified Access:** Approving an Agent application enables Agent tools without granting Admin privileges (`platform_admins` is isolated).
- **Read-Only Candidate Dossier:** Agents can view their linked Job Seekers' skills, occupations, experience, qualifications, and vetted non-sensitive documents (e.g. CV). Agents cannot edit candidate profiles or upload documents on their behalf.
- **Identity Privacy Protection:** National ID (CNIC front and back) and passport documents and numbers are excluded from all Agent API endpoints and views.
- **Fixed Relationships:** Job Seekers cannot leave or change their linked Agent independently; relationship changes are managed strictly by platform administrators.
- **Application Submission on Behalf:** Agents can search active job listings and submit applications on behalf of linked Job Seekers. The submitter Agent ID is recorded, and duplicate submissions for the same candidate and job position are prevented.
- **Tier Configuration:** The Agent's Admin-assigned tier is displayed directly from `agent_tiers`. If no tier has been assigned by an Admin, a clean `"Not configured"` state is shown.

### Agent Portal Tabs

1. **Overview:** Live KPI counters for linked candidates, verified talent, total applications submitted, and pending application activity, plus referral code copy banner and assigned tier status.
2. **Linked Candidates:** Filterable and searchable candidate roster with verification badges, profile completion indicators, and read-only candidate dossier modal.
3. **Job Search & Submit on Behalf:** Search and filter active jobs, pick a linked candidate, add optional agent recommendation notes, and submit.
4. **Application Tracking Pipeline:** Live status pipeline (`submitted`, `under_review`, `interview_scheduled`, `accepted`, `rejected`) for all candidate applications submitted by the Agent.

## Employer Workspace (/employer)

The Employer / Job Provider Workspace is accessible at `/employer` for users with an Admin-approved Employer role (`additional_role_grants` with `role_type = 'employer'`). Non-employers, pending applicants, and rejected applicants receive `403 Forbidden` and a clear access denial screen explaining the policy.

### Key Business Rules & Security Safeguards

- **Strict Server-Verified Access:** Approving an Employer role request enables employer recruitment tools without conferring administrative rights.
- **Ownership Scoping:** Employers can only view and manage their own company organization records, their own job postings, and applications submitted to their own jobs.
- **Candidate Privacy Protection:** National ID (CNIC front and back), passport, medical, and police documents are strictly withheld. Exact candidate home/street addresses are hidden; only City and Country are shown.
- **Authorized CV Access:** Employers may access candidate resumes/CVs only through the authenticated private file stream (`/api/employer/applications/:id/cv`) for candidates who applied to the employer's jobs.
- **Job Creation & Moderation:** Employers can create jobs as drafts or submit for Admin moderation (`pending_approval`). Significant edits to live jobs (title, salary, location, description) flag the listing for re-moderation rather than silently publishing changes.
- **Applicant Hiring Pipeline:** Full workflow stages: `under_review`, `shortlisted`, `interview_scheduled`, `offered`, `hired`, `rejected`, with internal employer notes and candidate rating (1-5 stars).
- **Global Search Boundary:** Global candidate browsing across all Job Seekers is disabled per platform policy. Direct messaging, payments, subscriptions, and job fees are not enabled.

### Employer Portal Tabs

1. **Overview:** Operational metrics for live jobs, pending moderation, total applicants, shortlisted/interviewing candidates, and placements, plus recent applicant feed.
2. **My Job Listings:** Job creation and editing with full requirements (vacancies, requirements, employment type, schedule, compensation, benefits, screening questions), publication status badges, and archive controls.
3. **Candidate Applications:** Filterable and searchable pipeline by job and hiring stage (`submitted`, `under_review`, `shortlisted`, `interview_scheduled`, `offered`, `hired`, `rejected`). Clicking an applicant opens the Candidate Dossier modal with vetted CV download and stage progression controls.
4. **Organization Profile:** Manage verified company details, representative contact information, industry, and corporate overview.

## Database and production notes

The migration enables row-level security and defines owner/Admin policies and review-field protections. The requested local `postgres` account is a PostgreSQL superuser and therefore bypasses row-level security; API authorization and ownership-scoped SQL queries remain enforced, but this local account is not a production security boundary. Production must use a dedicated restricted, non-superuser database role and deployment-specific credentials/policies. Keep local credentials out of Git and do not expose database port 5432 publicly.

For private-file storage, back up the backend upload directory securely alongside the database metadata; never publish it or commit document files or database dumps.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run dev:api` | Start the local API with reload |
| `npm run migrate:api` | Apply local PostgreSQL migrations |
| `npm run admin:assign` | Provision or list platform administrators via CLI |
| `npm run build` | Type-check the frontend and backend, then build Vite |
| `npm run lint` | Run Oxlint |

