"""Tell the Next.js site to refresh cached content after a change (on-demand revalidation)."""

import json
import logging
import threading
import urllib.error
import urllib.request

from django.conf import settings

logger = logging.getLogger(__name__)


def _post(tags: list[str]) -> None:
    body = json.dumps({"tags": tags}).encode()
    req = urllib.request.Request(
        settings.FRONTEND_REVALIDATE_URL,
        data=body,
        method="POST",
        headers={"Content-Type": "application/json", "X-Revalidate-Secret": settings.REVALIDATE_SECRET},
    )
    try:
        with urllib.request.urlopen(req, timeout=5) as resp:  # noqa: S310 (URL comes from settings)
            if resp.status != 200:
                logger.warning("Frontend revalidation returned HTTP %s for tags %s", resp.status, tags)
    except (urllib.error.URLError, TimeoutError) as exc:
        logger.warning("Frontend revalidation failed for tags %s: %s", tags, exc)


def revalidate_now(tags) -> None:
    """Blocking version, for management commands: the process may exit before a background thread runs."""
    tags = list(tags)
    if tags and settings.FRONTEND_REVALIDATE_URL and settings.REVALIDATE_SECRET:
        _post(tags)


def revalidate(tags) -> None:
    """Fire-and-forget: never slows down or breaks saving in the admin."""
    tags = list(tags)
    if not tags or not settings.FRONTEND_REVALIDATE_URL or not settings.REVALIDATE_SECRET:
        return
    threading.Thread(target=_post, args=(tags,), daemon=True).start()
