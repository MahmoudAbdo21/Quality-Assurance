# Final Validation Report

Date: 2026-07-21

## Static checks

- `npm run lint`: PASS
- `npm run typecheck`: PASS
- `npm run build`: PASS
- `npm audit --audit-level=moderate`: PASS — 0 known vulnerabilities

## Next.js production build

Next.js 16.2.10 compiled successfully. The following routes were produced:

- `/` — dynamic
- `/admin` — dynamic
- `/admin/login` — dynamic
- `/certificates/[registrationId]` — dynamic
- `/_not-found` — static
- `proxy.ts` — active

The build completed without connecting to the database during static compilation.

## PostgreSQL validation

The migration and seed scripts were executed against a real disposable PostgreSQL 18 instance through the same `pg` driver used by the application.

Passed checks:

- Initial migration applied successfully.
- Migration rerun skipped the already-applied migration.
- Seed created exactly 10 courses and 2 initial forum topics.
- Seed rerun did not duplicate data.
- Homepage loaded courses and forum topics from PostgreSQL.
- A protected visitor cookie was issued on the first request.
- Duplicate registration was rejected by the database constraint.
- Certificate access succeeded for the owning visitor.
- Certificate access returned 404 for a different visitor.
- Forum topic persistence succeeded.
- Contact message persistence succeeded.
- Unauthenticated `/admin` access redirected to `/admin/login`.
- Five failed admin logins triggered the 15-minute rate limit.
- Correct admin credentials created a valid session.
- The authenticated admin dashboard loaded persisted records.
- Admin registration deletion succeeded.
- The deleted registration certificate became unavailable.
- Logout expired the admin session cookie.

## External owner step

A deployment was not created because access to the owner's Vercel and Neon accounts was not supplied. Add the five environment variables, run `db:migrate` and `db:seed`, then deploy using the steps in `README.md`.
