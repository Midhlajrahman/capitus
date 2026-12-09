from django.core.exceptions import ValidationError

MAX_IMAGE_BYTES = 5 * 1024 * 1024


def validate_image_size(file):
    if file and file.size > MAX_IMAGE_BYTES:
        raise ValidationError("Image is too large (max 5 MB). Please compress it and upload again.")


#: Web addresses used by the website's own pages under /courses/ (course-type listings).
RESERVED_COURSE_SLUGS = frozenset({"professional", "short-term"})


def validate_course_slug(value):
    if value in RESERVED_COURSE_SLUGS:
        raise ValidationError(
            f"“{value}” is used by the website for a course-type page. Please choose another web address."
        )
