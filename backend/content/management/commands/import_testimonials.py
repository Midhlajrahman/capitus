"""Add the student reviews published on capitus.in (with their photos) as Testimonials.

    python manage.py import_testimonials                       # photos from ../frontend/public/images/students
    python manage.py import_testimonials --photos <folder>

Safe to re-run: a review whose student name already exists is skipped, so edits and deletions made in the
admin are kept (a deleted review comes back only if you run the command again). Texts are verbatim.
"""

from pathlib import Path

from django.conf import settings
from django.core.files import File
from django.core.management.base import BaseCommand
from django.db import transaction

from content.models import Testimonial
from content.revalidate import revalidate_now

DEFAULT_PHOTOS = Path(settings.BASE_DIR).parent / "frontend" / "public" / "images" / "students"

TESTIMONIALS = [
    {
        "name": "Nihal T",
        "designation": "Student",
        "photo": "nihal-t.webp",
        "quote": (
            "The study materials and online resources offered by capitus are outstanding. From detailed notes to practice exams, everything is designed to help students succeed on their CMA exams."
        ),
    },
    {
        "name": "Nashath",
        "designation": "Student",
        "photo": "nashath.webp",
        "quote": (
            "I can confidently say this CMA coaching center stands out from all other institute in providing quality education. The workshop system is very helpful, and the classes are well-structured. They focus on conceptual clarity and exam-oriented preparation. Highly recommended for CMA aspirants!- “The best CMA institute”"
        ),
    },
    {
        "name": "Habeer Hussain",
        "designation": "Student",
        "photo": "habeer-hussain.webp",
        "quote": (
            "The CMA USA institution provides an exceptionally well-structured curriculum that is both comprehensive and easy to follow. The course material is up-to-date and relevant, making it a perfect fit for anyone aiming for a global career in management accounting."
        ),
    },
    {
        "name": "Vaheeda Sulfi",
        "designation": "Student",
        "photo": "vaheeda-sulfi.webp",
        "quote": (
            "One of the best institute for cma studies in calicut , Their teaching method and their mentorship will help us to get conceptual clarity and it will help us to attend the exam confidently"
        ),
    },
    {
        "name": "Farseena K",
        "designation": "Student",
        "photo": "farseena-k.webp",
        "quote": (
            "In my personal opinion…. capitus is the best institution… capitus The knowledge Hub provides the best quality class with experienced friendly facilities….it is a best choice for those who pursuing CMA or looking forward to.. Capitus is a comfort zone that provides the best to students with all facilities. I Am so proud as an student."
        ),
    },
    {
        "name": "sreelakshmi BV",
        "designation": "Student",
        "photo": "sreelakshmi-bv.webp",
        "quote": (
            "There was a lot of tension when choosing to study a difficult course like CMA. I decided to join Capitus based on the knowledge I heard about it. Now I feel that it was a good decision taken in life. Especially if we talk about the faculties there, the classes are taken in such a way that you don’t feel that you are taking such a tough course."
        ),
    },
    {
        "name": "Abija Jishu",
        "designation": "Student",
        "photo": "abija-jishu.webp",
        "quote": (
            "Capitus institution is very good. There are faculties that support learning in a good way. Working, homework and exams are very helpful. There are teachers there who understand all the difficulties of children."
        ),
    },
    {
        "name": "Muhammed Ramshad Ck",
        "designation": "Student",
        "photo": "muhammed-ramshad-ck.webp",
        "quote": (
            "In my personal opinion..Capitus is the best institution in calicut with lowest coaching fee and Best classes…Their Faculty pool is very muchhh🩶💯 am so proud as an student"
        ),
    },
    {
        "name": "Sandra vs",
        "designation": "Student",
        "photo": "sandra-vs.webp",
        "quote": (
            "The faculties in Capitus Institution are very friendly. Classes are taken very well here, everything is explained and understood. The facilities here are good."
        ),
    },
    {
        "name": "Liya Fathima",
        "designation": "Student",
        "photo": "liya-fathima.webp",
        "quote": (
            "First of all heartfully thankyou.. I hope the hands of capitus lead to me success Management and faculties are nice I am totally satisfied ☺️🤝"
        ),
    },
    {
        "name": "Aneesha Siddiq",
        "designation": "Student",
        "photo": "aneesha-siddiq.webp",
        "quote": (
            "The only institute in Kerala which sticks to its words and provides high quality classes and study sessions!!. Best at everything!!👍🏻 it is the authorized institution formed for CA &CMA with good faculty and staff support."
        ),
    },
    {
        "name": "Muzammil Mavoor",
        "designation": "Student",
        "photo": "muzammil-mavoor.webp",
        "quote": (
            "For better coching for CA, CMA and CS, best option in calicut which i suggest is capitus the knowledge hub They are superb in providing proper monitoring and the ambience. they are best to lead their students in to success❤️"
        ),
    },
]


class Command(BaseCommand):
    help = "Add the capitus.in student reviews as Testimonials (skips names that already exist)."

    def add_arguments(self, parser):
        parser.add_argument("--photos", type=Path, default=DEFAULT_PHOTOS, help="Folder with the student photos.")

    def handle(self, *args, photos: Path, **options):
        existing = {n.casefold() for n in Testimonial.objects.values_list("name", flat=True)}
        start = (Testimonial.objects.order_by("-order").values_list("order", flat=True).first() or 0) + 1
        added, missing_photos = 0, []
        with transaction.atomic():
            for i, t in enumerate(TESTIMONIALS):
                if t["name"].casefold() in existing:
                    continue
                obj = Testimonial(name=t["name"], designation=t["designation"], quote=t["quote"], order=start + i)
                path = photos / t["photo"]
                if path.is_file():
                    with path.open("rb") as fh:
                        obj.photo.save(t["photo"], File(fh), save=False)
                else:
                    missing_photos.append(t["photo"])
                obj.full_clean()
                obj.save()
                added += 1
        if added:
            revalidate_now(["testimonials"])  # synchronously: a command exits before a background refresh would run
        if missing_photos:
            self.stdout.write(self.style.WARNING(f"Photos not found (added without photo): {', '.join(missing_photos)}"))
        self.stdout.write(self.style.SUCCESS(f"Testimonials added: {added}"))
