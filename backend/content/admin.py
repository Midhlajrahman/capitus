from django.contrib import admin
from django.db.models import Count
from django.shortcuts import redirect
from django.utils.html import format_html

from .models import (
    BlogPost,
    Brochure,
    Course,
    CourseCategory,
    CourseFaq,
    CourseHighlight,
    CourseModule,
    Enquiry,
    Faq,
    Gallery,
    HeroBanner,
    InstagramReel,
    PageSeo,
    TeamMember,
    Placement,
    SiteSettings,
    Results,
    Testimonial,
)

admin.site.site_header = "Capitus website admin"
admin.site.site_title = "Capitus admin"
admin.site.index_title = "Website content"


@admin.register(Brochure)
class BrochureAdmin(admin.ModelAdmin):
    fields = ("file", "external_url", "is_active")
    list_display = ("__str__", "is_active", "updated_at")

    def has_add_permission(self, request):
        return not Brochure.objects.exists()

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(SiteSettings)
class SiteSettingsAdmin(admin.ModelAdmin):
    """Contact details and social links of the whole website. One record: the menu opens its form directly."""

    fieldsets = (
        (
            "Phone, WhatsApp and email",
            {
                "fields": ("phone", "whatsapp", "whatsapp_message", "email"),
                "description": "Shown in the header, footer, contact page and every call / WhatsApp button. "
                "The website updates by itself after you save.",
            },
        ),
        (
            "Address",
            {"fields": ("address", "city", "state", "postal_code", "short_address", "map_url", "opening_hours")},
        ),
        ("Social media", {"fields": ("instagram", "facebook", "linkedin", "youtube")}),
    )

    def formfield_for_dbfield(self, db_field, request, **kwargs):
        field = super().formfield_for_dbfield(db_field, request, **kwargs)
        if db_field.name in ("address", "whatsapp_message"):
            field.widget.attrs["style"] = "width: min(100%, 46rem)"  # long text: show all of it
        return field

    def has_add_permission(self, request):
        return not SiteSettings.objects.exists()

    def has_delete_permission(self, request, obj=None):
        return False

    def changelist_view(self, request, extra_context=None):
        if self.has_view_or_change_permission(request) and SiteSettings.objects.filter(pk=1).exists():
            return redirect("admin:content_sitesettings_change", 1)
        return super().changelist_view(request, extra_context)


@admin.register(Results)
class ResultsAdmin(admin.ModelAdmin):
    fields = ("students", "success_rate")
    list_display = ("__str__", "students", "success_rate", "updated_at")

    def has_add_permission(self, request):
        return not Results.objects.exists()

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(PageSeo)
class PageSeoAdmin(admin.ModelAdmin):
    """SEO of the fixed pages. Courses and blog posts have their own SEO fields."""

    fields = ("page", "seo_title", "seo_description", "share_image", "preview")
    readonly_fields = ("page", "preview")
    list_display = ("page", "seo_title", "seo_description", "updated_at")

    def has_add_permission(self, request):
        return False  # one record per page, created by the migration

    def has_delete_permission(self, request, obj=None):
        return False

    @admin.display(description="Current image")
    def preview(self, obj):
        if obj and obj.share_image:
            return format_html('<img src="{}" alt="" style="max-width:420px;height:auto" />', obj.share_image.url)
        return "No image uploaded yet."


@admin.register(HeroBanner)
class HeroBannerAdmin(admin.ModelAdmin):
    list_display = ("thumbnail", "__str__", "is_active", "order", "updated_at")
    list_display_links = ("thumbnail", "__str__")
    list_editable = ("is_active", "order")
    list_filter = ("is_active",)
    search_fields = ("title", "highlight", "description")
    fieldsets = (
        (
            "Text",
            {
                "fields": ("badge", "title", "highlight", "description"),
                "description": (
                    "Title is the big headline: keep it short, about 4 to 6 words. "
                    "Put the search keywords (CA, ACCA, CMA, Calicut) in the description, in one or two lines."
                ),
            },
        ),
        (
            "Photos",
            {
                "fields": ("background_image", "preview", "mobile_image", "mobile_preview"),
                "description": (
                    "Desktop and tablet: 2400 × 1350 px (16:9 landscape). "
                    "Phone (optional): 1080 × 1350 px (4:5 portrait); without it, phones show the desktop photo cropped. "
                    "Use sharp photos with the people in the middle or upper part: the text covers the bottom left."
                ),
            },
        ),
        (
            "Display",
            {
                "fields": ("is_active", "order"),
                "description": "All active banners rotate in the home page slider, lowest order number first. With one active banner there is no slider.",
            },
        ),
    )
    readonly_fields = ("preview", "mobile_preview")

    @admin.display(description="Photo")
    def thumbnail(self, obj):
        if obj.background_image:
            return format_html(
                '<img src="{}" alt="" style="width:96px;height:54px;object-fit:cover;border-radius:6px" />',
                obj.background_image.url,
            )
        return "—"

    @admin.display(description="Current photo")
    def preview(self, obj):
        if obj and obj.background_image:
            return format_html(
                '<img src="{}" alt="" style="max-width:420px;border-radius:12px" /><br>{} × {} px',
                obj.background_image.url,
                obj.background_width or "?",
                obj.background_height or "?",
            )
        return "No photo uploaded yet."

    @admin.display(description="Current phone image")
    def mobile_preview(self, obj):
        if obj and obj.mobile_image:
            return format_html(
                '<img src="{}" alt="" style="max-width:200px;border-radius:12px" /><br>{} × {} px',
                obj.mobile_image.url,
                obj.mobile_width or "?",
                obj.mobile_height or "?",
            )
        return "No phone image: phones show the desktop photo, cropped."


class HighlightInline(admin.TabularInline):
    model = CourseHighlight
    extra = 0
    fields = ("text", "order")


class ModuleInline(admin.StackedInline):
    model = CourseModule
    extra = 0
    fields = (("title", "order"), "description")


class FaqInline(admin.StackedInline):
    model = CourseFaq
    extra = 0
    fields = (("question", "order"), "answer")


@admin.register(Course)
class CourseAdmin(admin.ModelAdmin):
    inlines = (HighlightInline, ModuleInline, FaqInline)
    save_on_top = True
    list_display = ("thumbnail", "title", "course_type", "category", "is_active", "order", "updated_at")
    list_display_links = ("thumbnail", "title")
    list_editable = ("is_active", "order")
    list_filter = ("course_type", "category", "is_active")
    search_fields = ("title", "short_title", "summary")
    list_select_related = ("category",)
    prepopulated_fields = {"slug": ("title",)}
    fieldsets = (
        (None, {"fields": ("course_type", "title", "short_title", "slug", "summary")}),
        (
            "Short-term courses",
            {"fields": ("category", "icon"), "description": "Only used for short-term courses."},
        ),
        (
            "Photo",
            {"fields": ("image", "image_alt", "preview")},
        ),
        (
            "Course page",
            {
                "fields": ("overview", "why_title", "why_text", ("duration", "mode"), "awarding_body", "eligibility"),
                "description": "Shown on the course’s own page. Empty fields are hidden.",
            },
        ),
        ("Search engines (optional)", {"fields": ("seo_title", "seo_description"), "classes": ("collapse",)}),
        ("Display", {"fields": ("is_active", "order")}),
    )
    readonly_fields = ("preview",)

    @admin.display(description="Photo")
    def thumbnail(self, obj):
        if obj.image:
            return format_html(
                '<img src="{}" alt="" style="width:80px;height:52px;object-fit:cover;border-radius:6px" />',
                obj.image.url,
            )
        return "—"

    @admin.display(description="Current photo")
    def preview(self, obj):
        if obj and obj.image:
            return format_html(
                '<img src="{}" alt="" style="max-width:360px;border-radius:12px" /><br>{} × {} px',
                obj.image.url,
                obj.image_width or "?",
                obj.image_height or "?",
            )
        return "No photo uploaded yet."


@admin.register(CourseCategory)
class CourseCategoryAdmin(admin.ModelAdmin):
    list_display = ("name", "course_count", "is_active", "order")
    list_editable = ("is_active", "order")
    search_fields = ("name",)
    fields = ("name", "is_active", "order")

    def get_queryset(self, request):
        return super().get_queryset(request).annotate(n_courses=Count("courses"))

    @admin.display(description="Courses", ordering="n_courses")
    def course_count(self, obj):
        return obj.n_courses


@admin.register(Enquiry)
class EnquiryAdmin(admin.ModelAdmin):
    """Enquiries arrive from the website; staff only update the status and notes."""

    list_display = ("name", "phone", "interested_in", "status", "created_at")
    list_editable = ("status",)
    list_filter = ("status", "course_title", "created_at")
    search_fields = ("name", "phone", "email", "course_title")
    date_hierarchy = "created_at"
    fields = ("name", "phone", "email", "course_title", "message", "created_at", "status", "notes")
    readonly_fields = ("name", "phone", "email", "course_title", "message", "created_at")

    def has_add_permission(self, request):
        return False

    @admin.display(description="Course", ordering="course_title")
    def interested_in(self, obj):
        # contact-page enquiries may have no course picked
        return obj.course_title or "General enquiry"


@admin.register(Gallery)
class GalleryAdmin(admin.ModelAdmin):
    """Campus life photos. The first six active photos fill the mosaic; more appear below it."""

    list_display = ("thumbnail", "title", "is_active", "order", "updated_at")
    list_display_links = ("thumbnail", "title")
    list_editable = ("is_active", "order")
    list_filter = ("is_active",)
    search_fields = ("title", "image_alt")
    fieldsets = (
        (None, {"fields": ("title", "image", "preview", "image_alt")}),
        ("Display", {"fields": ("is_active", "order")}),
    )
    readonly_fields = ("preview",)

    @admin.display(description="Photo")
    def thumbnail(self, obj):
        if obj.image:
            return format_html(
                '<img src="{}" alt="" style="width:80px;height:56px;object-fit:cover;border-radius:6px" />',
                obj.image.url,
            )
        return "—"

    @admin.display(description="Current photo")
    def preview(self, obj):
        if obj and obj.image:
            return format_html(
                '<img src="{}" alt="" style="max-width:420px;border-radius:12px" /><br>{} × {} px',
                obj.image.url,
                obj.image_width or "?",
                obj.image_height or "?",
            )
        return "No photo uploaded yet."


@admin.register(Testimonial)
class TestimonialAdmin(admin.ModelAdmin):
    """Student reviews. Publish only real reviews, with the student's consent."""

    list_display = ("avatar", "name", "designation", "short_quote", "is_active", "order")
    list_display_links = ("avatar", "name")
    list_editable = ("is_active", "order")
    list_filter = ("is_active",)
    search_fields = ("name", "designation", "quote")
    fieldsets = (
        (None, {"fields": ("name", "designation", "photo", "title", "quote", "rating")}),
        ("Display", {"fields": ("is_active", "order")}),
    )

    @admin.display(description="Photo")
    def avatar(self, obj):
        if obj.photo:
            return format_html(
                '<img src="{}" alt="" style="width:40px;height:40px;object-fit:cover;border-radius:50%" />',
                obj.photo.url,
            )
        return "—"

    @admin.display(description="Review")
    def short_quote(self, obj):
        return obj.quote if len(obj.quote) <= 80 else obj.quote[:77].rstrip() + "…"


@admin.register(InstagramReel)
class InstagramReelAdmin(admin.ModelAdmin):
    """Reels for the home page "Instagram reels" section: link + cover picture."""

    list_display = ("thumb", "__str__", "plays_here", "is_active", "order", "updated_at")
    list_display_links = ("thumb", "__str__")
    list_editable = ("plays_here", "is_active", "order")
    list_filter = ("is_active", "plays_here")
    search_fields = ("caption", "url")
    fieldsets = (
        (
            None,
            {
                "fields": ("url", "cover", "cover_preview", "caption", "plays_here"),
                "description": (
                    "On Instagram, open the reel, tap ⋯ → Copy link and paste it below. "
                    "Cover picture: 1080 × 1920 px (9:16 portrait), e.g. a screenshot of the reel's cover. "
                    "The section shows on the home page once at least one reel is active."
                ),
            },
        ),
        ("Display", {"fields": ("is_active", "order")}),
    )
    readonly_fields = ("cover_preview",)

    @admin.display(description="Cover")
    def thumb(self, obj):
        if obj.cover:
            return format_html(
                '<img src="{}" alt="" style="width:36px;height:64px;object-fit:cover;border-radius:6px" />', obj.cover.url
            )
        return "—"

    @admin.display(description="Current cover")
    def cover_preview(self, obj):
        if obj and obj.cover:
            return format_html(
                '<img src="{}" alt="" style="max-width:180px;border-radius:12px" /><br>{} × {} px',
                obj.cover.url,
                obj.cover_width or "?",
                obj.cover_height or "?",
            )
        return "No cover uploaded yet."


@admin.register(TeamMember)
class TeamMemberAdmin(admin.ModelAdmin):
    """The "Our team" section of the About page. Only real people, with their consent."""

    list_display = ("avatar", "name", "role", "is_active", "order")
    list_display_links = ("avatar", "name")
    list_editable = ("is_active", "order")
    list_filter = ("is_active",)
    search_fields = ("name", "role", "qualifications")
    fieldsets = (
        (
            None,
            {
                "fields": ("name", "role", "qualifications", "bio", "photo", "photo_preview", "linkedin"),
                "description": "Photo: a portrait of 800 × 1000 px (4:5) with the face in the upper half. "
                "The section shows on the About page once at least one member is active.",
            },
        ),
        ("Display", {"fields": ("is_active", "order")}),
    )
    readonly_fields = ("photo_preview",)

    @admin.display(description="Photo")
    def avatar(self, obj):
        if obj.photo:
            return format_html(
                '<img src="{}" alt="" style="width:40px;height:50px;object-fit:cover;border-radius:6px" />', obj.photo.url
            )
        return "—"

    @admin.display(description="Current photo")
    def photo_preview(self, obj):
        if obj and obj.photo:
            return format_html(
                '<img src="{}" alt="" style="max-width:200px;border-radius:12px" /><br>{} × {} px',
                obj.photo.url,
                obj.photo_width or "?",
                obj.photo_height or "?",
            )
        return "No photo: the initials are shown."


@admin.register(Placement)
class PlacementAdmin(admin.ModelAdmin):
    """Placed students for the home page "Placements" section and the /placements page."""

    list_display = ("thumb", "student_name", "company", "role", "course", "is_active", "order")
    list_display_links = ("thumb", "student_name")
    list_editable = ("is_active", "order")
    list_filter = ("is_active", "course")
    search_fields = ("student_name", "company", "role", "course")
    fieldsets = (
        (
            None,
            {
                "fields": ("image", "image_preview", "student_name", "company", "role", "course", "link"),
                "description": (
                    "Poster: the placement post from Instagram, 1080 × 1350 px (4:5). Type the student's name (and "
                    "the company if known) for Google and screen readers, and paste the post link so the card opens "
                    "it. The section shows once at least one placement is active."
                ),
            },
        ),
        ("Display", {"fields": ("is_active", "order")}),
    )
    readonly_fields = ("image_preview",)

    @admin.display(description="Poster")
    def thumb(self, obj):
        if obj.image:
            return format_html(
                '<img src="{}" alt="" style="width:36px;height:64px;object-fit:cover;border-radius:6px" />', obj.image.url
            )
        return "—"

    @admin.display(description="Current poster")
    def image_preview(self, obj):
        if obj and obj.image:
            return format_html(
                '<img src="{}" alt="" style="max-width:200px;border-radius:12px" /><br>{} × {} px',
                obj.image.url,
                obj.image_width or "?",
                obj.image_height or "?",
            )
        return "No poster uploaded yet."


@admin.register(Faq)
class FaqAdmin(admin.ModelAdmin):
    """Site-wide FAQs. Questions about a single course are edited on that course."""

    list_display = ("question", "short_answer", "is_active", "order")
    list_editable = ("is_active", "order")
    list_filter = ("is_active",)
    search_fields = ("question", "answer")
    fieldsets = (
        (None, {"fields": ("question", "answer")}),
        ("Display", {"fields": ("is_active", "order")}),
    )

    @admin.display(description="Answer")
    def short_answer(self, obj):
        return obj.answer if len(obj.answer) <= 90 else obj.answer[:87].rstrip() + "…"


@admin.register(BlogPost)
class BlogPostAdmin(admin.ModelAdmin):
    """Blog articles, newest first. The latest three also appear on the home page."""

    list_display = ("thumbnail", "title", "topic", "published_at", "is_active")
    list_display_links = ("thumbnail", "title")
    list_editable = ("is_active",)
    list_filter = ("is_active", "topic")
    search_fields = ("title", "excerpt", "body")
    date_hierarchy = "published_at"
    prepopulated_fields = {"slug": ("title",)}
    readonly_fields = ("preview", "updated_at")

    class Media:
        css = {"all": ("content/admin/blog-editor.css",)}

    fieldsets = (
        (None, {"fields": ("title", "slug", "topic", "published_at", "excerpt")}),
        ("Featured image", {"fields": ("image", "image_alt", "preview")}),
        ("Article", {"fields": ("body",)}),
        ("Search engines (optional)", {"fields": ("seo_title", "seo_description"), "classes": ("collapse",)}),
        ("Display", {"fields": ("is_active", "updated_at")}),
    )

    @admin.display(description="Image")
    def thumbnail(self, obj):
        if obj.image:
            return format_html(
                '<img src="{}" alt="" style="width:72px;height:45px;object-fit:contain;background:#f4f5fa;border-radius:6px" />',
                obj.image.url,
            )
        return "—"

    @admin.display(description="Preview")
    def preview(self, obj):
        if obj and obj.image:
            return format_html('<img src="{}" alt="" style="max-width:360px;height:auto;border-radius:8px" />', obj.image.url)
        return "Save to see the image."
