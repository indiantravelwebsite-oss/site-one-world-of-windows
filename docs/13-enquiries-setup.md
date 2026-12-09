# Enquiries: setup

## Done

| Item | State |
|---|---|
| Neon project | `vectis-travel` (red-breeze-11871020), organisation "Indian", AWS Singapore |
| Branches | `production` (default); `dev`, from production, never auto-deleted |
| Table and function | `db/enquiries.sql` run on `production`; `dev` inherited it |
| Test on `dev` | One enquiry submitted twice: one row, the same reference both times (VT-261209-JYEV), status `new` |
| Site code | Branch `review/enquiries`: saving, edge rate limit (5 a minute per address), `/admin` behind Cloudflare Access |

## Left, in order

Each needs a password or a sign-in that only the account owner should handle.

1. **Database logins (Neon → vectis-travel → `production` → Roles → New role).** Create `vectis_site` and `vectis_admin`. Neon shows each password once.
2. **Bring `dev` level with `production` (Branches → `dev` → Reset from parent).** This copies the two logins to `dev` and removes the test row.
3. **Grants (SQL Editor, on `production`, then on `dev`):**
   ```sql
   grant execute on function submit_enquiry(jsonb) to vectis_site;
   grant select on enquiries to vectis_admin;
   grant update (status, status_changed_at, notes) on enquiries to vectis_admin;
   ```
4. **Local testing file.** In the project folder, a file named `.env` (git ignores it) with the `dev` branch's connection strings (Neon → Connect → branch `dev`, role as named, pooled):
   ```
   INTAKE_DATABASE_URL=<dev, vectis_site>
   ADMIN_DATABASE_URL=<dev, vectis_admin>
   ADMIN_LOCAL=true
   ```
5. **Cloudflare sign-in for deploying:** `npx wrangler login` in the project folder, approved in the browser as Indiantravelwebsite@gmail.com.
6. **Worker secrets (production values):** `npx wrangler secret put INTAKE_DATABASE_URL` and `npx wrangler secret put ADMIN_DATABASE_URL`, each pasted when asked, using the `production` branch's strings. After Access is set up: `ACCESS_TEAM_DOMAIN` and `ACCESS_AUD`.
7. **Cloudflare Access:** Zero Trust → Access → Applications, self-hosted, covering `/admin` on the site's hostname; policy: emails equal to admin@vectistravel.in; login method: one-time PIN.

## Open questions

- Who else, besides admin@vectistravel.in, should be able to open `/admin`?
