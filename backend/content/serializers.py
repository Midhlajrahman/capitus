import re

from rest_framework import serializers

from .models import (
    BlogPost,
    Brochure,
    Course,
    CourseFaq,
    CourseHighlight,
    CourseModule,
    Enquiry,
    Faq,
    Gallery,
    HeroBanner,
    InstagramReel,
    PageSeo,
    Placement,
    TeamMember,
    Results,
    SiteSettings,
    Testimonial,
)


def image_data(field, width, height, request=None):
    """{url, width, height} for an uploaded image (absolute URL), or None if empty."""
    if not field:
        return None
    url = request.build_absolute_uri(field.url) if request else field.url
    return {"url": url, "width": width, "height": height}


class BrochureSerializer(serializers.ModelSerializer):
    url = serializers.SerializerMethodField()

    class Meta:
        model = Brochure
        fields = ("url",)

    def get_url(self, obj):
        url = obj.url
        if not url:
            return None
        request = self.context.get("request")
        return request.build_absolute_uri(url) if request and url.startswith("/") else url


class SiteSettingsSerializer(serializers.ModelSerializer):
    class Meta:
        model = SiteSettings
        fields = (
            "phone",
            "whatsapp",
            "whatsapp_message",
            "email",
            "address",
            "city",
            "state",
            "postal_code",
            "short_address",
            "map_url",
            "opening_hours",
            "instagram",
            "facebook",
            "linkedin",
            "youtube",
        )


class ResultsSerializer(serializers.ModelSerializer):
    class Meta:
        model = Results
        fields = ("students", "success_rate")


class PageSeoSerializer(serializers.ModelSerializer):
    title = serializers.CharField(source="seo_title")
    description = serializers.CharField(source="seo_description")
    image = serializers.SerializerMethodField()

    class Meta:
        model = PageSeo
        fields = ("page", "title", "description", "image")

    def get_image(self, obj):
        return image_data(obj.share_image, obj.share_image_width, obj.share_image_height, self.context.get("request"))


class HeroBannerSerializer(serializers.ModelSerializer):
    background_image = serializers.SerializerMethodField()
    mobile_image = serializers.SerializerMethodField()

    class Meta:
        model = HeroBanner
        fields = ("id", "badge", "title", "highlight", "description", "background_image", "mobile_image")

    def get_background_image(self, obj):
        return image_data(
            obj.background_image, obj.background_width, obj.background_height, self.context.get("request")
        )

    def get_mobile_image(self, obj):
        return image_data(obj.mobile_image, obj.mobile_width, obj.mobile_height, self.context.get("request"))


class GallerySerializer(serializers.ModelSerializer):
    image = serializers.SerializerMethodField()

    class Meta:
        model = Gallery
        fields = ("id", "title", "image")

    def get_image(self, obj):
        data = image_data(obj.image, obj.image_width, obj.image_height, self.context.get("request"))
        return {**data, "alt": obj.image_alt} if data else None


class TestimonialSerializer(serializers.ModelSerializer):
    photo = serializers.SerializerMethodField()

    class Meta:
        model = Testimonial
        fields = ("id", "name", "designation", "title", "quote", "rating", "photo")

    def get_photo(self, obj):
        if not obj.photo:
            return None
        request = self.context.get("request")
        return request.build_absolute_uri(obj.photo.url) if request else obj.photo.url


class InstagramReelSerializer(serializers.ModelSerializer):
    cover = serializers.SerializerMethodField()

    class Meta:
        model = InstagramReel
        fields = ("id", "url", "shortcode", "caption", "cover", "plays_here")

    def get_cover(self, obj):
        return image_data(obj.cover, obj.cover_width, obj.cover_height, self.context.get("request"))


class TeamMemberSerializer(serializers.ModelSerializer):
    qualifications = serializers.SerializerMethodField()
    photo = serializers.SerializerMethodField()

    class Meta:
        model = TeamMember
        fields = ("id", "name", "role", "qualifications", "bio", "photo", "linkedin")

    def get_qualifications(self, obj):
        return [q.strip() for q in obj.qualifications.split(",") if q.strip()]

    def get_photo(self, obj):
        return image_data(obj.photo, obj.photo_width, obj.photo_height, self.context.get("request"))


class PlacementSerializer(serializers.ModelSerializer):
    image = serializers.SerializerMethodField()

    class Meta:
        model = Placement
        fields = ("id", "student_name", "company", "role", "course", "image", "link")

    def get_image(self, obj):
        return image_data(obj.image, obj.image_width, obj.image_height, self.context.get("request"))


class FaqSerializer(serializers.ModelSerializer):
    class Meta:
        model = Faq
        fields = ("id", "question", "answer")


class BlogPostSerializer(serializers.ModelSerializer):
    """Card fields for the blog lists (no article text)."""

    image = serializers.SerializerMethodField()

    class Meta:
        model = BlogPost
        fields = ("id", "slug", "title", "topic", "excerpt", "image", "published_at", "updated_at")

    def get_image(self, obj):
        data = image_data(obj.image, obj.image_width, obj.image_height, self.context.get("request"))
        if data:
            data["alt"] = obj.image_alt
        return data


class BlogPostDetailSerializer(BlogPostSerializer):
    class Meta(BlogPostSerializer.Meta):
        fields = BlogPostSerializer.Meta.fields + ("body", "seo_title", "seo_description")


class CourseSerializer(serializers.ModelSerializer):
    type = serializers.CharField(source="course_type")
    category = serializers.SerializerMethodField()
    image = serializers.SerializerMethodField()

    class Meta:
        model = Course
        fields = ("id", "type", "title", "short_title", "slug", "summary", "category", "icon", "image", "updated_at")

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
