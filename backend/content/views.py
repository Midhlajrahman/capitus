import hmac

from django.conf import settings
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.generics import CreateAPIView, ListAPIView, RetrieveAPIView
from rest_framework.response import Response
from rest_framework.throttling import SimpleRateThrottle

from .models import BlogPost, Brochure, Course, Faq, Gallery, HeroBanner, InstagramReel, PageSeo, Placement, Results, SiteSettings, TeamMember, Testimonial
from .serializers import (
    BlogPostDetailSerializer,
    BlogPostSerializer,
    BrochureSerializer,
    CourseDetailSerializer,
    CourseSerializer,
    EnquiryCreateSerializer,
    FaqSerializer,
    GallerySerializer,
    HeroBannerSerializer,
    PageSeoSerializer,
    ResultsSerializer,
    TestimonialSerializer,
    InstagramReelSerializer,
    TeamMemberSerializer,
    PlacementSerializer,
    SiteSettingsSerializer,
)


class HeroBannerList(ListAPIView):
    """Active hero slides, in display order."""

    serializer_class = HeroBannerSerializer
    pagination_class = None

    def get_queryset(self):
        return HeroBanner.objects.filter(is_active=True)


class BrochureDetail(RetrieveAPIView):
    """The active site-wide brochure, configured in the admin."""

    serializer_class = BrochureSerializer

    def get_object(self):
        return get_object_or_404(Brochure, pk=1, is_active=True)


class SiteSettingsDetail(RetrieveAPIView):
    """The site-wide contact details and social links."""

    serializer_class = SiteSettingsSerializer

    def get_object(self):
        return get_object_or_404(SiteSettings, pk=1)


class ResultsDetail(RetrieveAPIView):
    """The site-wide key figures (students, success rate)."""

    serializer_class = ResultsSerializer

    def get_object(self):
        return get_object_or_404(Results, pk=1)


class PageSeoList(ListAPIView):
    """Title, description and share image of every fixed page."""

    serializer_class = PageSeoSerializer
    pagination_class = None
    queryset = PageSeo.objects.filter(is_active=True)


class GalleryList(ListAPIView):
    """Active "Campus life" photos, in display order."""

    serializer_class = GallerySerializer
    pagination_class = None

    def get_queryset(self):
        return Gallery.objects.filter(is_active=True)


class TestimonialList(ListAPIView):
    """Active student reviews, in display order."""

    serializer_class = TestimonialSerializer
    pagination_class = None

    def get_queryset(self):
        return Testimonial.objects.filter(is_active=True)


class InstagramReelList(ListAPIView):
    """Active Instagram reels, in display order."""

    serializer_class = InstagramReelSerializer
    pagination_class = None

    def get_queryset(self):
        return InstagramReel.objects.filter(is_active=True)


class TeamMemberList(ListAPIView):
    """Active team members, in display order."""

    serializer_class = TeamMemberSerializer
    pagination_class = None

    def get_queryset(self):
        return TeamMember.objects.filter(is_active=True)


class PlacementList(ListAPIView):
    """Active placements, in display order."""

    serializer_class = PlacementSerializer
    pagination_class = None

    def get_queryset(self):
        return Placement.objects.filter(is_active=True)


class FaqList(ListAPIView):
    """Active site-wide FAQs, in display order."""

    serializer_class = FaqSerializer
    pagination_class = None

    def get_queryset(self):
        return Faq.objects.filter(is_active=True)


class BlogPostList(ListAPIView):
    """Active blog posts, newest first (card fields only)."""

    serializer_class = BlogPostSerializer
    pagination_class = None

    def get_queryset(self):
        return BlogPost.objects.filter(is_active=True)


class BlogPostDetail(RetrieveAPIView):
    """One active blog post with its article text; 404 if hidden or unknown."""

    serializer_class = BlogPostDetailSerializer
    lookup_field = "slug"

    def get_queryset(self):
        return BlogPost.objects.filter(is_active=True)


class CourseList(ListAPIView):
    """Active courses: professional first, then short-term, each in display order. Filter with ?type=."""

    serializer_class = CourseSerializer
    pagination_class = None

    def get_queryset(self):
        qs = Course.objects.filter(is_active=True).select_related("category")
        course_type = self.request.query_params.get("type")
        if course_type in Course.Type.values:
            qs = qs.filter(course_type=course_type)
        return qs  # model ordering: "professional" sorts before "short_term"


class CourseDetail(RetrieveAPIView):
    """One active course by slug, with its detail-page content."""

    serializer_class = CourseDetailSerializer
    lookup_field = "slug"
    queryset = Course.objects.filter(is_active=True).select_related("category").prefetch_related(
        "highlights", "modules", "faqs"
    )


def from_frontend(request) -> bool:
    """True when the request carries the secret shared with the Next.js server."""
    secret = settings.REVALIDATE_SECRET
    sent = request.headers.get("X-Frontend-Secret", "")
    return bool(secret) and hmac.compare_digest(sent.encode(), secret.encode())


class EnquiryThrottle(SimpleRateThrottle):
    """Limits enquiries per visitor. Forms are sent by the Next.js server, which passes the visitor's IP
    in X-Client-IP; that header is trusted only together with the shared secret."""

    scope = "enquiry"

    def get_cache_key(self, request, view):
        ident = request.headers.get("X-Client-IP", "").strip()[:64] if from_frontend(request) else ""
        return self.cache_format % {"scope": self.scope, "ident": ident or self.get_ident(request)}


class EnquiryCreate(CreateAPIView):
    """Website enquiry form. Spam-trap submissions get the same answer but are not saved."""

    serializer_class = EnquiryCreateSerializer
    throttle_classes = [EnquiryThrottle]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        if not serializer.validated_data.get("website"):
            serializer.save()
        return Response({"ok": True}, status=status.HTTP_201_CREATED)
