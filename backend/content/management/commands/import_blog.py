"""Add the articles published on the old capitus.in blog as Blog posts (text, dates and featured images).

    python manage.py import_blog                        # images from ../frontend/public/images/blog
    python manage.py import_blog --images <folder>

The articles are in data/blog_posts.json, as HTML for the article editor. Wording is unchanged from capitus.in;
only obvious missing spaces were fixed, and one table that was a picture is typed out as a table.

Safe to re-run: for an article whose web address (slug) already exists, only empty search (SEO) fields are filled in,
and the "last changed" date is corrected while the text is still as imported. Edits made in the admin are kept (a deleted
article comes back only if you run the command again).
"""

import json
from datetime import date, datetime
from pathlib import Path

from django.conf import settings
from django.core.files import File
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from content.models import BlogPost
from content.revalidate import revalidate_now

DATA = Path(__file__).resolve().parent / "data" / "blog_posts.json"
DEFAULT_IMAGES = Path(settings.BASE_DIR).parent / "frontend" / "public" / "images" / "blog"


class Command(BaseCommand):
    help = "Add the capitus.in blog articles as Blog posts (never overwrites edits made in the admin)."

    def add_arguments(self, parser):
        parser.add_argument("--images", type=Path, default=DEFAULT_IMAGES, help="Folder with the featured images.")

    def handle(self, *args, images: Path, **options):
        posts = json.loads(DATA.read_text(encoding="utf-8"))
        missing = [p["image"] for p in posts if not (images / p["image"]).is_file()]
        if missing:
            raise CommandError(f"Featured images not found in {images}: {', '.join(missing)}")

        existing = {p.slug: p for p in BlogPost.objects.all()}
        added = updated = 0
        with transaction.atomic():
            for p in posts:
                if p["slug"] in existing:
                    updated += self.complete(existing[p["slug"]], p)
                    continue
                obj = BlogPost(
                    title=p["title"],
                    slug=p["slug"],
                    topic=p["topic"],
                    excerpt=p["excerpt"],
                    body=p["body"],
                    published_at=date.fromisoformat(p["published"]),
                    seo_title=p["seo_title"],
                    seo_description=p["seo_description"],
                )
                with (images / p["image"]).open("rb") as fh:
                    obj.image.save(p["image"], File(fh), save=False)
                obj.full_clean()
                obj.save()
                # the date Google sees as "last changed" is the article's own, not the day it was imported
                BlogPost.objects.filter(pk=obj.pk).update(updated_at=datetime.fromisoformat(p["modified"]))
                added += 1
        if added or updated:
            revalidate_now(["blog"])  # synchronously: a command exits before a background refresh would run
        self.stdout.write(self.style.SUCCESS(f"Blog posts added: {added}, completed: {updated}"))

    @staticmethod
    def complete(post: BlogPost, data: dict) -> int:
        """Fill the empty SEO fields of an article imported earlier. Returns 1 if anything changed."""
        changes = {f: data[f] for f in ("seo_title", "seo_description") if not getattr(post, f)}
        modified = datetime.fromisoformat(data["modified"])
        # the text is still as imported, so its "last changed" date is the import day, not a real change
        body = BlogPost._meta.get_field("body").sanitize(data["body"])
        unchanged = (post.title, post.excerpt, post.body) == (data["title"], data["excerpt"], body)
        if unchanged and post.updated_at > modified:
            changes["updated_at"] = modified
        # update(), not save(): filling in search text is not a change to the article itself
        return BlogPost.objects.filter(pk=post.pk).update(**changes) if changes else 0
