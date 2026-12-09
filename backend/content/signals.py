from django.db import transaction
from django.db.models.signals import post_delete, post_save, pre_save
from django.dispatch import receiver

from django.db import models

from .revalidate import revalidate


def is_content(sender) -> bool:
    """Every content model (one with `revalidate_tags`) gets file cleanup + frontend revalidation automatically."""
    return isinstance(sender, type) and issubclass(sender, models.Model) and bool(getattr(sender, "revalidate_tags", ()))


def _old_files(instance) -> list:
    """Image files that will be orphaned by this save (replaced or cleared)."""
    if not instance.pk:
        return []
    try:
        old = type(instance).objects.get(pk=instance.pk)
    except type(instance).DoesNotExist:
        return []
    files = []
    for field in instance._meta.get_fields():
        if getattr(field, "upload_to", None) is not None:
            before, after = getattr(old, field.name), getattr(instance, field.name)
            if before and before.name != (after.name if after else None):
                files.append(before)
    return files


@receiver(pre_save)
def remember_old_files(sender, instance, **kwargs):
    if is_content(sender):
        instance._orphaned_files = _old_files(instance)


@receiver(post_save)
def content_saved(sender, instance, **kwargs):
    if not is_content(sender):
        return
    orphaned = getattr(instance, "_orphaned_files", [])

    def after_commit():
        for f in orphaned:
            f.storage.delete(f.name)
        revalidate(sender.revalidate_tags)

    transaction.on_commit(after_commit)


@receiver(post_delete)
def content_deleted(sender, instance, **kwargs):
    if not is_content(sender):
        return
    files = [
        getattr(instance, f.name)
        for f in instance._meta.get_fields()
        if getattr(f, "upload_to", None) is not None and getattr(instance, f.name)
    ]

    def after_commit():
        for f in files:
            f.storage.delete(f.name)
        revalidate(sender.revalidate_tags)

    transaction.on_commit(after_commit)
