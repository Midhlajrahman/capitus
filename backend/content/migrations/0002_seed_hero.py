from django.db import migrations


class Migration(migrations.Migration):
    """Historically seeded a hero record with built-in default text. No longer seeds anything:
    banners are created by staff in the admin (kept as a no-op so migration history stays intact)."""

    dependencies = [("content", "0001_initial")]
    operations = []
