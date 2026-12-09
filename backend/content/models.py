from django.core.exceptions import ValidationError
from django.core.files.images import get_image_dimensions
from django.core.validators import FileExtensionValidator
from django.db import models

from .validators import validate_course_slug, validate_image_size


IMAGE_VALIDATORS = [FileExtensionValidator(["jpg", "jpeg", "png", "webp"]), validate_image_size]


def measure_image(instance, field: str, width_field: str, height_field: str) -> None:
    """Store an image's pixel size when a new file is uploaded.

    Done here rather than with ImageField(width_field=...), which re-reads the file on every load and
    crashes if the file is ever missing from storage.
    """
    img = getattr(instance, field)
    if not img:
        setattr(instance, width_field, None)
        setattr(instance, height_field, None)
    elif not getattr(img, "_committed", True) or not getattr(instance, width_field):
        try:
            w, h = get_image_dimensions(img)
        except (OSError, TypeError, ValueError):
            w = h = None
        setattr(instance, width_field, w)
        setattr(instance, height_field, h)


class BaseModel(models.Model):
    """Fields shared by every content model: visibility switch and timestamps."""

    #: Next.js cache tag(s) to refresh when a record changes (set on each subclass).
    revalidate_tags: tuple[str, ...] = ()

    is_active = models.BooleanField("active", default=True, help_text="Untick to hide this from the website.")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True


class HeroBanner(BaseModel):
    """One slide of the home page hero slider. Active slides are shown in `order` (lowest first)."""

    revalidate_tags = ("hero",)

    badge = models.CharField(max_length=80, blank=True, help_text="Small pill above the title (optional).")
    title = models.CharField(max_length=120, help_text="Main heading. Keep the main keyword here for SEO.")
    highlight = models.CharField(
        max_length=60, blank=True, help_text="Words shown after the title in the highlight colour (optional)."
    )
    description = models.TextField(max_length=400, help_text="Paragraph under the title (max 400 characters).")
    background_image = models.ImageField(
        upload_to="hero/",
        validators=IMAGE_VALIDATORS,
        help_text="Wide photo, at least 2000 px wide (JPG, PNG or WebP, max 5 MB).",
    )
    background_width = models.PositiveIntegerField(null=True, blank=True, editable=False)
    background_height = models.PositiveIntegerField(null=True, blank=True, editable=False)
    order = models.PositiveIntegerField(default=0, help_text="Slides are shown from the lowest number.")

    class Meta:
        ordering = ("order", "id")
        verbose_name = "Hero banner"
        verbose_name_plural = "Hero banners"

    def save(self, *args, **kwargs):
        measure_image(self, "background_image", "background_width", "background_height")
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.title} {self.highlight}".strip()


class CourseCategory(BaseModel):
    """Group used to filter the short-term courses on the website (e.g. Accounting, Software & office)."""

    revalidate_tags = ("courses",)

    name = models.CharField(max_length=40, unique=True)
    order = models.PositiveIntegerField(default=0, help_text="Filters are shown from the lowest number.")

    class Meta:
        ordering = ("order", "name")
        verbose_name = "Course category"
        verbose_name_plural = "Course categories"

    def __str__(self):
        return self.name


class Course(BaseModel):
    """A course shown on the website: a professional qualification (CA, ACCA…) or a short-term course."""

    revalidate_tags = ("courses",)

    class Type(models.TextChoices):
        PROFESSIONAL = "professional", "Professional course"
        SHORT_TERM = "short_term", "Short-term course"

    class Icon(models.TextChoices):
        BOOK = "book", "Book"
        CALCULATOR = "calculator", "Calculator"
        CHART = "chart", "Chart"
        DOCUMENT = "file", "Document"
        GLOBE = "globe", "Globe"
        BRIEFCASE = "briefcase", "Briefcase"

    course_type = models.CharField(
        "type",
        max_length=20,
        choices=Type.choices,
        help_text="Professional courses appear in “Our courses”; short-term courses in the short-term section.",
    )
    title = models.CharField(max_length=120, help_text="Full name, e.g. “ACCA Coaching”.")
    short_title = models.CharField(
        max_length=30, blank=True, help_text="Short label for tags and menus, e.g. “ACCA” (optional)."
    )
    slug = models.SlugField(max_length=80, unique=True, validators=[validate_course_slug], help_text="Used in the web address. Letters, numbers, hyphens.")
    summary = models.TextField(max_length=300, help_text="One or two sentences shown on the course card.")
    category = models.ForeignKey(
        CourseCategory,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="courses",
        help_text="Short-term courses only: the filter this course appears under.",
    )
    icon = models.CharField(
        max_length=20, choices=Icon.choices, blank=True, help_text="Short-term courses only: card icon."
    )
    image = models.ImageField(
        upload_to="courses/",
        blank=True,
        validators=IMAGE_VALIDATORS,
        help_text="Course page banner, and the card photo for professional courses. Landscape, at least 1600 px wide (JPG, PNG or WebP, max 5 MB).",
    )
    image_alt = models.CharField(
        "photo description",
        max_length=150,
        blank=True,
        help_text="Describe the photo for screen readers and Google, e.g. “ACCA class at Capitus, Calicut”.",
    )
    image_width = models.PositiveIntegerField(null=True, blank=True, editable=False)
    image_height = models.PositiveIntegerField(null=True, blank=True, editable=False)
    order = models.PositiveIntegerField(default=0, help_text="Courses are shown from the lowest number.")

    # Detail page (/courses/<slug>). Every field is optional: empty ones are simply not shown.
    overview = models.TextField(
        "about this course",
        max_length=5000,
        blank=True,
        help_text="Main description on the course page. Leave a blank line between paragraphs.",
    )
    why_title = models.CharField(
        "“why” heading",
        max_length=150,
        blank=True,
        help_text="Heading of the “why this course” section, e.g. “Why CA courses are more important than ever?”.",
    )
    why_text = models.TextField(
        "“why” text",
        max_length=3000,
        blank=True,
        help_text="Text of the “why this course” section. Leave a blank line between paragraphs. Empty = section hidden.",
    )
    duration = models.CharField(max_length=60, blank=True, help_text="e.g. “6 months”.")
    mode = models.CharField("class mode", max_length=60, blank=True, help_text="e.g. “Classroom & online”.")
    awarding_body = models.CharField(
        max_length=120, blank=True, help_text="Who awards the qualification, e.g. “ICAI” or “ACCA (UK)”."
    )
    eligibility = models.TextField(max_length=600, blank=True, help_text="Who can join.")
    seo_title = models.CharField(
        max_length=70, blank=True, help_text="Browser tab / Google title (max 70). Empty = course title."
    )
    seo_description = models.CharField(
        max_length=160, blank=True, help_text="Google description (max 160). Empty = summary."
    )

    class Meta:
        ordering = ("course_type", "order", "id")
        verbose_name = "Course"
        verbose_name_plural = "Courses"

    def clean(self):
        super().clean()
        if self.course_type == self.Type.PROFESSIONAL:
            self.category = None
            self.icon = ""
        if self.image and not self.image_alt.strip():
            raise ValidationError({"image_alt": "Describe the photo (needed for accessibility and SEO)."})

    def save(self, *args, **kwargs):
        measure_image(self, "image", "image_width", "image_height")
        super().save(*args, **kwargs)

    def __str__(self):
        return self.title


class CourseItem(models.Model):
    """Base for the lists edited inline on a course; saving them refreshes the website too."""

    revalidate_tags = ("courses",)

    order = models.PositiveIntegerField(default=0)

    class Meta:
        abstract = True
        ordering = ("order", "id")


class CourseHighlight(CourseItem):
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name="highlights")
    text = models.CharField(max_length=160)

    class Meta(CourseItem.Meta):
        verbose_name = "Highlight"
        verbose_name_plural = "Highlights (“What you get”)"

    def __str__(self):
        return self.text


class CourseModule(CourseItem):
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name="modules")
    title = models.CharField(max_length=120, help_text="Level, paper or module name.")
    description = models.TextField(max_length=600, blank=True)

    class Meta(CourseItem.Meta):
        verbose_name = "Syllabus item"
        verbose_name_plural = "Syllabus (levels, papers or modules)"

    def __str__(self):
        return self.title


class CourseFaq(CourseItem):
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name="faqs")
    question = models.CharField(max_length=200)
    answer = models.TextField(max_length=1500)

    class Meta(CourseItem.Meta):
        verbose_name = "FAQ"
        verbose_name_plural = "FAQs"

    def __str__(self):
        return self.question


class Enquiry(models.Model):
    """A course enquiry sent from the website. Contains personal data: visible to admin staff only."""

    class Status(models.TextChoices):
        NEW = "new", "New"
        CONTACTED = "contacted", "Contacted"
        CLOSED = "closed", "Closed"

    name = models.CharField(max_length=80)
    phone = models.CharField(max_length=20)
    email = models.EmailField(blank=True)
    course = models.ForeignKey(Course, null=True, blank=True, on_delete=models.SET_NULL, related_name="enquiries")
    #: course title when sent, kept even if the course is later renamed or deleted
    course_title = models.CharField("course", max_length=150, blank=True)
    message = models.TextField(max_length=1000, blank=True)
    status = models.CharField(max_length=12, choices=Status.choices, default=Status.NEW)
    notes = models.TextField("staff notes", blank=True, help_text="Internal notes, never shown on the website.")
    created_at = models.DateTimeField("received", auto_now_add=True)

    class Meta:
        ordering = ("-created_at",)
        verbose_name = "Enquiry"
        verbose_name_plural = "Enquiries"

    def __str__(self):
        return f"{self.name} – {self.course_title or 'general'}"
