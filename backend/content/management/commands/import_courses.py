"""Load the courses currently listed on the website into the database (one-time starting point).

    python manage.py import_courses

Safe to re-run: courses and categories that already exist (matched by slug / name) are left untouched,
so edits made in the admin are never overwritten. Texts are those published on capitus.in.
"""

from django.core.management.base import BaseCommand
from django.db import transaction

from content.models import Course, CourseCategory

CATEGORIES = ["Accounting", "Software & office", "Foundation"]

PROFESSIONAL = [
    ("ca", "Chartered Accountancy (CA) Coaching", "CA",
     "Structured coaching for the ICAI Chartered Accountancy pathway, with concept-focused classes and regular practice."),
    ("acca", "ACCA Coaching", "ACCA",
     "Preparation for the globally recognised Association of Chartered Certified Accountants qualification."),
    ("cma-usa", "CMA USA Coaching", "CMA USA",
     "Coaching for the US Certified Management Accountant credential, focused on management accounting and financial strategy."),
    ("cma-india", "CMA India Coaching", "CMA India",
     "Coaching for the Cost and Management Accountant qualification in India, built around cost, management and financial accounting."),
]

SHORT_TERM = [
    ("certification-in-indian-accounting", "Certification in Indian Accounting", "Accounting", "calculator",
     "Learn Indian accounting, GST, TDS, and payroll with practical training for real-world careers."),
    ("diploma-in-financial-accounting", "Diploma in Financial Accounting", "Accounting", "file",
     "Build strong financial accounting skills with hands-on training in taxation and reporting."),
    ("certification-in-gulf-accounting", "Certification in Gulf Accounting", "Accounting", "globe",
     "Master Gulf accounting and VAT practices for career opportunities across GCC countries."),
    ("masters-in-indian-and-foreign-accounting", "Masters in Indian and Foreign Accounting", "Accounting", "globe",
     "Learn Indian and international accounting practices for global career opportunities."),
    ("masters-in-financial-accounting", "Masters in Financial Accounting", "Accounting", "chart",
     "Develop advanced accounting, taxation, and financial management skills with expert guidance."),
    ("international-accounting-professional", "International Accounting Professional", "Accounting", "briefcase",
     "Gain global accounting skills and professional expertise for international career growth."),
    ("ms-office", "MS Office", "Software & office", "file",
     "Learn Word, Excel, PowerPoint, and Outlook for professional office productivity."),
    ("zoho", "Zoho", "Software & office", "chart",
     "Learn Zoho tools for accounting, CRM, automation, and business management."),
    ("tally", "Tally", "Software & office", "calculator",
     "Master Tally with practical training in GST, payroll, inventory, and financial accounting."),
    ("office-administration", "Office Administration", "Software & office", "briefcase",
     "Build essential office management and communication skills for modern workplaces."),
    ("cat", "CAT", "Foundation", "book",
     "Start your accounting journey with CAT. Build strong fundamentals and step confidently into ACCA or other advanced finance programs."),
]


class Command(BaseCommand):
    help = "Import the website's current courses (skips any that already exist)."

    @transaction.atomic
    def handle(self, *args, **options):
        cats = {}
        for i, name in enumerate(CATEGORIES, start=1):
            cats[name], _ = CourseCategory.objects.get_or_create(name=name, defaults={"order": i})

        created = 0
        for i, (slug, title, short, summary) in enumerate(PROFESSIONAL, start=1):
            _, new = Course.objects.get_or_create(
                slug=slug,
                defaults={"course_type": Course.Type.PROFESSIONAL, "title": title, "short_title": short,
                          "summary": summary, "order": i},
            )
            created += new
        for i, (slug, title, cat, icon, summary) in enumerate(SHORT_TERM, start=1):
            _, new = Course.objects.get_or_create(
                slug=slug,
                defaults={"course_type": Course.Type.SHORT_TERM, "title": title, "summary": summary,
                          "category": cats[cat], "icon": icon, "order": i},
            )
            created += new

        total = len(PROFESSIONAL) + len(SHORT_TERM)
        self.stdout.write(self.style.SUCCESS(f"Imported {created} course(s); {total - created} already existed."))
