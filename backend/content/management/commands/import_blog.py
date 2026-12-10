"""Add the articles published on the old capitus.in blog as Blog posts (text, dates and featured images).

    python manage.py import_blog                        # images from ../frontend/public/images/blog
    python manage.py import_blog --images <folder>

The articles are in data/blog_posts.json, as HTML for the article editor. Wording is unchanged from capitus.in;
only obvious missing spaces were fixed, and one table that was a picture is typed out as a table.

Safe to re-run: an article whose web address (slug) already exists is skipped, so edits and deletions made in
the admin are kept (a deleted article comes back only if you run the command again).
"""

import json
from datetime import date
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
    help = "Add the capitus.in blog articles as Blog posts (skips web addresses that already exist)."

    def add_arguments(self, parser):
        parser.add_argument("--images", type=Path, default=DEFAULT_IMAGES, help="Folder with the featured images.")

    def handle(self, *args, images: Path, **options):
        posts = json.loads(DATA.read_text(encoding="utf-8"))
        missing = [p["image"] for p in posts if not (images / p["image"]).is_file()]
        if missing:
            raise CommandError(f"Featured images not found in {images}: {', '.join(missing)}")

        existing = set(BlogPost.objects.values_list("slug", flat=True))
        added = 0
        with transaction.atomic():
            for p in posts:
                if p["slug"] in existing:
                    continue
                obj = BlogPost(
                    title=p["title"],
                    slug=p["slug"],
                    topic=p["topic"],
                    excerpt=p["excerpt"],
                    body=p["body"],
                    published_at=date.fromisoformat(p["published"]),
                )
                with (images / p["image"]).open("rb") as fh:
                    obj.image.save(p["image"], File(fh), save=False)
                obj.full_clean()
                obj.save()
                added += 1
        if added:
            revalidate_now(["blog"])  # synchronously: a command exits before a background refresh would run
        self.stdout.write(self.style.SUCCESS(f"Blog posts added: {added}"))
