"""Load the real Capitus photos from the 2025 brochure into the "Campus life" Gallery.

    python manage.py import_gallery                    # photos from ../frontend/public/images/campus
    python manage.py import_gallery --photos <folder>
    python manage.py import_gallery --keep-others      # don't hide the photos already in the gallery

Safe to re-run: a photo whose title already exists is skipped, so edits made in the admin are kept.
By default every other gallery photo (e.g. the stock placeholders) is set inactive — hidden, not
deleted, so it can be switched back on in the admin.
"""

from pathlib import Path

from django.conf import settings
from django.core.files import File
from django.core.management.base import BaseCommand
from django.db import transaction

from content.models import Gallery
from content.revalidate import revalidate_now

DEFAULT_PHOTOS = Path(settings.BASE_DIR).parent / "frontend" / "public" / "images" / "campus"

# Shown in this order; the first six fill the home / About mosaic.
PHOTOS = [
    ("Convocation & Freshers Day", "convocation-freshers-day.webp", "Students and faculty at the Capitus Convocation and Freshers Day"),
    ("Practical lab", "practical-lab.webp", "The computer practical lab at Capitus, Calicut"),
    ("Food fest", "food-fest.webp", "Capitus students running a stall at the college food fest"),
    ("Onam celebration", "onam-celebration.webp", "Capitus students in traditional dress celebrating Onam"),
    ("Graduation", "graduation-ceremony.webp", "Capitus graduates in gowns at the convocation ceremony"),
    ("Celebrations", "student-celebration.webp", "Capitus students and faculty at a campus celebration"),
    ("Our students", "students.webp", "Capitus students together in a classroom"),
    ("Recognition", "recognition.webp", "A Capitus student receiving a certificate from the management team"),
    ("Student events", "student-events.webp", "Capitus students at a decorated campus event"),
    ("Parents meet", "parents-meet.webp", "Parents attending a meeting at Capitus"),
    ("Award ceremony", "award-ceremony.webp", "A Capitus student receiving an award at the convocation"),
]


class Command(BaseCommand):
    help = "Add the brochure's Capitus photos to the Campus life gallery."

    def add_arguments(self, parser):
        parser.add_argument("--photos", type=Path, default=DEFAULT_PHOTOS, help="Folder holding the photo files.")
        parser.add_argument("--keep-others", action="store_true", help="Leave the other gallery photos visible.")

    @transaction.atomic
    def handle(self, *args, photos: Path, keep_others: bool, **options):
        titles = [t for t, _, _ in PHOTOS]
        added = 0
        for order, (title, filename, alt) in enumerate(PHOTOS, start=1):
            if Gallery.objects.filter(title=title).exists():
                self.stdout.write(f"skip  {title} (already in the gallery)")
                continue
            path = photos / filename
            if not path.exists():
                self.stderr.write(f"missing {path}")
                continue
            item = Gallery(title=title, image_alt=alt, order=order)
            with path.open("rb") as fh:
                item.image.save(filename, File(fh), save=False)
            item.save()
            added += 1
            self.stdout.write(f"added {title}")

        hidden = 0
        if not keep_others:
            hidden = Gallery.objects.exclude(title__in=titles).filter(is_active=True).update(is_active=False)

        transaction.on_commit(lambda: revalidate_now(["gallery"]))
        self.stdout.write(self.style.SUCCESS(f"{added} photo(s) added, {hidden} other photo(s) hidden."))
