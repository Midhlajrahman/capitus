from django.db import migrations

# Titles over Google's ~60 characters: page -> (old title, new title)
TITLES = {
    "home": ("CA, ACCA & CMA Coaching Institute in Calicut, Kerala | Capitus", "CA, ACCA & CMA Coaching Institute in Calicut | Capitus"),
    "blog": ("Insights — Career Guides for CA, ACCA & CMA Aspirants | Capitus", "Career Guides for CA, ACCA & CMA Students | Capitus"),
}


def swap(apps, old, new):
    PageSeo = apps.get_model("content", "PageSeo")
    for page, titles in TITLES.items():
        # only where the title is still the old default: titles edited in the admin are kept
        PageSeo.objects.filter(page=page, seo_title=titles[old]).update(seo_title=titles[new])


class Migration(migrations.Migration):

    dependencies = [
        ("content", "0021_page_seo_titles"),
    ]

    operations = [
        migrations.RunPython(lambda apps, _: swap(apps, 0, 1), lambda apps, _: swap(apps, 1, 0)),
    ]
