# Generated for the site-wide brochure model.
import django.core.validators
from django.db import migrations, models


BROCHURE_URL = "https://capitus.in/wp-content/uploads/2025/05/Capitus-Brochure-2025.pdf"


def seed_brochure(apps, schema_editor):
    Brochure = apps.get_model("content", "Brochure")
    Brochure.objects.get_or_create(
        pk=1,
        defaults={"is_active": True, "external_url": BROCHURE_URL},
    )


def unseed_brochure(apps, schema_editor):
    apps.get_model("content", "Brochure").objects.filter(pk=1, file="").delete()


class Migration(migrations.Migration):
    dependencies = [("content", "0017_blog_posts")]

    operations = [
        migrations.CreateModel(
            name="Brochure",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("is_active", models.BooleanField(default=True, help_text="Untick to hide this from the website.", verbose_name="active")),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("file", models.FileField(blank=True, help_text="Upload the current brochure PDF. When provided, this file replaces the external PDF link below.", upload_to="brochure/", validators=[django.core.validators.FileExtensionValidator(["pdf"])])),
                ("external_url", models.URLField(blank=True, help_text="Optional PDF URL used until a brochure file is uploaded.")),
            ],
            options={"verbose_name": "Brochure", "verbose_name_plural": "Brochure"},
        ),
        migrations.RunPython(seed_brochure, unseed_brochure),
    ]
