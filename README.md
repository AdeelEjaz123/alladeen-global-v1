# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `oxlint-tsgolint` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.

## Supabase authentication

Copy `.env.example` to `.env.local` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` to the project URL and publishable key from Supabase. Never put a secret or service-role key in a Vite environment variable or frontend code.

The Supabase client uses the PKCE flow and exchanges the email callback code for a session on app startup. Callback parameters are removed from browser history after callback processing. The app redirects confirmation and reset links to the current app origin.

In Supabase, enable email/password sign-in and email confirmation. Under **Authentication > URL Configuration**, set the Site URL to the deployed app origin and add each app origin to Redirect URLs. For local development, allow `http://localhost:5173/` and, if used, `http://127.0.0.1:5173/`; add the deployed origin with its root path as well. Keep the standard confirmation and password-reset email templates using Supabase's confirmation URL so the PKCE code returns to the requested redirect origin.

Every public signup starts as a Job Seeker. No authorization role or verification decision is stored in user-editable Auth metadata.

## Job Seeker dashboard and profile review

Apply these migrations in order before opening the Job Seeker Dashboard:

1. `supabase/migrations/202610290001_job_seeker_profile.sql`
2. `supabase/migrations/202610290002_additional_role_requests.sql`

The first migration defines profile/document data, Admin-managed professional-title and skill catalogs, validation/RPCs, private document storage, and read-only linked-Agent access. The second adds additional-role request drafts, submission and review history, Admin-only permission grants, and an audit log for verification and role-permission changes. Both migrations are additive; they do not drop existing application tables.

Apply the SQL using the Supabase CLI migration workflow or the Supabase SQL Editor. The first migration seeds starter professional titles and structured skill categories/skills; Admins can maintain those active lists. The app supports 15 MB private uploads (JPG, PNG, WebP, PDF, DOC, and DOCX). Do not make the bucket public.

The project does not define Agent, Employer, or Training Institution document checklists or final approval policies. Their application forms explicitly show that role-specific document requirements are awaiting Admin configuration; no legal or identity-document requirements are assumed.

### Provisioning trusted Admin access

Admin and Agent authority is stored in `public.platform_user_roles`, not in a user-editable profile or Auth metadata. After confirming the intended account, provision an Admin from the Supabase SQL Editor using that account's Auth user UUID:

```sql
insert into public.platform_user_roles (user_id, role)
values ('<AUTH_USER_UUID>', 'admin')
on conflict (user_id, role) do nothing;
```

Only a trusted project owner should run this statement. The `platform_user_roles` table has no client grants. This phase has no Admin dashboard; an Admin-only tool must call `public.review_job_seeker_document(document_id, decision, reason)` and `public.review_job_seeker_profile(user_id, decision, reason)` from an authenticated Admin session. Document decisions are `approved`, `corrections_requested`, or `rejected`; profile decisions are `approved` or `corrections_requested`. A reason is required when requesting changes or rejecting a document. The database checks profile completeness and required-document approvals before granting the Verified badge. Never let a browser client set review fields.

To link a candidate with an Agent, a trusted Admin inserts their UUIDs into `public.job_seeker_agent_links` and provisions the Agent with the `agent` role. Candidate-side policies do not permit changing or removing that link. Linked Agents can read only the safe summary view `public.agent_linked_job_seeker_profiles`; they cannot read profile rows, exact addresses, or any document object. Employers have no direct read policy for Job Seeker profiles or documents. The Admin role can read and review all candidate profiles and private documents.

Profile completion treats Personal details, Contact and location, Professional profile, Skills, and the seven required profile documents (photo, CV, national-ID front/back, police character certificate, Family Registration Certificate, and medical certificate) as the initial completion checklist. Passport, education, work history, certifications, languages, and preferences can be saved later; job-specific document requirements remain with job postings.

### Additional-role request review

The dashboard creates role requests through `public.save_additional_role_request`; users can only save their own drafts or submit their own applications. The database records each submission, resubmission, Admin decision, and decision reason in `public.additional_role_request_history`. Approved roles are stored separately in `public.additional_role_grants` and are consulted by the trusted role-check function; profile fields and Auth metadata never grant permissions.

There is no Admin dashboard in this phase. A trusted Admin-only tool must review submitted rows and invoke `public.review_additional_role_request(request_id, decision, reason)` from an authenticated Admin session. `decision` is `under_review`, `approved`, or `rejected`; a rejection requires a reason. Do not call these review functions from an unauthenticated SQL Editor session or expose a service-role key to the browser. Until an Admin tool performs that action, a submitted request remains unapproved and grants no permissions.

`public.admin_audit_log` is readable only by Admins and tracks profile/document verification decisions, role grants, and Agent-candidate link permission changes without copying sensitive document numbers into the audit record.
