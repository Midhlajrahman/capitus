# Capitus backend (Django + REST API)

Content API for the Next.js site in `../frontend`. Staff edit website sections in the Django admin; the
site reads them from a read-only JSON API and refreshes instantly after each save.

## Run locally (Windows)

```powershell
cd backend
py -3.12 -m venv .venv                      # first time only
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
copy .env.example .env                      # first time only, then set DJANGO_SECRET_KEY and REVALIDATE_SECRET
.\.venv\Scripts\python.exe manage.py migrate
.\.venv\Scripts\python.exe manage.py createsuperuser   # first time only
.\.venv\Scripts\python.exe manage.py runserver 127.0.0.1:8000
```

- Admin: http://127.0.0.1:8000/admin/ (path set by `DJANGO_ADMIN_URL`)
- API: http://127.0.0.1:8000/api/v1/

The frontend needs `API_BASE_URL=http://127.0.0.1:8000` and the same `REVALIDATE_SECRET` in
`frontend/.env.local`. If the backend is not running, the site shows its built-in default content.

Tests: `.\.venv\Scripts\python.exe manage.py test`

## Courses

Courses come only from this backend: the website has no built-in copy. Each course has its own page at
`/courses/<slug>`, filled from the **Course page** fields and the Highlights / Syllabus / FAQs lists on the course;
empty fields are simply not shown. Each course has a **type**: *Professional course* (CA, ACCA…, shown in "Our courses") or *Short-term course*
(shown in the short-term section, filtered by **Course categories**). To load the courses currently on
the website as a starting point, run once (re-running never overwrites admin edits):

    .\.venv\Scripts\python.exe manage.py import_courses

Then fill the course pages (about text, highlights, syllabus, eligibility, FAQs, SEO) with the content from
capitus.in. It only fills fields and lists that are still empty; add `--overwrite` to replace them:

    .\.venv\Scripts\python.exe manage.py import_course_details

## Admin look

The admin uses [django-admin-interface](https://github.com/fabiocaccamo/django-admin-interface). `migrate`
creates an active **Capitus** theme (site colours, logo and favicon from `content/assets/`). To change colours,
logo or layout options, go to **Admin Interface → Themes** in the admin; no code changes are needed.

## API (v1, read-only, JSON)

| Endpoint            | Returns                                                     | Cache tag |
| ------------------- | ----------------------------------------------------------- | --------- |
| `GET /api/v1/hero/` | List of active hero slides (ordered by `order`, then `id`) | `hero`    |
| `GET /api/v1/courses/` | Active courses: professional first, then short-term, each by `order`. Optional `?type=professional` or `?type=short_term` | `courses` |
| `GET /api/v1/courses/<slug>/` | One active course with its page content (overview, facts, highlights, syllabus, FAQs); 404 if hidden or unknown | `courses` |

Images are returned as `{ "url", "width", "height" }` (absolute URL) or `null`.

## How instant updates work

Saving a section in the admin POSTs `{"tags": [...]}` to `FRONTEND_REVALIDATE_URL`
(`/api/revalidate` on the Next.js site) with the `X-Revalidate-Secret` header. The site then serves fresh
content on the next request. The call runs in the background and never blocks or breaks saving.

## Adding a section

1. Model in `content/models.py` subclassing `BaseModel` (gives `is_active`, `created_at`, `updated_at`, and
   automatic image cleanup + frontend revalidation on save/delete) and set `revalidate_tags`.
   No built-in default content: staff enter it in the admin.
2. Register it in `content/admin.py`.
3. Serializer + view + URL; `makemigrations`; tests.
4. Frontend: loader in `src/lib/cms.ts` (with `cacheTag`) and add the tag to `CACHE_TAGS`.

## Production notes

- `DJANGO_DEBUG=false`, long random `DJANGO_SECRET_KEY`, real `DJANGO_ALLOWED_HOSTS`, a non-obvious
  `DJANGO_ADMIN_URL`, HTTPS. Use PostgreSQL (`POSTGRES_*` variables).
- Serve `/media/` and `/static/` (`collectstatic`) from the web server; Django serves media only in DEBUG.

## Course enquiries

The enquiry form on each course page posts to `POST /api/v1/enquiries/` (via a Next.js server action).
Enquiries appear in the admin under **Enquiries**; staff can update the status and add notes.
Limits: `API_ENQUIRY_RATE` per visitor (default `5/hour`); a hidden spam-trap field silently drops bot posts.
