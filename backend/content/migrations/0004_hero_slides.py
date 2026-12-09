import django.core.validators
import django.utils.timezone
from django.db import migrations, models

import content.validators


class Migration(migrations.Migration):
    """Hero banner becomes a list of slides: no built-in default text, plus active/order fields."""

    dependencies = [("content", "0003_image_dimensions_on_save")]

    operations = [
        migrations.AlterModelOptions(
            name="herobanner",
            options={"ordering": ("order", "id"), "verbose_name": "Hero banner", "verbose_name_plural": "Hero banners"},
        ),
        migrations.AlterField(
            model_name="herobanner",
            name="badge",
            field=models.CharField(blank=True, help_text="Small pill above the title (optional).", max_length=80),
        ),
        migrations.AlterField(
            model_name="herobanner",
            name="title",
            field=models.CharField(help_text="Main heading. Keep the main keyword here for SEO.", max_length=120),
        ),
        migrations.AlterField(
            model_name="herobanner",
            name="highlight",
            field=models.CharField(
                blank=True, help_text="Words shown after the title in the highlight colour (optional).", max_length=60
            ),
        ),
        migrations.AlterField(
            model_name="herobanner",
            name="description",
            field=models.TextField(help_text="Paragraph under the title (max 400 characters).", max_length=400),
        ),
        migrations.AlterField(
            model_name="herobanner",
            name="background_image",
            field=models.ImageField(
                help_text="Wide photo, at least 2000 px wide (JPG, PNG or WebP, max 5 MB).",
                upload_to="hero/",
                validators=[
                    django.core.validators.FileExtensionValidator(["jpg", "jpeg", "png", "webp"]),
                    content.validators.validate_image_size,
                ],
            ),
        ),
        migrations.AddField(
            model_name="herobanner",
            name="is_active",
            field=models.BooleanField(default=True, help_text="Untick to hide this slide from the website.", verbose_name="active"),
        ),
        migrations.AddField(
            model_name="herobanner",
            name="order",
            field=models.PositiveIntegerField(default=0, help_text="Slides are shown from the lowest number."),
        ),
        migrations.AddField(
            model_name="herobanner",
            name="created_at",
            field=models.DateTimeField(auto_now_add=True, default=django.utils.timezone.now),
            preserve_default=False,
        ),
    ]
