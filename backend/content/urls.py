from django.urls import path

from .views import (
    BlogPostDetail,
    BlogPostList,
    BrochureDetail,
    CourseDetail,
    CourseList,
    EnquiryCreate,
    FaqList,
    GalleryList,
    HeroBannerList,
    PageSeoList,
    ResultsDetail,
    TestimonialList,
    InstagramReelList,
    TeamMemberList,
    PlacementList,
    SiteSettingsDetail,
)

urlpatterns = [
    path("settings/", SiteSettingsDetail.as_view(), name="settings"),
    path("hero/", HeroBannerList.as_view(), name="hero"),
    path("brochure/", BrochureDetail.as_view(), name="brochure"),
    path("results/", ResultsDetail.as_view(), name="results"),
    path("seo/", PageSeoList.as_view(), name="seo"),
    path("gallery/", GalleryList.as_view(), name="gallery"),
    path("testimonials/", TestimonialList.as_view(), name="testimonials"),
    path("reels/", InstagramReelList.as_view(), name="reels"),
    path("team/", TeamMemberList.as_view(), name="team"),
    path("placements/", PlacementList.as_view(), name="placements"),
    path("blog/", BlogPostList.as_view(), name="blog"),
    path("blog/<slug:slug>/", BlogPostDetail.as_view(), name="blog-detail"),
    path("faqs/", FaqList.as_view(), name="faqs"),
    path("courses/", CourseList.as_view(), name="courses"),
    path("courses/<slug:slug>/", CourseDetail.as_view(), name="course-detail"),
    path("enquiries/", EnquiryCreate.as_view(), name="enquiries"),
]
