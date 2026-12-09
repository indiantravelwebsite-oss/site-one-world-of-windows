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
| Rate limit at the edge | Security rule "Enquiry sends": POST /api/enquiry, 5 per 10 seconds per IP, block for 10 seconds. Checked: the 7th rapid send got 429, sends passed again after the block |

## Left, in order

1. **Zero Trust Free plan:** Cloudflare asks for a card and acceptance of its terms before the $0 plan starts (charges apply only beyond 50 users). The account owner does this at dash.cloudflare.com → Zero Trust → Get started → Zero Trust Free.
2. **Cloudflare Access:** Access → Applications, self-hosted, covering www.vectistravel.in/admin; policy: emails equal to admin@vectistravel.in; login method: one-time PIN.
3. **Worker secrets for Access:** `ACCESS_TEAM_DOMAIN` (the team's cloudflareaccess.com domain) and `ACCESS_AUD` (the application's audience tag). Until both are set, /admin answers 404.

## Open questions

- Who else, besides admin@vectistravel.in, should be able to open `/admin`?
