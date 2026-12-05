# English Teacher Educational Website

A Next.js and Supabase platform for publishing English courses, moderated student questions and answers, educational articles, comments, and administrator management.

## Local setup

1. Create a Supabase project.
2. Copy `.env.example` to `.env.local` and fill in the project URL, publishable key, service-role key, and teacher email allowlist.
3. Apply `supabase/migrations/202612040001_initial_schema.sql` in the Supabase SQL editor or with Supabase CLI.
4. Enable Email authentication in Supabase and add `http://localhost:3000/auth/callback` as a redirect URL.
5. Install and run:

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Environment

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`: server-only. Never expose it to browser code.
- `ADMIN_EMAIL_ALLOWLIST`: comma-separated teacher emails.
- `NEXT_PUBLIC_MAX_UPLOAD_MB`

## Database and security

The migration creates profiles, educational levels and years, subjects, courses and attachments, questions and answers, articles and comments, revisions, moderation statuses, RLS policies, private storage buckets, and seed data. Public policies expose only approved content and published courses. Student submissions are private until moderation. Profiles start as STUDENT. The preconfigured administrator email is upgraded by the server provisioning route and cannot be changed through ordinary profile updates.

## Storage

All buckets are private. Published course files should be delivered through server-generated signed URLs. Never expose `SUPABASE_SERVICE_ROLE_KEY` to browser code.

## Deployment

Enable Supabase Email authentication and configure confirmation and redirect URLs for local and Vercel domains. Set `ADMIN_EMAIL_ALLOWLIST` and `SUPABASE_SERVICE_ROLE_KEY` only on the server, apply migrations, and deploy. Supabase and Vercel free-tier limits can change; recheck their official quotas before launch.

## Validation

```bash
npm run lint
npm run build
```

Database authorization should be tested with separate anonymous, student, and administrator sessions.
