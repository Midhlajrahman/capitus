# Security Audit Report: Capitus Website

**Date:** 2026-12-10
**Scope:** Local repository `capitus` (branch `master`, including staged changes)
**Components:** Next.js 16.5.1 frontend (`frontend/`), Django 5.2.20 + Django REST Framework 3.18.3 backend (`backend/`)

---

## 1. Executive summary

**Overall risk rating: LOW–MEDIUM**

The codebase is in good shape for a public marketing and content site. The REST API is read-only except for one endpoint (the enquiry form). There are no user accounts on the public site. Secrets come from environment variables and have never been committed to git. Rich-text HTML is sanitized on the server against an allowlist. No Critical or High issues were found.

The main weaknesses are in **abuse resistance** (rate limiting can be bypassed) and **admin hardening** (the Django admin holds visitors' personal data and has no brute-force protection or MFA).

**Top 5 issues**

| # | ID | Issue | Severity |
|---|----|-------|----------|
| 1 | SEC-001 | Enquiry rate limit can be bypassed with a spoofed `X-Forwarded-For` header (frontend and backend) | Medium |
| 2 | SEC-002 | Django admin (holds enquiry PII) has no login throttling, lockout or MFA; path defaults to `/admin/` | Medium |
| 3 | SEC-003 | The Next.js site sends no security headers (CSP, frame-ancestors, HSTS, nosniff) | Low |
| 4 | SEC-004 | The admin theme package accepts SVG uploads, a stored-XSS vector if media is served from the admin's origin | Low |
| 5 | SEC-005 | Throttle counters live in per-process memory, which weakens all rate limits in production | Low |

**Plain-language summary:** The website does not let visitors log in or change anything except by sending an enquiry, so the attack surface is small. The main risk is that a spammer could flood the enquiry inbox with fake leads, because the "5 per hour" limit can be tricked. The admin login page, where staff see students' names and phone numbers, should get stronger protection: login attempt limits and two-factor login. A few browser security settings should also be switched on. None of these issues exposes data today without first guessing an admin password.

---

## 2. Scope and methodology

**Reviewed (manually, every file):**
- Backend: `capitus/settings.py`, `capitus/urls.py`, `content/{urls,views,serializers,models,admin,signals,revalidate,validators}.py`, management commands, `requirements.txt`, `.env.example`, `.gitignore`
- Installed third-party code where security depended on it: `django_prose_editor` sanitizer, DRF `SimpleRateThrottle.get_ident`, `admin_interface` upload fields
- Frontend: `next.config.ts`, `package.json`, `src/app/api/revalidate/route.ts`, the server action `src/lib/enquiry.ts`, `src/lib/{api,cms,jsonld,site}.ts`, every `dangerouslySetInnerHTML`, `href`, `target="_blank"` and `process.env` usage
- Git history (3 commits, all branches) for committed secrets and `.env`, database and media files

**Tools run:**

| Tool | Result |
|------|--------|
| `npm audit` (frontend) | 0 vulnerabilities (0 critical / high / moderate / low) |
| `python manage.py check --deploy` (with `DEBUG=false` and a dummy key) | 1 warning: `security.W021` (HSTS preload not set). `W019` is intentionally silenced (see Info). |
| `python manage.py test content` | 44 tests, all pass (includes an HTML-sanitization test) |
| Git history and tracked-file secret grep | No real secrets. Only placeholders in `backend/.env.example`. |

**Not available (not installed; nothing was installed globally):** `bandit`, `pip-audit`, `safety`, `semgrep`, `gitleaks`, `trufflehog`. Manual review covered their usual checks. Section 8 recommends adding them to CI.

**Could NOT be assessed:**
- Production infrastructure: reverse proxy and web server (nginx or similar), TLS, how `/media/` is served, which headers the proxy adds or strips, firewalling, and whether Django is reachable directly from the internet
- Runtime behavior, real production `.env` values, and the production database
- No Dockerfiles, CI/CD configs or proxy configs exist in the repo
- No dynamic testing was performed (by design: no requests to any deployed system)

---

## 3. Architecture and endpoint inventory

**Architecture**

```
Browser ──► Next.js 16 (App Router, Server Components, cacheComponents)
              │  server-side fetch only (API_BASE_URL is a server-only env var)
              ▼
            Django 5.2 + DRF  ──►  SQLite (dev) / PostgreSQL (if POSTGRES_DB set)
              ▲   │
              │   └─ on content save: POST {tags} → Next /api/revalidate (X-Revalidate-Secret)
            Staff ──► Django admin (session + CSRF auth)
```

- **Authentication:** The public API has none (`DEFAULT_AUTHENTICATION_CLASSES = []`, `AllowAny`). The admin uses Django session authentication with HttpOnly cookies, `Secure` when `DEBUG=False`, and CSRF protection.
- **Service-to-service trust:** One shared secret, `REVALIDATE_SECRET`, used in both directions: Django to Next (`X-Revalidate-Secret`) and Next to Django (`X-Frontend-Secret`, which unlocks trust in `X-Client-IP`).
- **Tokens in the browser:** None. There is no `localStorage` or `sessionStorage` use and no `NEXT_PUBLIC_*` secrets (only `NEXT_PUBLIC_SITE_URL`).

**Django REST API** (`backend/content/urls.py`, mounted at `/api/v1/`)

| Method | Path | Auth | Permission | Throttle | Data |
|--------|------|------|-----------|----------|------|
| GET | `/api/v1/hero/` | None | AllowAny | anon 600/min | Active hero slides |
| GET | `/api/v1/brochure/` | None | AllowAny | anon | Brochure URL (singleton pk=1) |
| GET | `/api/v1/gallery/` | None | AllowAny | anon | Active gallery photos |
| GET | `/api/v1/testimonials/` | None | AllowAny | anon | Active testimonials (name, quote, photo) |
| GET | `/api/v1/blog/` | None | AllowAny | anon | Active blog cards |
| GET | `/api/v1/blog/<slug>/` | None | AllowAny | anon | One active post incl. sanitized HTML |
| GET | `/api/v1/faqs/` | None | AllowAny | anon | Active FAQs |
| GET | `/api/v1/courses/[?type=]` | None | AllowAny | anon | Active courses (type filter allowlisted) |
| GET | `/api/v1/courses/<slug>/` | None | AllowAny | anon | One active course + highlights/modules/FAQs |
| POST | `/api/v1/enquiries/` | None (optional shared secret) | AllowAny | `EnquiryThrottle` 5/hour | **Creates `Enquiry` (PII: name, phone, email, message)** |
| * | `/<DJANGO_ADMIN_URL>` (default `admin/`) | Session | `is_staff` + model perms | **none** | All content + enquiry PII |
| GET | `/media/*` | None | n/a | n/a | Uploaded files (served by Django only when `DEBUG=True`) |

All list and detail views filter `is_active=True`. Serializers use explicit `fields` tuples (no `__all__`). The only writable serializer (`EnquiryCreateSerializer`) exposes only `name, phone, email, course, message, website`. `status` and `notes` cannot be written, so mass assignment is not possible. IDOR is not applicable (no per-user objects, and enquiries cannot be read through the API).

**Next.js server surface**

| Type | Path / name | Auth | Notes |
|------|-------------|------|-------|
| Route handler | `POST /api/revalidate` | Shared secret, constant-time compare | Only allowlisted cache tags |
| Server action | `sendEnquiry` (`src/lib/enquiry.ts`) | None (Next's built-in action origin check) | Proxies to `/api/v1/enquiries/` with secret + client IP |
| Pages | `/`, `/about`, `/contact`, `/gallery`, `/blog`, `/blog/[slug]`, `/courses/professional`, `/courses/short-term`, `/courses/[slug]`, `robots.txt`, `sitemap.xml` | Public | Server-rendered from the API with built-in fallback content |
| Middleware / proxy | none | n/a | No route protection is needed (no authenticated pages) |

---

## 4. Findings

### SEC-001: Enquiry rate limit bypass via spoofed `X-Forwarded-For`

- **Severity:** Medium | **Confidence:** High for the code paths. Exploitability through the Next.js path **needs verification** against the production proxy.
- **Affected files:**
  - `frontend/src/lib/enquiry.ts:50-59`
  - `backend/content/views.py:119-134`
  - `backend/capitus/settings.py:126-137` (no `NUM_PROXIES`)

**Description**

The enquiry endpoint is limited to 5 submissions per hour per visitor. Both ways of identifying the "visitor" trust a header the attacker controls:

1. **Through the Next.js server action.** The visitor IP is taken from the *leftmost* `X-Forwarded-For` entry. That entry is the value the client sent, unless a proxy in front overwrites the header (nginx's common `proxy_add_x_forwarded_for` *appends* to it). Next then forwards it to Django as `X-Client-IP` together with the shared secret, so Django trusts it fully.
2. **Directly against Django.** Requests without the secret fall back to DRF's `get_ident()`. With `NUM_PROXIES` unset, the installed DRF (`rest_framework/throttling.py:40`) returns `''.join(xff.split())`, which is the *entire raw* `X-Forwarded-For` string. Every request with a new header value gets a fresh bucket. The same applies to the global 600/min `anon` throttle.

There are two related problems:

- If no forwarding header is present, Next sends no secret. Django then throttles on the Next server's own IP, so **all visitors share one 5/hour bucket**, and five spam posts would block the contact form site-wide for an hour.
- An attacker can also set the header to a *victim's* IP and use up that victim's quota.

**Impact:** An attacker can submit unlimited enquiries. Fake leads (attacker-supplied names and phone numbers) flood the admin, waste staff time, can hide real leads, and grow the database. No data is exposed.

**Evidence**

```ts
// frontend/src/lib/enquiry.ts:51
const clientIp = (h.get("x-forwarded-for")?.split(",")[0] ?? h.get("x-real-ip") ?? "").trim();
```

```python
# backend/content/views.py:133-134
ident = request.headers.get("X-Client-IP", "").strip()[:64] if from_frontend(request) else ""
return self.cache_format % {"scope": self.scope, "ident": ident or self.get_ident(request)}
```

**Recommended fix**

1. Derive the client IP from a header that **your own edge proxy sets and overwrites**. Do not use the leftmost XFF entry.

   ```nginx
   # nginx in front of Next.js
   proxy_set_header X-Real-IP $remote_addr;
   proxy_set_header X-Forwarded-For $remote_addr;   # overwrite, don't append
   ```

   ```ts
   // enquiry.ts: prefer the proxy-set value; take the right-most XFF hop as a fallback
   const xff = h.get("x-forwarded-for")?.split(",").map((s) => s.trim()).filter(Boolean) ?? [];
   const clientIp = (h.get("x-real-ip") ?? xff.at(-1) ?? "").trim();
   ```

   On Vercel, use the platform's `x-real-ip` / `x-vercel-forwarded-for`, which Vercel sets itself.

2. Tell DRF how many proxies sit in front of Django, so it stops trusting the raw header:

   ```python
   REST_FRAMEWORK = {
       ...,
       "NUM_PROXIES": int(env("DJANGO_NUM_PROXIES", "1")),  # 0 if Django is not behind a proxy
   }
   ```

3. Firewall Django's API so only the Next.js server, and staff for `/admin/`, can reach it. Alternatively, reject `/api/v1/enquiries/` requests that do not carry the secret.
4. Add a second, IP-independent control: a per-phone-number limit (for example, at most 3 enquiries per phone per day, checked in the serializer), and optionally a CAPTCHA such as Cloudflare Turnstile or hCaptcha, verified server-side in `sendEnquiry`.

**References:** OWASP API4:2023 Unrestricted Resource Consumption; CWE-348 (Use of Less Trusted Source); CWE-770

---

### SEC-002: Django admin has no brute-force protection or MFA, and defaults to `/admin/`

- **Severity:** Medium | **Confidence:** High
- **Affected files:**
  - `backend/capitus/settings.py:123` (`ADMIN_URL` default `"admin/"`)
  - `backend/capitus/urls.py:6`
  - `backend/requirements.txt` (no lockout or MFA package)
  - `backend/.env.example:6`

**Description**

The Django admin is the only authenticated interface. It holds all `Enquiry` records, which are personal data: name, phone, email and message. DRF throttles do not apply to the admin login view, and no lockout package (for example `django-axes`) or second factor is configured. Password validators require 12+ characters, which helps. Still, an attacker can try passwords at network speed, and credential-stuffing a reused staff password succeeds silently. The admin path is configurable, but it falls back to the well-known `/admin/` if production forgets to set `DJANGO_ADMIN_URL`.

**Impact:** A compromised staff account exposes every enquiry (PII) and allows site defacement, including blog content and the brochure link and file.

**Evidence**

```python
# backend/capitus/settings.py:123
ADMIN_URL = env("DJANGO_ADMIN_URL", "admin/").strip("/") + "/"
```

**Recommended fix**

```python
# requirements: django-axes, django-otp (or django-two-factor-auth)
INSTALLED_APPS += ["axes"]
MIDDLEWARE += ["axes.middleware.AxesMiddleware"]          # last
AUTHENTICATION_BACKENDS = ["axes.backends.AxesStandaloneBackend",
                           "django.contrib.auth.backends.ModelBackend"]
AXES_FAILURE_LIMIT = 5
AXES_COOLOFF_TIME = 1          # hours
AXES_LOCKOUT_PARAMETERS = [["username", "ip_address"]]
AXES_IPWARE_PROXY_COUNT = 1    # match your proxy setup (see SEC-001)
```

Also:

- Require `DJANGO_ADMIN_URL` in production. Fail on startup if `not DEBUG and ADMIN_URL == "admin/"`.
- Enable TOTP MFA for all staff (`django-otp` with `OTPAdminSite`).
- Optionally restrict the admin path to office or VPN IPs at the proxy.

**References:** OWASP A07:2021 Identification and Authentication Failures; CWE-307

---

### SEC-003: No HTTP security headers on the Next.js site

- **Severity:** Low | **Confidence:** High for the app code. **Needs verification** whether the production proxy adds these headers.
- **Affected file:** `frontend/next.config.ts:17-57` (no `headers()` and no `poweredByHeader: false`). There is no `middleware.ts` / `proxy.ts`.

**Description**

The public site sends no Content-Security-Policy, `frame-ancestors` / `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` or HSTS, and it advertises `X-Powered-By: Next.js`. (Django sets its own headers, but those only cover API and admin responses.)

The site renders admin-authored HTML with `dangerouslySetInnerHTML` (`src/components/blog/ArticleBody.tsx:10`). It is sanitized server-side, but a CSP is the defense-in-depth layer if a sanitizer bug or a compromised admin account ever injects script. Without `frame-ancestors`, the enquiry form can be framed for clickjacking (low impact).

**Recommended fix** (start with CSP in report-only mode, because Next inline scripts need `'unsafe-inline'` or nonces):

```ts
// next.config.ts
const securityHeaders = [
  { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Content-Security-Policy-Report-Only", value:
    "default-src 'self'; img-src 'self' data: https:; script-src 'self' 'unsafe-inline'; " +
    "style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'" },
];
const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() { return [{ source: "/:path*", headers: securityHeaders }]; },
  ...
};
```

**References:** OWASP A05:2021 Security Misconfiguration; CWE-693; CWE-1021

---

### SEC-004: SVG uploads allowed by `django-admin-interface` (stored XSS on the media origin)

- **Severity:** Low | **Confidence:** Medium. **Needs verification** of how `/media/` is served in production.
- **Affected files:**
  - Third-party `admin_interface/models.py:65-75, 98-108` (logo and favicon `FileField`s allow `svg`), enabled by `backend/capitus/settings.py:43`
  - Uploads land in `backend/media/admin-interface/`

**Description**

The app's own models correctly restrict images to `jpg/jpeg/png/webp` (`backend/content/models.py:12`). The admin theme package, however, accepts `.svg` for the logo and favicon. An SVG can contain `<script>`. If `/media/` is served from the **same origin as the admin**, opening the uploaded file directly runs script with the admin's origin. That script can make CSRF-valid admin requests, for example to create a superuser.

**Impact:** A staff user who has only the "change theme" permission can escalate to full admin. A stolen low-privilege staff account can do the same. The issue requires an authenticated staff upload, hence Low severity.

**Recommended fix** (any one of these):

- Serve `/media/` from a separate cookieless domain (for example `media.example.com`).
- At the web server, send `Content-Security-Policy: default-src 'none'; sandbox` and `Content-Disposition: attachment` for `*.svg` under `/media/`.
- Grant the `admin_interface.change_theme` permission to superusers only.

```nginx
location /media/ {
    add_header X-Content-Type-Options nosniff always;
    add_header Content-Security-Policy "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; sandbox" always;
    location ~* \.svg$ { add_header Content-Disposition "attachment" always; }
}
```

**References:** OWASP A03:2021 Injection; CWE-79; CWE-434

---

### SEC-005: Throttle state stored in per-process local memory

- **Severity:** Low | **Confidence:** High
- **Affected file:** `backend/capitus/settings.py` (no `CACHES` setting, so Django uses `LocMemCache`)

**Description**

DRF throttles store their counters in the default cache. Without a `CACHES` setting, that is an in-process `LocMemCache`. With N gunicorn workers, each worker counts separately, so the effective enquiry limit becomes N × 5/hour. All counters also reset on every restart or deploy.

**Recommended fix**

```python
CACHES = {"default": {"BACKEND": "django.core.cache.backends.redis.RedisCache",
                      "LOCATION": env("REDIS_URL", "redis://127.0.0.1:6379/1")}}
# or, with no Redis: django.core.cache.backends.db.DatabaseCache (+ `manage.py createcachetable`)
```

**References:** OWASP API4:2023; CWE-770

---

### SEC-006: Route slug interpolated unencoded into backend API path

- **Severity:** Low | **Confidence:** Medium
- **Affected files:**
  - `frontend/src/lib/cms.ts:244` (`` apiGet(`blog/${slug}/`) ``)
  - `frontend/src/lib/cms.ts:407` (`` apiGet(`courses/${slug}/`) ``)
  - `frontend/src/lib/api.ts:14`

**Description**

The `[slug]` URL parameter from `/blog/[slug]` and `/courses/[slug]` is placed into the server-side fetch URL without validation or encoding. A decoded slug such as `../hero` changes the path the Next server requests from Django (`/api/v1/blog/../hero/` normalizes to `/api/v1/hero/`). Because the API base is fixed, the API is GET-only and every endpoint is public, the practical impact is limited: odd responses and arbitrary-slug cache entries that inflate the Next cache. Still, it is a server-side request built from untrusted input.

**Recommended fix**

```ts
const SLUG_RE = /^[a-z0-9-]{1,120}$/;
if (!SLUG_RE.test(slug)) return null;   // → notFound()
const p = await apiGet<ApiBlogPostDetail>(`blog/${encodeURIComponent(slug)}/`);
```

Also consider `export const dynamicParams = false` (or a 404 for unknown slugs) together with `generateStaticParams`, so random slugs do not create cache entries.

**References:** CWE-20; CWE-918 (constrained SSRF / path manipulation)

---

### SEC-007: One shared secret used for two different trust relationships

- **Severity:** Low | **Confidence:** High
- **Affected files:**
  - `backend/capitus/settings.py:139-142`
  - `backend/content/revalidate.py:20`
  - `backend/content/views.py:119-123`
  - `frontend/src/lib/enquiry.ts:21`
  - `frontend/src/app/api/revalidate/route.ts:10-16`

**Description**

`REVALIDATE_SECRET` authenticates both "Django → Next: purge cache" and "Next → Django: trust my `X-Client-IP`". A leak in either direction, for example through proxy logs that record request headers, compromises both. Both comparisons are constant-time, which is good. (The current dev secret is 43 characters, prefix `Si6p…`, REDACTED; that length is adequate.)

**Recommended fix:** Split the secret into `REVALIDATE_SECRET` (Django → Next) and `FRONTEND_API_SECRET` (Next → Django), generate each with `python -c "import secrets;print(secrets.token_urlsafe(48))"`, and make sure proxies do not log `X-Revalidate-Secret` or `X-Frontend-Secret`.

**References:** CWE-323 / CWE-1391 (key reuse); OWASP A02:2021

---

### Informational

| ID | Item | Location |
|----|------|----------|
| INFO-01 | `SECURE_HSTS_PRELOAD` is not set (deploy-check `W021`). Set it to `True` once every subdomain is HTTPS-only, then submit to hstspreload.org. | `backend/capitus/settings.py:155-156` |
| INFO-02 | `SECURE_PROXY_SSL_HEADER` trusts `X-Forwarded-Proto` whenever `DEBUG=False`. The production proxy **must** set or overwrite this header. If Django is reachable directly, a client could spoof it to suppress the HTTPS redirect. Needs verification. | `backend/capitus/settings.py:151` |
| INFO-03 | `security.W019` is silenced because `X_FRAME_OPTIONS = "SAMEORIGIN"` (needed for admin popups). This is acceptable, and the reasoning is documented in the code. | `backend/capitus/settings.py:146-148` |
| INFO-04 | The `/media/` serving configuration is not in the repo. Make sure the web server does not execute anything under `/media/`, sends `nosniff`, and does not list directories. Brochure PDFs are validated by extension only (staff-uploaded). | `backend/capitus/urls.py:9-10` |
| INFO-05 | Sanitized blog links may keep a `target` attribute without `rel=noopener` (`link_rel=None` in the prose-editor config). Modern browsers apply `noopener` to `target=_blank` by default, so the risk is negligible. | `backend/content/models.py:422` |
| INFO-06 | `frontend/.gitignore` pattern `.env*` also ignores `frontend/.env.example`, so new developers don't get the template. Add `!.env.example`. Conversely, `backend/.gitignore` ignores only `.env`. Add `.env.*` and `!.env.example` to cover `.env.production` and similar files. | `frontend/.gitignore`, `backend/.gitignore` |
| INFO-07 | Enquiry PII has no retention policy or deletion routine. Consider auto-purging closed enquiries after N months (data-protection hygiene, for example India's DPDP Act). | `backend/content/models.py:290-315` |
| INFO-08 | The PostgreSQL password defaults to an empty string, and the database falls back to SQLite if `POSTGRES_DB` is unset. Fail fast in production instead of silently using SQLite. | `backend/capitus/settings.py:86-99` |

---

## 5. Dependency vulnerabilities

**npm (`npm audit`, frontend):** 0 known vulnerabilities across the full tree.

| Package | Installed | CVE | Severity | Fixed in |
|---------|-----------|-----|----------|----------|
| next | 16.5.1 | none reported by `npm audit`. The middleware-bypass CVE-2025-29927 affects < 15.2.3, and no middleware is used. | n/a | n/a |
| react / react-dom | 19.3.1 | none reported | n/a | n/a |

**Python (backend):** `pip-audit` and `safety` are **not installed**, so no automated CVE lookup was performed. The pinned versions are current releases (Django 5.2.20 LTS, DRF 3.18.3, Pillow 13.0.0, nh3 0.3.8, sqlparse 0.6.1), and none is known to be vulnerable as of this audit. **Needs verification:** run `pip-audit -r backend/requirements.txt` in the project venv or in CI.

| Package | Installed | CVE | Severity | Fixed in |
|---------|-----------|-----|----------|----------|
| (not machine-checked) | see `backend/requirements.txt` | n/a | n/a | n/a |

---

## 6. Positive observations

- **Secrets:** All secrets come from the environment. Django refuses to start with a short or `django-insecure` key when `DEBUG=False` (`settings.py:35-36`). `DEBUG` defaults to `False`. No secrets appear anywhere in git history. `.env`, `db.sqlite3` and `media/` are git-ignored.
- **API design:** The public API is read-only, renders JSON only (the browsable API is disabled), parses JSON only, uses no authentication classes (so no session/CSRF confusion), and filters every view by `is_active`.
- **Serializers:** Explicit field lists everywhere and no `__all__`. The enquiry serializer cannot write `status` or `notes`. `course` must be an *active* course slug. Phone and name are validated, and lengths are bounded by model `max_length`. There is a honeypot field.
- **XSS:** Blog HTML is sanitized with **nh3** against an allowlist derived from the editor config, on every `save()` (`models.py:475-479`), not only in the admin form, and a test covers it. Link protocols are restricted to http/https/mailto/tel. JSON-LD is serialized with `<` escaped (`jsonld.ts:5-7`). React escapes all other output, and admin `format_html` calls escape URLs.
- **Uploads:** Content images are extension-allowlisted (no SVG), Pillow-verified by `ImageField`, limited to 5 MB, and limited to 6 MB per request body. Orphaned files are deleted.
- **Injection:** No raw SQL, `.extra()`, `eval`, `pickle`, `yaml.load`, `subprocess` or `os.system` anywhere. The only outbound request (`revalidate.py`) goes to a URL from settings, with a timeout, in a background thread.
- **Next.js:** The backend URL and secret are server-only, not exposed to the client. The revalidate webhook uses a constant-time secret comparison and allowlists tags. `next/image` `remotePatterns` is pinned to the API host and `/media/**`, and `dangerouslyAllowLocalIP` is enabled only for localhost (SSRF-aware). External links use `rel="noreferrer"`. Error logs exclude PII and stack traces.
- **Django production settings:** Secure session and CSRF cookies, HSTS (1 year, subdomains), SSL redirect, nosniff, Referrer-Policy, 12-character password minimum, and a configurable admin path. `check --deploy` is nearly clean.

---

## 7. Remediation roadmap

**Fix now (before or at launch)**
- [ ] SEC-001: Set `NUM_PROXIES`, derive the client IP from a proxy-overwritten header, and firewall Django's API to the Next server.
- [ ] SEC-002: Add `django-axes`, set a non-default `DJANGO_ADMIN_URL` in production and enforce it at startup.
- [ ] INFO-02: Confirm the proxy sets `X-Forwarded-Proto` and `X-Forwarded-For` (overwrite, not append).

**This sprint**
- [ ] SEC-003: Add security headers in `next.config.ts` and roll out CSP in report-only mode first.
- [ ] SEC-005: Configure a shared cache (Redis or database cache) for throttles.
- [ ] SEC-002: Add TOTP MFA for staff accounts.
- [ ] SEC-004: Serve media with a sandbox CSP, or from a separate domain.

**Backlog**
- [ ] SEC-006: Validate and encode route slugs; set `dynamicParams = false`.
- [ ] SEC-007: Split the shared secret into two.
- [ ] SEC-001 (extra): Per-phone enquiry limit and an optional CAPTCHA.
- [ ] INFO-01, INFO-06, INFO-07, INFO-08.

---

## 8. Recommended next steps

1. **Commit the proxy config** (nginx, or equivalent) to the repo, so header handling, media serving and TLS can be reviewed. Several findings depend on it.
2. **Add security tooling to CI:** `pip-audit`, `bandit -r backend -x backend/.venv`, `npm audit --omit=dev`, `semgrep --config p/django --config p/nextjs`, and `gitleaks detect`. Enable Dependabot or Renovate for both `requirements.txt` and `package.json`.
3. **Penetration-test a staging deployment**, focusing on enquiry abuse (header spoofing), admin login brute force, and media handling. Check the headers with securityheaders.com and Mozilla Observatory against staging.
4. **Monitoring:** Alert on spikes in enquiry volume and on failed admin logins (django-axes logs them). Forward Django `WARNING`+ logs to a central log store.
5. **Run `python manage.py check --deploy` in CI** with production-like env vars, so settings regressions fail the build.
