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
| Production database | Worker secrets `INTAKE_DATABASE_URL` and `ADMIN_DATABASE_URL` hold the `production` strings; no rows yet |
| Domain | vectistravel.in on Cloudflare (Free plan, account Indiantravelwebsite@gmail.com); GoDaddy stays the registrar, nameservers trevor.ns.cloudflare.com and vida.ns.cloudflare.com; DNSSEC off |
| Mail | GoDaddy mail records kept, all DNS only: MX smtp.secureserver.net (0) and mailstore1.secureserver.net (10), SRV _autodiscover._tcp, TXT SPF, TXT _dmarc, CNAME email, CNAME _domainconnect. GoDaddy's two parking A records and the www CNAME deleted |
| Site addresses | Worker `vectis-travel` on www.vectistravel.in and vectistravel.in (custom domains in `wrangler.jsonc`); workers.dev address off |
| One address | Redirect rule "Bare domain to www": https://vectistravel.in/* → https://www.vectistravel.in/${1}, 301, query kept |
| Rate limit at the edge | Security rule "Enquiry sends and admin sign-in": POST to /api/enquiry or /admin/login, 5 per 10 seconds per IP, block for 10 seconds. Checked on enquiries: the 7th rapid send got 429, sends passed again after the block |
| Admin sign-in | /admin/login with one password (Worker secret `ADMIN_PASSWORD`, 16 characters or more, else /admin stays closed). A signed cookie keeps the browser in for 12 hours; changing the password signs everyone out. Signed-out visits to /admin go to the sign-in page. Checked locally: wrong password 401, forged origin 403, tampered cookie refused, sign-out clears the cookie; `tests/unit/admin-session.test.mjs` 15/15 |

## Left, in order

1. **Admin password:** Cloudflare dashboard → Workers & Pages → vectis-travel → Settings → Variables and Secrets → Add → type Secret, name `ADMIN_PASSWORD`, value at least 16 characters → Deploy. Until then /admin/login says sign-in is not set up.
2. **Later, optional: Cloudflare Access.** Once the Zero Trust Free plan is active (it asks for a card), Access can sit in front of /admin with one-time email codes for admin@vectistravel.in; set `ACCESS_TEAM_DOMAIN` and `ACCESS_AUD`. The password sign-in keeps working alongside it until `ADMIN_PASSWORD` is deleted.

## Open questions

- Who else, besides admin@vectistravel.in, should be able to open `/admin`?
