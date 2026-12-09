"""Create the branded "Capitus" theme for django-admin-interface and make it the active one.

Colours match the website (navy #04004c, blue #1f63d2, lime #e9ff7a). Everything here can be changed later in the
admin under Admin Interface → Themes; re-running this migration never overwrites an existing "Capitus" theme.
"""

from pathlib import Path

from django.core.files import File
from django.db import migrations

ASSETS = Path(__file__).resolve().parent.parent / "assets"

NAVY = "#04004C"
NAVY_DARK = "#020020"
BLUE = "#1F63D2"
LIME = "#E9FF7A"
WHITE = "#FFFFFF"

THEME = {
    "title": "Capitus website admin",
    "title_color": WHITE,
    "title_visible": False,  # the logo already carries the name
    "logo_max_width": 200,
    "logo_max_height": 40,
    "logo_visible": True,
    "env_visible_in_header": False,
    "env_visible_in_favicon": False,
    # Header
    "css_header_background_color": NAVY,
    "css_header_text_color": "#C9CCE8",
    "css_header_link_color": WHITE,
    "css_header_link_hover_color": LIME,
    # Module headings (app/model boxes)
    "css_module_background_color": NAVY,
    "css_module_background_selected_color": "#EEF3FF",
    "css_module_text_color": WHITE,
    "css_module_link_color": WHITE,
    "css_module_link_selected_color": WHITE,
    "css_module_link_hover_color": LIME,
    "css_module_rounded_corners": True,
    # Links
    "css_generic_link_color": BLUE,
    "css_generic_link_hover_color": NAVY,
    "css_generic_link_active_color": NAVY_DARK,
    # Buttons
    "css_save_button_background_color": BLUE,
    "css_save_button_background_hover_color": NAVY,
    "css_save_button_text_color": WHITE,
    "css_delete_button_background_color": "#BA2121",
    "css_delete_button_background_hover_color": "#A41515",
    "css_delete_button_text_color": WHITE,
    # Popups, lists, forms
    "related_modal_active": True,
    "related_modal_background_color": NAVY_DARK,
    "related_modal_background_opacity": "0.5",
    "related_modal_rounded_corners": True,
    "list_filter_highlight": True,
    "list_filter_dropdown": True,
    "list_filter_sticky": True,
    "foldable_apps": True,
    "show_fieldsets_as_tabs": False,
    "recent_actions_visible": True,
    "form_actions_sticky": True,
}


def create_theme(apps, schema_editor):
    Theme = apps.get_model("admin_interface", "Theme")
    if Theme.objects.filter(name="Capitus").exists():
        return
    theme = Theme(name="Capitus", active=True, **THEME)
    with open(ASSETS / "admin-logo.png", "rb") as logo:
        theme.logo.save("capitus-logo.png", File(logo), save=False)
    with open(ASSETS / "admin-favicon.png", "rb") as favicon:
        theme.favicon.save("capitus-mark.png", File(favicon), save=False)
    theme.save()
    Theme.objects.exclude(pk=theme.pk).update(active=False)


def remove_theme(apps, schema_editor):
    Theme = apps.get_model("admin_interface", "Theme")
    for theme in Theme.objects.filter(name="Capitus"):
        theme.logo.delete(save=False)
        theme.favicon.delete(save=False)
        theme.delete()
    if not Theme.objects.filter(active=True).exists():
        Theme.objects.filter(name="Django").update(active=True)


class Migration(migrations.Migration):
    dependencies = [
        ("content", "0005_base_model"),
        ("admin_interface", "0032_alter_theme_defaults"),
    ]

    operations = [migrations.RunPython(create_theme, remove_theme)]
