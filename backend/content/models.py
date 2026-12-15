
import re

from django.core.exceptions import ValidationError
from django.core.files.images import get_image_dimensions
from django.core.validators import FileExtensionValidator, MaxValueValidator, MinValueValidator
from django.db import models
from django.utils import timezone
from django_prose_editor.fields import ProseEditorField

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
        help_text="Desktop and tablet photo: 2400 × 1350 px (16:9 landscape), at least 1920 px wide (JPG, PNG or WebP, max 5 MB). Keep the people in the middle or upper part: the text covers the bottom left.",
    )
    background_width = models.PositiveIntegerField(null=True, blank=True, editable=False)
    background_height = models.PositiveIntegerField(null=True, blank=True, editable=False)
    mobile_image = models.ImageField(
        "phone image",
        upload_to="hero/",
        blank=True,
        validators=IMAGE_VALIDATORS,
        help_text="Phone photo (optional): 1080 × 1350 px (4:5 portrait), JPG, PNG or WebP, max 5 MB. Shown on phones (screens under 640 px wide), in the top part of the banner above the text. Empty = the desktop photo, cropped.",
    )
    mobile_width = models.PositiveIntegerField(null=True, blank=True, editable=False)
    mobile_height = models.PositiveIntegerField(null=True, blank=True, editable=False)
    order = models.PositiveIntegerField(default=0, help_text="Slides are shown from the lowest number.")

    class Meta:
        ordering = ("order", "id")
        verbose_name = "Hero banner"
        verbose_name_plural = "Hero banners"

    def save(self, *args, **kwargs):
        measure_image(self, "background_image", "background_width", "background_height")
        measure_image(self, "mobile_image", "mobile_width", "mobile_height")
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.title} {self.highlight}".strip()


def validate_phone(value: str) -> None:
    """A number people can call from anywhere: "+", country code, 8 to 15 digits (spaces and hyphens allowed)."""
    if not re.fullmatch(r"\+[\d\s\-()]+", value) or not 8 <= len(re.sub(r"\D", "", value)) <= 15:
        raise ValidationError("Enter the number with the country code, e.g. +91 940-004-7567.")


class SiteSettings(BaseModel):
    """The contact details and social links shown all over the website (one record for the whole site): header, footer,
    contact page, call / WhatsApp buttons, and the business details Google reads."""

    revalidate_tags = ("settings",)

    phone = models.CharField(
        "phone number",
        max_length=30,
        validators=[validate_phone],
        help_text="With the country code, written as it should appear, e.g. +91 940-004-7567. Used by every “Call” button.",
    )
    whatsapp = models.CharField(
        "WhatsApp number",
        max_length=30,
        validators=[validate_phone],
        help_text="With the country code, e.g. +91 940-004-7567. Used by every WhatsApp button.",
    )
    whatsapp_message = models.CharField(
        "WhatsApp message",
        max_length=200,
        blank=True,
        help_text="Already typed in when a visitor opens the chat. They can change it before sending.",
    )
    email = models.EmailField()

    address = models.CharField(
        max_length=250,
        help_text="Building, street and area, without the city. Keep it the same as on your Google Business Profile.",
    )
    city = models.CharField(max_length=60, help_text="“Kozhikode” is shown as “Kozhikode (Calicut)”.")
    state = models.CharField(max_length=60)
    postal_code = models.CharField("PIN code", max_length=12)
    short_address = models.CharField(
        max_length=60, help_text="Short version for the “Visit us” card on the contact page, e.g. “Stadium Junction, Kozhikode”."
    )
    map_url = models.URLField(
        "Google Maps link",
        max_length=500,
        blank=True,
        help_text="Optional: in Google Maps open your business → Share → Copy link. Used by “Get directions”. "
        "Empty = Google searches for the address above.",
    )
    opening_hours = models.CharField(
        max_length=120, blank=True, help_text="Optional, e.g. “Mon–Sat, 9:00 AM – 6:00 PM”. Empty = not shown."
    )

    instagram = models.URLField(blank=True, help_text="Profile link. Empty = not shown (the same for the others).")
    facebook = models.URLField(blank=True)
    linkedin = models.URLField("LinkedIn", blank=True)
    youtube = models.URLField("YouTube", blank=True)

    #: Social link field → the website its link must belong to.
    SOCIAL_DOMAINS = {
        "instagram": "instagram.com",
        "facebook": "facebook.com",
        "linkedin": "linkedin.com",
        "youtube": "youtube.com",
    }

    class Meta:
        verbose_name = "Site settings"
        verbose_name_plural = "Site settings"

    def clean(self):
        super().clean()
        errors = {}
        for field, domain in self.SOCIAL_DOMAINS.items():
            url = getattr(self, field)
            if url and not re.match(rf"https?://([a-z0-9-]+\.)*{re.escape(domain)}/", url, re.IGNORECASE):
                errors[field] = f"Paste a {domain} link, starting with https://."
        if errors:
            raise ValidationError(errors)

    def save(self, *args, **kwargs):
        # This is a site-wide singleton, edited in place from the admin.
        self.pk = 1
        super().save(*args, **kwargs)

    def __str__(self):
        return "Site settings"


class Brochure(BaseModel):
    """The single brochure linked from the home page hero."""

    revalidate_tags = ("brochure",)

    file = models.FileField(
        upload_to="brochure/",
        blank=True,
        validators=[FileExtensionValidator(["pdf"])],
        help_text="Upload the current brochure PDF. When provided, this file replaces the external PDF link below.",
    )
    external_url = models.URLField(
        blank=True,
        help_text="Optional PDF URL used until a brochure file is uploaded.",
    )

    class Meta:
        verbose_name = "Brochure"
        verbose_name_plural = "Brochure"

    def save(self, *args, **kwargs):
        # This is a site-wide singleton, edited in place from the admin.
        self.pk = 1
        super().save(*args, **kwargs)

    @property
    def url(self):
        return self.file.url if self.file else self.external_url

    def __str__(self):
        return "Website brochure"


class Results(BaseModel):
    """The key figures shown in the hero, Why Capitus and About sections (one record for the whole site)."""

    revalidate_tags = ("results",)

    students = models.PositiveIntegerField(
        default=500, validators=[MinValueValidator(1)], help_text='Students mentored. Shown with a plus sign: 500 → "500+".'
    )
    success_rate = models.PositiveIntegerField(
        default=80,
        validators=[MinValueValidator(1), MaxValueValidator(100)],
        help_text='Success rate in percent, 1 to 100. Shown as "80%".',
    )

    class Meta:
        verbose_name = "Results (students, success rate)"
        verbose_name_plural = "Results (students, success rate)"

    def save(self, *args, **kwargs):
        # This is a site-wide singleton, edited in place from the admin.
        self.pk = 1
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.students}+ students, {self.success_rate}% success rate"


class PageSeo(BaseModel):
    """Google / social sharing text for one fixed page of the website. There is one record per page (created by
    the migration); courses and blog posts have their own SEO fields instead."""

    class Page(models.TextChoices):
        HOME = "home", "Home"
        ABOUT = "about", "About Us"
        PROFESSIONAL = "courses-professional", "Professional courses"
        SHORT_TERM = "courses-short-term", "Short-term courses"
        BLOG = "blog", "Insights (blog)"
        GALLERY = "gallery", "Campus life (gallery)"
        CONTACT = "contact", "Contact Us"
        PLACEMENTS = "placements", "Placements"

    revalidate_tags = ("seo",)

    page = models.CharField(max_length=30, choices=Page.choices, unique=True)
    seo_title = models.CharField(
        max_length=70,
        help_text="Browser tab / Google title, used exactly as written. Best at 50 to 60 characters (max 70).",
    )
    seo_description = models.CharField(
        max_length=160, help_text="Text under the title in Google. Best at 120 to 160 characters (max 160)."
    )
    share_image = models.ImageField(
        upload_to="seo/",
        blank=True,
        validators=IMAGE_VALIDATORS,
        help_text="Shown when the page is shared on WhatsApp, Facebook or LinkedIn. 1200 × 630 px (JPG, PNG or WebP, "
        "max 5 MB). Empty = the Home page's image.",
    )
    share_image_width = models.PositiveIntegerField(null=True, blank=True, editable=False)
    share_image_height = models.PositiveIntegerField(null=True, blank=True, editable=False)

    class Meta:
        ordering = ("id",)
        verbose_name = "Page SEO"
        verbose_name_plural = "Page SEO"

    def save(self, *args, **kwargs):
        measure_image(self, "share_image", "share_image_width", "share_image_height")
        super().save(*args, **kwargs)

    def __str__(self):
        return self.get_page_display()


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


class Gallery(BaseModel):
    """One photo in the "Campus life" gallery (home and About pages), shown in `order` (lowest first)."""

    revalidate_tags = ("gallery",)

    title = models.CharField(max_length=60, help_text="Short caption shown on the photo, e.g. “Classroom”.")
    image = models.ImageField(
        upload_to="gallery/",
        validators=IMAGE_VALIDATORS,
        help_text="Real Capitus photo, at least 1600 px wide (JPG, PNG or WebP, max 5 MB).",
    )
    image_alt = models.CharField(
        "photo description",
        max_length=150,
        help_text="Describe the photo for screen readers and Google, e.g. “ACCA students in a classroom at Capitus”.",
    )
    image_width = models.PositiveIntegerField(null=True, blank=True, editable=False)
    image_height = models.PositiveIntegerField(null=True, blank=True, editable=False)
    order = models.PositiveIntegerField(default=0, help_text="Photos are shown from the lowest number.")

    class Meta:
        ordering = ("order", "id")
        verbose_name = "Gallery photo"
        verbose_name_plural = "Gallery"

    def save(self, *args, **kwargs):
        measure_image(self, "image", "image_width", "image_height")
        super().save(*args, **kwargs)

    def __str__(self):
        return self.title


class Testimonial(BaseModel):
    """A student review for "What our students say" (home and About pages), shown in `order`.
    Publish only real reviews, with the student's consent."""

    revalidate_tags = ("testimonials",)

    name = models.CharField("student name", max_length=80)
    designation = models.CharField(
        max_length=80,
        default="Student",
        help_text="Shown under the name, e.g. “Student”, “ACCA student” or “CMA USA · 2025 batch”.",
    )
    quote = models.TextField("review", max_length=1500, help_text="The student’s own words.")
    title = models.CharField(
        "headline", max_length=100, blank=True, help_text="Optional short headline in the student’s words."
    )
    rating = models.PositiveSmallIntegerField(
        null=True,
        blank=True,
        choices=[(n, f"{n} ★") for n in range(1, 6)],
        help_text="Only the student’s own star rating. Leave empty if they did not give one.",
    )
    photo = models.ImageField(
        upload_to="testimonials/",
        blank=True,
        validators=IMAGE_VALIDATORS,
        help_text="Optional square photo (with consent). Without one, the first letter of the name is shown.",
    )
    order = models.PositiveIntegerField(default=0, help_text="Reviews are shown from the lowest number.")

    class Meta:
        ordering = ("order", "id")
        verbose_name = "Testimonial"
        verbose_name_plural = "Testimonials"

    def __str__(self):
        return self.name


INSTAGRAM_POST_RE = re.compile(r"^https://(?:www\.)?instagram\.com/(?:[\w.]+/)?(?:reels?|p|tv)/([\w-]{5,40})/?(?:\?.*)?$")


def instagram_shortcode(url: str) -> str:
    """The post code in an Instagram reel or post link ("DAbc123" in instagram.com/reel/DAbc123/), or ""."""
    m = INSTAGRAM_POST_RE.match((url or "").strip())
    return m.group(1) if m else ""


class InstagramReel(BaseModel):
    """A reel from the Capitus Instagram account for the "Instagram reels" section (home page), shown in `order`.
    Instagram does not let a website list an account's reels without a Meta developer app, so each one is added here:
    its link and a cover picture. The site shows the covers; the reel itself plays (from Instagram) when tapped."""

    revalidate_tags = ("reels",)

    url = models.URLField(
        "reel link",
        max_length=300,
        help_text="Open the reel on Instagram, tap ⋯ → Copy link, and paste it here "
        "(e.g. https://www.instagram.com/reel/DAbc123xyz/).",
    )
    cover = models.ImageField(
        "cover picture",
        upload_to="reels/",
        validators=IMAGE_VALIDATORS,
        help_text="1080 × 1920 px (9:16 portrait), JPG, PNG or WebP, max 5 MB: a screenshot of the reel's cover "
        "or its best frame. Shown on the card before the reel is played.",
    )
    cover_width = models.PositiveIntegerField(null=True, blank=True, editable=False)
    cover_height = models.PositiveIntegerField(null=True, blank=True, editable=False)
    caption = models.CharField(
        max_length=100,
        blank=True,
        help_text="Short line under the card, e.g. “Onam celebration 2025” (optional). Also read out to screen readers.",
    )
    plays_here = models.BooleanField(
        "plays on this website",
        default=True,
        help_text="Untick for reels with a film song or other licensed music: Instagram does not let those play on "
        "other websites, so the card opens the reel on Instagram instead. (Reels with your own sound, shown on "
        "Instagram as “Original audio”, play here.)",
    )
    order = models.PositiveIntegerField(default=0, help_text="Reels are shown from the lowest number.")

    class Meta:
        ordering = ("order", "-id")
        verbose_name = "Instagram reel"
        verbose_name_plural = "Instagram reels"

    def clean(self):
        super().clean()
        if self.url and not instagram_shortcode(self.url):
            raise ValidationError({"url": "Paste the link of an Instagram reel or post, e.g. https://www.instagram.com/reel/DAbc123xyz/."})

    def save(self, *args, **kwargs):
        measure_image(self, "cover", "cover_width", "cover_height")
        super().save(*args, **kwargs)

    @property
    def shortcode(self) -> str:
        return instagram_shortcode(self.url)

    def __str__(self):
        return self.caption or self.url


class TeamMember(BaseModel):
    """A member of the Capitus team for the "Our team" section of the About page, shown in `order`.
    Only real people, with their consent for the name, role and photo."""

    revalidate_tags = ("team",)

    name = models.CharField(max_length=80)
    role = models.CharField(
        max_length=80, help_text="Shown under the name, e.g. “Director”, “CMA USA Faculty” or “Student Counsellor”."
    )
    qualifications = models.CharField(
        max_length=120,
        blank=True,
        help_text="Optional, comma-separated, e.g. “CA, CMA (USA)”. Each is shown as a small tag.",
    )
    bio = models.TextField(
        "short bio", max_length=300, blank=True, help_text="Optional, one or two sentences (max 300 characters)."
    )
    photo = models.ImageField(
        upload_to="team/",
        blank=True,
        validators=IMAGE_VALIDATORS,
        help_text="Optional portrait, 800 × 1000 px (4:5, face in the upper half), JPG, PNG or WebP, max 5 MB. "
        "Without one, the person's initials are shown.",
    )
    photo_width = models.PositiveIntegerField(null=True, blank=True, editable=False)
    photo_height = models.PositiveIntegerField(null=True, blank=True, editable=False)
    linkedin = models.URLField(
        "LinkedIn profile", blank=True, help_text="Optional, e.g. https://www.linkedin.com/in/…"
    )
    order = models.PositiveIntegerField(default=0, help_text="Members are shown from the lowest number.")

    class Meta:
        ordering = ("order", "id")
        verbose_name = "Team member"
        verbose_name_plural = "Team"

    def clean(self):
        super().clean()
        if self.linkedin and "linkedin.com/" not in self.linkedin:
            raise ValidationError({"linkedin": "Paste a LinkedIn profile link (https://www.linkedin.com/…)."})

    def save(self, *args, **kwargs):
        measure_image(self, "photo", "photo_width", "photo_height")
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.name} ({self.role})"


class Placement(BaseModel):
    """A placed student for the "Placements" section (home page) and the /placements page, shown in `order`.
    Usually the placement poster from the Capitus Instagram “Placements” highlight, with the details typed in
    (Instagram does not let a website read story highlights, so each poster is uploaded here).
    Only real placements, with the student's consent."""

    revalidate_tags = ("placements",)

    student_name = models.CharField("student's name", max_length=80)
    company = models.CharField(
        max_length=100, blank=True, help_text="Optional: where the student was placed, e.g. “EY” or “Deloitte”."
    )
    role = models.CharField(
        "job title", max_length=80, blank=True, help_text="Optional, e.g. “Audit Associate” or “Accounts Executive”."
    )
    course = models.CharField(
        max_length=40, blank=True, help_text="Optional: the course the student did at Capitus, e.g. “ACCA” or “CMA USA”."
    )
    image = models.ImageField(
        "poster",
        upload_to="placements/",
        validators=IMAGE_VALIDATORS,
        help_text="The placement poster: 1080 × 1350 px (4:5, the size of an Instagram post), JPG, PNG or WebP, "
        "max 5 MB. Shown on a 4:5 card; the whole poster opens when clicked.",
    )
    image_width = models.PositiveIntegerField(null=True, blank=True, editable=False)
    image_height = models.PositiveIntegerField(null=True, blank=True, editable=False)
    link = models.URLField(
        "Instagram post link",
        max_length=300,
        blank=True,
        help_text="Optional: the placement post on Instagram (open it, tap ⋯ → Copy link, paste here). Clicking the "
        "card then opens that post; without a link it opens the poster full size on the website.",
    )
    order = models.PositiveIntegerField(default=0, help_text="Placements are shown from the lowest number (newest first is best).")

    class Meta:
        ordering = ("order", "-id")
        verbose_name = "Placement"
        verbose_name_plural = "Placements"

    def clean(self):
        super().clean()
        if self.link and not self.link.startswith("https://www.instagram.com/"):
            raise ValidationError({"link": "Paste an Instagram link, e.g. https://www.instagram.com/p/DAbc123xyz/."})

    def save(self, *args, **kwargs):
        measure_image(self, "image", "image_width", "image_height")
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.student_name} at {self.company}" if self.company else self.student_name



class Faq(BaseModel):
    """A site-wide question for the FAQ section (home, contact and course listing pages), shown in `order`.
    Questions about one course go on that course's page instead (Courses → the course → FAQs)."""

    revalidate_tags = ("faqs",)

    question = models.CharField(max_length=200)
    answer = models.TextField(max_length=2000, help_text="Plain text. Keep it short and accurate.")
    order = models.PositiveIntegerField(default=0, help_text="Questions are shown from the lowest number.")

    class Meta:
        ordering = ("order", "id")
        verbose_name = "FAQ"
        verbose_name_plural = "FAQs"

    def __str__(self):
        return self.question


#: What the blog editor offers. The same list is the allowlist for the HTML saved (everything else is removed),
#: so the website can show the article as is.
BLOG_EDITOR = {
    "Bold": True,
    "Italic": True,
    "Underline": True,
    "Heading": {"levels": [2, 3, 4]},
    "BulletList": True,
    "OrderedList": True,
    "ListItem": True,
    "Blockquote": True,
    "HorizontalRule": True,
    "HardBreak": True,
    "Link": {"protocols": ["http", "https", "mailto", "tel"]},
    "Table": True,
    "TableRow": True,
    "TableHeader": True,
    "TableCell": True,
}


class BlogPost(BaseModel):
    """An article for the blog (/blog and /blog/<slug>), newest first. The latest three are shown on the home page."""

    revalidate_tags = ("blog",)

    title = models.CharField(max_length=200)
    slug = models.SlugField(
        max_length=120, unique=True, help_text="Used in the web address (/blog/…). Letters, numbers, hyphens."
    )
    topic = models.CharField(max_length=40, help_text="Short tag on the card, e.g. “CMA USA” or “Career paths”.")
    excerpt = models.TextField(
        max_length=300, help_text="One or two sentences shown on the card (and in Google if the SEO description is empty)."
    )
    body = ProseEditorField(
        "article",
        extensions=BLOG_EDITOR,
        sanitize=True,
        help_text="Use “Heading 2” for sections and “Heading 3/4” inside them. Links to this site can be "
        "written as /courses/acca; links to other sites as https://…",
    )
    image = models.ImageField(
        "featured image",
        upload_to="blog/",
        validators=IMAGE_VALIDATORS,
        help_text="Landscape, about 1200 × 750 px (JPG, PNG or WebP, max 5 MB). Shown whole, not cropped.",
    )
    image_alt = models.CharField(
        "image description",
        max_length=150,
        blank=True,
        help_text="Describe the image for screen readers and Google. Empty = the article title.",
    )
    image_width = models.PositiveIntegerField(null=True, blank=True, editable=False)
    image_height = models.PositiveIntegerField(null=True, blank=True, editable=False)
    published_at = models.DateField("published", default=timezone.localdate, help_text="Shown on the article. Newest first.")
    seo_title = models.CharField(max_length=70, blank=True, help_text="Browser tab / Google title (max 70). Empty = title.")
    seo_description = models.CharField(
        max_length=160, blank=True, help_text="Google description (max 160). Empty = excerpt."
    )

    class Meta:
        ordering = ("-published_at", "-id")
        verbose_name = "Blog post"
        verbose_name_plural = "Blog posts"

    def save(self, *args, **kwargs):
        measure_image(self, "image", "image_width", "image_height")
        # Clean the HTML on every save (the admin form does too), so nothing outside BLOG_EDITOR is ever stored.
        self.body = self._meta.get_field("body").sanitize(self.body or "")
        super().save(*args, **kwargs)

    def __str__(self):
        return self.title
