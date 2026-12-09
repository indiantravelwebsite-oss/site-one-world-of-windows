# Enquiries: setup

## Done

| Item | State |
|---|---|
| Neon project | `vectis-travel` (red-breeze-11871020), organisation "Indian", AWS Singapore |
| Branches | `production` (default); `dev`, from production, never auto-deleted |
| Table and function | `db/enquiries.sql` run on `production`; `dev` inherited it |
| Test on `dev` | One enquiry submitted twice: one row, the same reference both times (VT-261209-JYEV), status `new` |
| Site code | Branch `review/enquiries`: saving, edge rate limit (5 a minute per address), `/admin` behind Cloudflare Access |
| Logins | `vectis_site` and `vectis_admin` on both branches, created with SQL (not the console: console roles join `neon_superuser`, which can read and write everything and cannot be revoked) |
| Permissions, both branches | Site: submits through the function; cannot read or insert into the table. Admin: reads, updates status and notes; cannot insert, delete or change other fields |
| End to end on `dev` | Sent from the site → 201 with VT-261209-PMMY → listed and shown in full on /admin → status and notes saved; posts from another origin or with no origin refused (403) |

## Left, in order

Each needs a password or a sign-in that only the account owner should handle.

1. **Cloudflare sign-in for deploying:** `npx wrangler login` in the project folder, approved in the browser as Indiantravelwebsite@gmail.com.
2. **Worker secrets (production values):** `npx wrangler secret put INTAKE_DATABASE_URL` and `npx wrangler secret put ADMIN_DATABASE_URL`, each pasted when asked, using the `production` branch's strings. After Access is set up: `ACCESS_TEAM_DOMAIN` and `ACCESS_AUD`.
3. **Cloudflare Access:** Zero Trust → Access → Applications, self-hosted, covering `/admin` on the site's hostname; policy: emails equal to admin@vectistravel.in; login method: one-time PIN.

## Open questions

- Who else, besides admin@vectistravel.in, should be able to open `/admin`?
