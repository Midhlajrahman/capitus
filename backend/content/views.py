import hmac

from django.conf import settings
from rest_framework import status
from rest_framework.generics import CreateAPIView, ListAPIView, RetrieveAPIView
from rest_framework.response import Response
from rest_framework.throttling import SimpleRateThrottle

from .models import Course, HeroBanner
from .serializers import CourseDetailSerializer, CourseSerializer, EnquiryCreateSerializer, HeroBannerSerializer


class HeroBannerList(ListAPIView):
    """Active hero slides, in display order."""

    serializer_class = HeroBannerSerializer
    pagination_class = None

    def get_queryset(self):
        return HeroBanner.objects.filter(is_active=True)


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
