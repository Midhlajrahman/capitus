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
| `GET /api/v1/results/` | Key figures: `{ "students", "success_rate" }` | `results` |
| `GET /api/v1/courses/` | Active courses: professional first, then short-term, each by `order`. Optional `?type=professional` or `?type=short_term` | `courses` |
| `GET /api/v1/courses/<slug>/` | One active course with its page content (overview, facts, highlights, syllabus, FAQs); 404 if hidden or unknown | `courses` |
| `GET /api/v1/seo/` | SEO of the fixed pages: `{ "page", "title", "description", "image" }` | `seo` |
| `GET /api/v1/blog/` | Active blog posts, newest first: card fields (no article text) | `blog` |
| `GET /api/v1/blog/<slug>/` | One active post with its article (`body`, cleaned HTML) and SEO fields; 404 if hidden or unknown | `blog` |
| `GET /api/v1/faqs/` | Active site-wide FAQs (by `order`): `{ "id", "question", "answer" }` | `faqs` |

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

- The website shows uploaded files at its own address (`https://<site>/media/...`, passed on to this backend), so
  the backend itself does not need a public address for images.
- If this backend is down, the live website keeps serving the last good copy of every page (for up to 30 days).
  A production build of the website needs this backend running.

- `DJANGO_DEBUG=false`, long random `DJANGO_SECRET_KEY`, real `DJANGO_ALLOWED_HOSTS`, a non-obvious
  `DJANGO_ADMIN_URL`, HTTPS. Use PostgreSQL (`POSTGRES_*` variables).
- Serve `/media/` and `/static/` (`collectstatic`) from the web server; Django serves media only in DEBUG.

## Enquiries

The enquiry forms on each course page and on the Contact page post to `POST /api/v1/enquiries/` (via a Next.js server action).
On the Contact page the course is optional; enquiries without one show as **General enquiry** in the admin.
Enquiries appear in the admin under **Enquiries**; staff can update the status and add notes.
Limits: `API_ENQUIRY_RATE` per visitor (default `5/hour`); a hidden spam-trap field silently drops bot posts.

## Page SEO

The Google title, description and sharing image of the fixed pages (Home, About, both course lists, Insights, Campus
life, Contact) are edited in the admin under **Page SEO**. The title is used exactly as written. A page without its own
sharing image uses the Home page's. Courses and blog posts have their own "Search engines" fields instead.

## Hero banners

Home page slides are managed under **Hero banners**. Photo sizes:

- **Background image** (desktop and tablet): 2400 × 1350 px, 16:9 landscape, at least 1920 px wide.
- **Phone image** (optional): 1080 × 1350 px, 4:5 portrait, shown on screens under 640 px wide. Empty = the
  desktop photo, cropped.

Keep the people in the middle or upper part of the photo: the headline covers the bottom left.

## Instagram reels

The "Capitus in reels" section on the home page is managed under **Instagram reels**: the reel's link (on Instagram:
⋯ → Copy link) and a cover picture of 1080 × 1920 px (9:16), plus an optional caption. Instagram does not let a
website list an account's reels without a Meta developer app, so each reel is added by hand. The site shows the
covers and plays a reel with Instagram's player only when a visitor taps it. With no active reels the section is
hidden. API: `GET /api/v1/reels/` (cache tag `reels`).

## Campus life gallery

Photos for the "Campus life" section (home and About pages) are managed in the admin under **Gallery**:
caption, photo, photo description (alt text, required) and display order. The first six active photos fill
the mosaic. Saving refreshes the website (cache tag `gallery`). If no active photos exist, the website shows
its built-in sample photos.

## Testimonials

Student reviews ("What our students say", home and About pages) are managed in the admin under
**Testimonials**: name, designation (e.g. "Student"), review, optional headline, the student's own star rating and photo.
Publish only real reviews, with consent. To load the reviews published on capitus.in (with photos):

    .\.venv\Scripts\python.exe manage.py import_testimonials

It skips names that already exist, so admin edits are kept. If no active reviews exist, the website shows
its built-in copy of those reviews.

## FAQs

The site-wide FAQ section (home, contact and course listing pages) is managed in the admin under **FAQs**:
question, answer, order and "active". Untick "active" to hide a question; with none active the section is
hidden. Questions about a single course are edited on that course instead. The six questions the site
showed before were loaded as a starting point: they are drafts, so check them for accuracy.

## Blog

Articles are managed in the admin under **Blog posts**: title, web address, topic, date, excerpt, featured
image, the article itself and optional SEO fields. Each one has its own page at `/blog/<web address>`; the
newest three are also shown on the home page. The article is written in a rich-text editor
(headings, bold, italic, lists, links, quotes and tables). Its HTML is cleaned on every save: only that
formatting is kept, so scripts, styles and pasted page code are removed and the website can show it safely.

To load the seven articles from the old capitus.in blog (with their featured images):

    .\.venv\Scripts\python.exe manage.py import_blog

For articles that already exist it only fills empty search (SEO) fields, and restores the original "last changed" date
while the text is still as imported, so admin edits are kept. All old capitus.in addresses (pages, courses and
articles, e.g. `/cma-vs-acca-comparison-guide/`) redirect to their new pages (see `LEGACY_PAGES` in
`frontend/next.config.ts`).

Course pages with fewer than 60 words of course text are kept out of Google (noindex, and left out of the sitemap)
until their content is filled in.
