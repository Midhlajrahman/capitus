from django.db import migrations

SITE = "Capitus Global Business School"
# Page titles that said neither what Capitus teaches nor where: page -> (old title, new title)
TITLES = {
    "about": (f"About Us | {SITE}", "About Capitus | Accounting Institute in Calicut, Kerala"),
    "courses-professional": (f"Professional courses | {SITE}", "CA, ACCA & CMA Professional Courses in Calicut | Capitus"),
    "courses-short-term": (f"Short-term courses | {SITE}", "Short-Term Accounting Courses in Calicut | Capitus"),
}


def swap(apps, old, new):
    PageSeo = apps.get_model("content", "PageSeo")
    for page, titles in TITLES.items():
        # only where the title is still the old default: titles edited in the admin are kept
        PageSeo.objects.filter(page=page, seo_title=titles[old]).update(seo_title=titles[new])


class Migration(migrations.Migration):

    dependencies = [
        ("content", "0020_page_seo"),
    ]

    operations = [
        migrations.RunPython(lambda apps, _: swap(apps, 0, 1), lambda apps, _: swap(apps, 1, 0)),
    ]
