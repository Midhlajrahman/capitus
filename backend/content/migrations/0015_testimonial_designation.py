# Renames Testimonial.course to the more general "designation" (keeps the stored values).

from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("content", "0014_testimonials"),
    ]

    operations = [
        migrations.RenameField(model_name="testimonial", old_name="course", new_name="designation"),
        migrations.AlterField(
            model_name="testimonial",
            name="designation",
            field=models.CharField(
                default="Student",
                help_text="Shown under the name, e.g. “Student”, “ACCA student” or “CMA USA · 2025 batch”.",
                max_length=80,
            ),
        ),
    ]
