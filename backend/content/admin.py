from django.contrib import admin
from django.db.models import Count
from django.utils.html import format_html

from .models import Course, CourseCategory, CourseFaq, CourseHighlight, CourseModule, Enquiry, HeroBanner

admin.site.site_header = "Capitus website admin"
admin.site.site_title = "Capitus admin"
admin.site.index_title = "Website content"


@admin.register(HeroBanner)
class HeroBannerAdmin(admin.ModelAdmin):
    list_display = ("thumbnail", "__str__", "is_active", "order", "updated_at")
    list_display_links = ("thumbnail", "__str__")
    list_editable = ("is_active", "order")
    list_filter = ("is_active",)
    search_fields = ("title", "highlight", "description")
    fieldsets = (
        ("Text", {"fields": ("badge", "title", "highlight", "description")}),
        ("Background photo", {"fields": ("background_image", "preview")}),
        ("Display", {"fields": ("is_active", "order")}),
    )
    readonly_fields = ("preview",)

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

    list_display = ("name", "phone", "course_title", "status", "created_at")
    list_editable = ("status",)
    list_filter = ("status", "course_title", "created_at")
    search_fields = ("name", "phone", "email", "course_title")
    date_hierarchy = "created_at"
    fields = ("name", "phone", "email", "course_title", "message", "created_at", "status", "notes")
    readonly_fields = ("name", "phone", "email", "course_title", "message", "created_at")

    def has_add_permission(self, request):
        return False
