from django.urls import path

from .views import CourseDetail, CourseList, EnquiryCreate, HeroBannerList

urlpatterns = [
    path("hero/", HeroBannerList.as_view(), name="hero"),
    path("courses/", CourseList.as_view(), name="courses"),
    path("courses/<slug:slug>/", CourseDetail.as_view(), name="course-detail"),
    path("enquiries/", EnquiryCreate.as_view(), name="enquiries"),
]
