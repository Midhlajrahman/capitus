import re

from rest_framework import serializers

from .models import Course, CourseFaq, CourseHighlight, CourseModule, Enquiry, HeroBanner


def image_data(field, width, height, request=None):
    """{url, width, height} for an uploaded image (absolute URL), or None if empty."""
    if not field:
        return None
    url = request.build_absolute_uri(field.url) if request else field.url
    return {"url": url, "width": width, "height": height}


class HeroBannerSerializer(serializers.ModelSerializer):
    background_image = serializers.SerializerMethodField()

    class Meta:
        model = HeroBanner
        fields = ("id", "badge", "title", "highlight", "description", "background_image")

    def get_background_image(self, obj):
        return image_data(
            obj.background_image, obj.background_width, obj.background_height, self.context.get("request")
        )


class CourseSerializer(serializers.ModelSerializer):
    type = serializers.CharField(source="course_type")
    category = serializers.SerializerMethodField()
    image = serializers.SerializerMethodField()

    class Meta:
        model = Course
        fields = ("id", "type", "title", "short_title", "slug", "summary", "category", "icon", "image")

    def get_category(self, obj):
        cat = obj.category
        if obj.course_type != Course.Type.SHORT_TERM or not cat or not cat.is_active:
            return None
        return {"name": cat.name, "order": cat.order}

    def get_image(self, obj):
        data = image_data(obj.image, obj.image_width, obj.image_height, self.context.get("request"))
        if data:
            data["alt"] = obj.image_alt
        return data


class CourseDetailSerializer(CourseSerializer):
    """Everything for the course page: card fields plus the detail fields and inline lists."""

    highlights = serializers.SerializerMethodField()
    modules = serializers.SerializerMethodField()
    faqs = serializers.SerializerMethodField()

    class Meta(CourseSerializer.Meta):
        fields = CourseSerializer.Meta.fields + (
            "overview",
            "why_title",
            "why_text",
            "duration",
            "mode",
            "awarding_body",
            "eligibility",
            "seo_title",
            "seo_description",
            "highlights",
            "modules",
            "faqs",
        )

    def get_highlights(self, obj):
        return [h.text for h in obj.highlights.all()]

    def get_modules(self, obj):
        return [{"title": m.title, "description": m.description} for m in obj.modules.all()]

    def get_faqs(self, obj):
        return [{"question": f.question, "answer": f.answer} for f in obj.faqs.all()]


PHONE_RE = re.compile(r"^\+?[\d\s()-]{7,20}$")


class EnquiryCreateSerializer(serializers.ModelSerializer):
    """Website enquiry form. `course` is the course slug; `website` is a hidden spam trap (must stay empty)."""

    course = serializers.SlugRelatedField(
        slug_field="slug", queryset=Course.objects.filter(is_active=True), required=False, allow_null=True
    )
    website = serializers.CharField(required=False, allow_blank=True, write_only=True)

    class Meta:
        model = Enquiry
        fields = ("name", "phone", "email", "course", "message", "website")

    def validate_name(self, value):
        value = " ".join(value.split())
        if len(value) < 2:
            raise serializers.ValidationError("Please enter your name.")
        return value

    def validate_phone(self, value):
        value = value.strip()
        digits = re.sub(r"\D", "", value)
        if not PHONE_RE.match(value) or not 7 <= len(digits) <= 15:
            raise serializers.ValidationError("Please enter a valid phone number.")
        return value

    def validate_message(self, value):
        return value.strip()

    def create(self, validated_data):
        validated_data.pop("website", None)
        course = validated_data.get("course")
        validated_data["course_title"] = course.title if course else ""
        return super().create(validated_data)
