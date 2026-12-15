import io
import shutil
import tempfile
from pathlib import Path
from unittest import mock

from django.contrib.auth import get_user_model
from django.core.exceptions import ValidationError
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import TestCase, override_settings
from django.urls import reverse
from django.utils import timezone
from PIL import Image

from .models import HeroBanner

MEDIA = tempfile.mkdtemp()


def make_image(name="hero.jpg", size=(64, 32)):
    buf = io.BytesIO()
    Image.new("RGB", size, "navy").save(buf, "JPEG")
    return SimpleUploadedFile(name, buf.getvalue(), content_type="image/jpeg")


def make_banner(**kw):
    data = {"title": "Title", "description": "Text", "background_image": make_image()}
    data.update(kw)
    return HeroBanner.objects.create(**data)


@override_settings(MEDIA_ROOT=MEDIA, FRONTEND_REVALIDATE_URL="", REVALIDATE_SECRET="")
class HeroApiTests(TestCase):
    @classmethod
    def tearDownClass(cls):
        super().tearDownClass()
        shutil.rmtree(MEDIA, ignore_errors=True)

    def test_empty_list(self):
        res = self.client.get("/api/v1/hero/")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.json(), [])

    def test_active_slides_in_order(self):
        make_banner(title="Second", order=2)
        make_banner(title="First", order=1)
        make_banner(title="Hidden", order=0, is_active=False)
        titles = [s["title"] for s in self.client.get("/api/v1/hero/").json()]
        self.assertEqual(titles, ["First", "Second"])

    def test_image_url_and_size(self):
        make_banner()
        img = self.client.get("/api/v1/hero/").json()[0]["background_image"]
        self.assertTrue(img["url"].startswith("http://testserver/media/hero/"))
        self.assertEqual((img["width"], img["height"]), (64, 32))

    def test_phone_image_optional(self):
        make_banner()
        self.assertIsNone(self.client.get("/api/v1/hero/").json()[0]["mobile_image"])
        make_banner(title="With phone image", order=1, mobile_image=make_image("phone.jpg", size=(40, 50)))
        img = self.client.get("/api/v1/hero/").json()[1]["mobile_image"]
        self.assertTrue(img["url"].startswith("http://testserver/media/hero/"))
        self.assertEqual((img["width"], img["height"]), (40, 50))

    def test_read_only(self):
        self.assertEqual(self.client.post("/api/v1/hero/", {}).status_code, 405)

    def test_title_description_image_required(self):
        with self.assertRaises(ValidationError) as ctx:
            HeroBanner().full_clean()
        self.assertTrue({"title", "description", "background_image"} <= set(ctx.exception.message_dict))

    def test_rejects_non_image_extension(self):
        b = HeroBanner(title="t", description="d")
        b.background_image = SimpleUploadedFile("x.svg", b"<svg/>", content_type="image/svg+xml")
        with self.assertRaises(ValidationError):
            b.full_clean()

    def test_missing_file_does_not_break_api(self):
        b = make_banner()
        b.background_image.storage.delete(b.background_image.name)
        HeroBanner.objects.filter(pk=b.pk).update(background_width=None, background_height=None)
        self.assertEqual(self.client.get("/api/v1/hero/").status_code, 200)

    def test_replaced_and_deleted_images_are_removed(self):
        b = make_banner()
        old = b.background_image
        b.background_image = make_image("b.jpg")
        with self.captureOnCommitCallbacks(execute=True):
            b.save()
        self.assertFalse(old.storage.exists(old.name))
        current = b.background_image
        with self.captureOnCommitCallbacks(execute=True):
            b.delete()
        self.assertFalse(current.storage.exists(current.name))

    @override_settings(FRONTEND_REVALIDATE_URL="http://frontend/api/revalidate", REVALIDATE_SECRET="s3cret")
    def test_save_and_delete_trigger_revalidation(self):
        with mock.patch("content.revalidate.threading.Thread") as thread:
            with self.captureOnCommitCallbacks(execute=True):
                b = make_banner()
            with self.captureOnCommitCallbacks(execute=True):
                b.delete()
        self.assertEqual(thread.call_count, 2)
        self.assertEqual(thread.call_args.kwargs["args"], (["hero"],))


@override_settings(FRONTEND_REVALIDATE_URL="", REVALIDATE_SECRET="")
class ResultsApiTests(TestCase):
    def test_seeded_and_edited_in_place(self):
        from .models import Results

        self.assertEqual(self.client.get("/api/v1/results/").json(), {"students": 500, "success_rate": 80})
        self.client.force_login(get_user_model().objects.create_superuser("admin", password="x"))
        url = reverse("admin:content_results_change", args=[1])
        self.assertEqual(self.client.get(url).status_code, 200)
        self.assertEqual(self.client.post(url, {"students": 750, "success_rate": 85}).status_code, 302)
        self.assertEqual(self.client.get(reverse("admin:content_results_add")).status_code, 403)  # one record only
        self.assertEqual(Results.objects.count(), 1)
        self.assertEqual(self.client.get("/api/v1/results/").json(), {"students": 750, "success_rate": 85})

    def test_success_rate_is_a_percentage(self):
        from .models import Results

        with self.assertRaises(ValidationError):
            Results(students=500, success_rate=101).full_clean()


@override_settings(MEDIA_ROOT=MEDIA, FRONTEND_REVALIDATE_URL="", REVALIDATE_SECRET="")
class PageSeoApiTests(TestCase):
    def test_every_page_is_seeded_within_google_limits(self):
        from .models import PageSeo

        data = self.client.get("/api/v1/seo/").json()
        self.assertEqual([p["page"] for p in data], PageSeo.Page.values)
        for seo in PageSeo.objects.all():
            seo.full_clean()

    def test_edited_in_admin_with_share_image_and_revalidated(self):
        self.client.force_login(get_user_model().objects.create_superuser("admin", password="x"))
        url = reverse("admin:content_pageseo_change", args=[2])
        self.assertEqual(self.client.get(url).status_code, 200)
        with mock.patch("content.signals.revalidate") as revalidate, self.captureOnCommitCallbacks(execute=True):
            res = self.client.post(url, {"seo_title": "New", "seo_description": "Text", "share_image": make_image()})
        self.assertEqual(res.status_code, 302)
        revalidate.assert_called_with(("seo",))
        about = next(p for p in self.client.get("/api/v1/seo/").json() if p["page"] == "about")
        self.assertEqual((about["title"], about["description"]), ("New", "Text"))
        self.assertTrue(about["image"]["url"].startswith("http://testserver/media/seo/"))
        self.assertEqual((about["image"]["width"], about["image"]["height"]), (64, 32))

    def test_pages_cannot_be_added_or_deleted_and_api_is_read_only(self):
        self.client.force_login(get_user_model().objects.create_superuser("admin", password="x"))
        self.assertEqual(self.client.get(reverse("admin:content_pageseo_add")).status_code, 403)
        self.assertEqual(self.client.get(reverse("admin:content_pageseo_delete", args=[1])).status_code, 403)
        self.assertEqual(self.client.post("/api/v1/seo/", {}).status_code, 405)


@override_settings(MEDIA_ROOT=MEDIA, FRONTEND_REVALIDATE_URL="", REVALIDATE_SECRET="")
class CourseApiTests(TestCase):
    def setUp(self):
        from .models import Course, CourseCategory

        self.Course = Course
        self.acc = CourseCategory.objects.create(name="Accounting", order=1)
        Course.objects.create(course_type="short_term", title="Tally", slug="tally", summary="s",
                              category=self.acc, icon="calculator", order=1)
        Course.objects.create(course_type="professional", title="ACCA", slug="acca", summary="s", order=2)
        Course.objects.create(course_type="professional", title="CA", slug="ca", summary="s", order=1)
        Course.objects.create(course_type="professional", title="Hidden", slug="hidden", summary="s", is_active=False)

    def test_professional_first_then_short_term_in_order(self):
        data = self.client.get("/api/v1/courses/").json()
        self.assertEqual([c["slug"] for c in data], ["ca", "acca", "tally"])
        self.assertEqual(data[2]["category"], {"name": "Accounting", "order": 1})
        self.assertEqual(data[2]["type"], "short_term")
        self.assertIsNone(data[0]["category"])
        self.assertIsNone(data[0]["image"])

    def test_filter_by_type(self):
        data = self.client.get("/api/v1/courses/?type=short_term").json()
        self.assertEqual([c["slug"] for c in data], ["tally"])

    def test_inactive_category_is_hidden(self):
        self.acc.is_active = False
        self.acc.save()
        self.assertIsNone(self.client.get("/api/v1/courses/?type=short_term").json()[0]["category"])

    def test_photo_needs_description(self):
        c = self.Course(course_type="professional", title="X", slug="x", summary="s", image=make_image())
        with self.assertRaises(ValidationError) as ctx:
            c.full_clean()
        self.assertIn("image_alt", ctx.exception.message_dict)

    def test_image_has_size_and_alt(self):
        self.Course.objects.create(course_type="professional", title="CMA", slug="cma", summary="s",
                                   image=make_image(size=(40, 20)), image_alt="CMA class")
        img = next(c for c in self.client.get("/api/v1/courses/").json() if c["slug"] == "cma")["image"]
        self.assertEqual((img["width"], img["height"], img["alt"]), (40, 20, "CMA class"))

    def test_import_command_is_idempotent(self):
        from django.core.management import call_command

        call_command("import_courses", stdout=io.StringIO())
        call_command("import_courses", stdout=io.StringIO())
        self.assertEqual(self.Course.objects.filter(course_type="short_term").count(), 11)
        self.assertEqual(self.Course.objects.get(slug="tally").icon, "calculator")

    def test_import_course_details_keeps_admin_edits(self):
        from django.core.management import call_command

        call_command("import_courses", stdout=io.StringIO())
        tally = self.Course.objects.get(slug="tally")
        tally.duration = "6 weeks"  # edited in the admin
        tally.save()
        call_command("import_course_details", stdout=io.StringIO())
        call_command("import_course_details", stdout=io.StringIO())  # idempotent
        tally.refresh_from_db()
        self.assertEqual(tally.duration, "6 weeks")
        self.assertTrue(tally.overview.startswith("Build practical accounting skills"))
        self.assertEqual(tally.modules.count(), 7)
        cma = self.Course.objects.get(slug="cma-india")
        self.assertEqual(cma.awarding_body[:5], "ICMAI")
        self.assertTrue(cma.why_title.startswith("Why CMA"))
        self.assertNotIn(cma.why_text[:40], cma.overview)  # "why" text is its own section, not repeated
        self.assertEqual(self.client.get("/api/v1/courses/cma-india/").json()["why_title"], cma.why_title)

        call_command("import_course_details", overwrite=True, stdout=io.StringIO())
        tally.refresh_from_db()
        self.assertEqual(tally.duration, "1 month")
        self.assertEqual(tally.faqs.count(), 1)

    def test_detail_by_slug_with_lists(self):
        from .models import CourseFaq, CourseHighlight, CourseModule

        ca = self.Course.objects.get(slug="ca")
        ca.duration = "3 years"
        ca.save()
        CourseHighlight.objects.create(course=ca, text="Second", order=2)
        CourseHighlight.objects.create(course=ca, text="First", order=1)
        CourseModule.objects.create(course=ca, title="Foundation")
        CourseFaq.objects.create(course=ca, question="Q?", answer="A.")
        data = self.client.get("/api/v1/courses/ca/").json()
        self.assertEqual(data["duration"], "3 years")
        self.assertEqual(data["highlights"], ["First", "Second"])
        self.assertEqual(data["modules"], [{"title": "Foundation", "description": ""}])
        self.assertEqual(data["faqs"], [{"question": "Q?", "answer": "A."}])

    def test_detail_hides_inactive_and_unknown(self):
        self.assertEqual(self.client.get("/api/v1/courses/hidden/").status_code, 404)
        self.assertEqual(self.client.get("/api/v1/courses/nope/").status_code, 404)

    @override_settings(FRONTEND_REVALIDATE_URL="http://frontend/api/revalidate", REVALIDATE_SECRET="s3cret")
    def test_inline_item_change_revalidates_courses(self):
        from .models import CourseHighlight

        with mock.patch("content.revalidate.threading.Thread") as thread:
            with self.captureOnCommitCallbacks(execute=True):
                CourseHighlight.objects.create(course=self.Course.objects.get(slug="ca"), text="x")
        self.assertEqual(thread.call_args.kwargs["args"], (["courses"],))

    def test_reserved_slugs_rejected(self):
        for slug in ("professional", "short-term"):
            c = self.Course(course_type="professional", title="X", slug=slug, summary="s")
            with self.assertRaises(ValidationError) as ctx:
                c.full_clean()
            self.assertIn("slug", ctx.exception.message_dict)


class EnquiryApiTests(TestCase):
    URL = "/api/v1/enquiries/"

    def setUp(self):
        from django.core.cache import cache

        from .models import Course, Enquiry

        cache.clear()  # throttle history
        self.Enquiry = Enquiry
        Course.objects.create(course_type="professional", title="CA Coaching", slug="ca", summary="s")
        Course.objects.create(course_type="professional", title="Old", slug="old", summary="s", is_active=False)

    def post(self, data, **headers):
        return self.client.post(self.URL, data, content_type="application/json", headers=headers)

    def test_saves_valid_enquiry_with_course_title(self):
        res = self.post({"name": "  Asha   K ", "phone": "+91 98470 12345", "course": "ca", "message": " Fees? "})
        self.assertEqual(res.status_code, 201)
        self.assertEqual(res.json(), {"ok": True})
        e = self.Enquiry.objects.get()
        self.assertEqual((e.name, e.course_title, e.message, e.status), ("Asha K", "CA Coaching", "Fees?", "new"))

    def test_general_enquiry_from_contact_page_needs_no_course(self):
        res = self.post({"name": "Ravi", "phone": "9847012345", "course": None, "message": "Batch timings?"})
        self.assertEqual(res.status_code, 201)
        e = self.Enquiry.objects.get()
        self.assertEqual((e.course, e.course_title, str(e)), (None, "", "Ravi – general"))

    def test_rejects_bad_phone_name_email_and_inactive_course(self):
        res = self.post({"name": "A", "phone": "12ab", "email": "nope", "course": "old"})
        self.assertEqual(res.status_code, 400)
        self.assertEqual(set(res.json()), {"name", "phone", "email", "course"})
        self.assertFalse(self.Enquiry.objects.exists())

    def test_spam_trap_answers_ok_but_saves_nothing(self):
        res = self.post({"name": "Bot", "phone": "9847012345", "website": "http://spam"})
        self.assertEqual(res.status_code, 201)
        self.assertFalse(self.Enquiry.objects.exists())

    def test_cannot_list_or_read(self):
        self.assertEqual(self.client.get(self.URL).status_code, 405)

    @override_settings(REVALIDATE_SECRET="s3cret")
    def test_throttled_per_visitor_ip_from_frontend(self):
        ok = {"name": "Asha", "phone": "9847012345"}
        for _ in range(5):
            self.assertEqual(self.post(ok, **{"X-Frontend-Secret": "s3cret", "X-Client-IP": "1.1.1.1"}).status_code, 201)
        self.assertEqual(self.post(ok, **{"X-Frontend-Secret": "s3cret", "X-Client-IP": "1.1.1.1"}).status_code, 429)
        # another visitor behind the same Next.js server is not blocked
        self.assertEqual(self.post(ok, **{"X-Frontend-Secret": "s3cret", "X-Client-IP": "2.2.2.2"}).status_code, 201)
        # without the secret the client IP header is ignored: all count against the connection address
        for i in range(5):
            self.assertEqual(self.post(ok, **{"X-Client-IP": f"3.3.3.{i}"}).status_code, 201)
        self.assertEqual(self.post(ok, **{"X-Client-IP": "4.4.4.4"}).status_code, 429)


@override_settings(MEDIA_ROOT=MEDIA, FRONTEND_REVALIDATE_URL="", REVALIDATE_SECRET="")
class GalleryApiTests(TestCase):
    def setUp(self):
        from .models import Gallery

        self.Gallery = Gallery

    def add(self, **kw):
        data = {"title": "Classroom", "image": make_image("g.jpg"), "image_alt": "Students in a classroom at Capitus"}
        data.update(kw)
        return self.Gallery.objects.create(**data)

    def test_active_photos_in_order_with_alt_and_size(self):
        self.add(title="Second", order=2)
        self.add(title="First", order=1)
        self.add(title="Hidden", order=0, is_active=False)
        data = self.client.get("/api/v1/gallery/").json()
        self.assertEqual([p["title"] for p in data], ["First", "Second"])
        img = data[0]["image"]
        self.assertTrue(img["url"].startswith("http://testserver/media/gallery/"))
        self.assertEqual((img["width"], img["height"], img["alt"]), (64, 32, "Students in a classroom at Capitus"))

    def test_title_image_and_description_required(self):
        with self.assertRaises(ValidationError) as ctx:
            self.Gallery().full_clean()
        self.assertTrue({"title", "image", "image_alt"} <= set(ctx.exception.message_dict))

    def test_read_only(self):
        self.assertEqual(self.client.post("/api/v1/gallery/", {}).status_code, 405)

    @override_settings(FRONTEND_REVALIDATE_URL="http://frontend/api/revalidate", REVALIDATE_SECRET="s3cret")
    def test_save_revalidates_gallery(self):
        with mock.patch("content.revalidate.threading.Thread") as thread:
            with self.captureOnCommitCallbacks(execute=True):
                self.add()
        self.assertEqual(thread.call_args.kwargs["args"], (["gallery"],))


@override_settings(MEDIA_ROOT=MEDIA, FRONTEND_REVALIDATE_URL="", REVALIDATE_SECRET="")
class TestimonialApiTests(TestCase):
    def setUp(self):
        from .models import Testimonial

        self.Testimonial = Testimonial

    def test_active_reviews_in_order_with_photo_url(self):
        self.Testimonial.objects.create(name="B", quote="Two", order=2)
        self.Testimonial.objects.create(name="A", quote="One", order=1, photo=make_image("a.jpg"), rating=5)
        self.Testimonial.objects.create(name="Hidden", quote="x", order=0, is_active=False)
        data = self.client.get("/api/v1/testimonials/").json()
        self.assertEqual([t["name"] for t in data], ["A", "B"])
        self.assertTrue(data[0]["photo"].startswith("http://testserver/media/testimonials/"))
        self.assertEqual((data[0]["rating"], data[1]["photo"], data[1]["designation"]), (5, None, "Student"))

    def test_rating_must_be_1_to_5(self):
        with self.assertRaises(ValidationError):
            self.Testimonial(name="A", quote="x", rating=6).full_clean()

    def test_read_only(self):
        self.assertEqual(self.client.post("/api/v1/testimonials/", {}).status_code, 405)

    def test_import_adds_once_and_keeps_admin_edits(self):
        from django.core.management import call_command

        photos = tempfile.mkdtemp()
        try:
            call_command("import_testimonials", photos=Path(photos), stdout=io.StringIO())
            self.assertEqual(self.Testimonial.objects.count(), 12)
            first = self.Testimonial.objects.order_by("order").first()
            first.quote = "Edited in admin"
            first.save()
            call_command("import_testimonials", photos=Path(photos), stdout=io.StringIO())
            self.assertEqual(self.Testimonial.objects.count(), 12)
            self.assertEqual(self.Testimonial.objects.get(pk=first.pk).quote, "Edited in admin")
        finally:
            shutil.rmtree(photos, ignore_errors=True)


@override_settings(FRONTEND_REVALIDATE_URL="", REVALIDATE_SECRET="")
class FaqApiTests(TestCase):
    def setUp(self):
        from .models import Faq

        self.Faq = Faq

    def test_seeded_with_the_sites_questions(self):
        self.assertEqual(self.Faq.objects.count(), 6)
        self.assertEqual(self.Faq.objects.first().question, "Which course is right for me: CA, ACCA or CMA?")

    def test_active_faqs_in_order(self):
        self.Faq.objects.all().delete()
        self.Faq.objects.create(question="Second?", answer="B", order=2)
        self.Faq.objects.create(question="First?", answer="A", order=1)
        self.Faq.objects.create(question="Hidden?", answer="x", order=0, is_active=False)
        data = self.client.get("/api/v1/faqs/").json()
        self.assertEqual([f["question"] for f in data], ["First?", "Second?"])
        self.assertEqual(set(data[0]), {"id", "question", "answer"})

    def test_saving_revalidates_the_faq_tag(self):
        with mock.patch("content.signals.revalidate") as revalidate, self.captureOnCommitCallbacks(execute=True):
            self.Faq.objects.create(question="Q?", answer="A")
        revalidate.assert_called_once_with(("faqs",))

    def test_read_only(self):
        self.assertEqual(self.client.post("/api/v1/faqs/", {}).status_code, 405)


@override_settings(MEDIA_ROOT=MEDIA, FRONTEND_REVALIDATE_URL="", REVALIDATE_SECRET="")
class BlogApiTests(TestCase):
    def setUp(self):
        from .models import BlogPost

        self.BlogPost = BlogPost

    def make(self, slug, **kw):
        data = {"title": slug.title(), "slug": slug, "topic": "ACCA", "excerpt": "Short.", "body": "<h2>Hi</h2><p>Text.</p>"}
        data.update(kw)
        return self.BlogPost.objects.create(image=make_image(f"{slug}.jpg"), **data)

    def test_list_newest_first_without_article_text(self):
        from datetime import date

        self.make("older", published_at=date(2025, 1, 1))
        self.make("newer", published_at=date(2026, 1, 1))
        self.make("hidden", is_active=False)
        data = self.client.get("/api/v1/blog/").json()
        self.assertEqual([p["slug"] for p in data], ["newer", "older"])
        self.assertNotIn("body", data[0])
        self.assertEqual((data[0]["image"]["width"], data[0]["image"]["height"]), (64, 32))
        self.assertTrue(data[0]["image"]["url"].startswith("http://testserver/media/blog/"))

    def test_detail_has_article_and_hides_inactive(self):
        self.make("post", seo_title="SEO")
        self.make("draft", is_active=False)
        data = self.client.get("/api/v1/blog/post/").json()
        self.assertEqual((data["body"], data["seo_title"]), ("<h2>Hi</h2><p>Text.</p>", "SEO"))
        self.assertEqual(self.client.get("/api/v1/blog/draft/").status_code, 404)

    def test_article_html_is_cleaned_on_save(self):
        post = self.make(
            "post",
            body='<h2 style="color:red" onclick="x()">Hi</h2><script>alert(1)</script><h1>Big</h1>'
            '<p><a href="javascript:alert(1)">bad</a> <a href="/courses/acca">ok</a> <img src="x.png"></p>'
            "<table><tbody><tr><td>cell</td></tr></tbody></table>",
        )
        post.refresh_from_db()
        self.assertEqual(
            post.body,
            "<h2>Hi</h2>Big<p><a>bad</a> <a href=\"/courses/acca\">ok</a> </p>"
            "<table><tbody><tr><td>cell</td></tr></tbody></table>",
        )

    def test_saving_revalidates_the_blog_tag(self):
        with mock.patch("content.signals.revalidate") as revalidate, self.captureOnCommitCallbacks(execute=True):
            self.make("post")
        revalidate.assert_called_once_with(("blog",))

    def test_import_adds_once_and_keeps_admin_edits(self):
        from django.core.management import call_command

        images = Path(tempfile.mkdtemp())
        try:
            posts = __import__("json").loads(
                (Path(__file__).parent / "management" / "commands" / "data" / "blog_posts.json").read_text(encoding="utf-8")
            )
            for p in posts:
                Image.new("RGB", (40, 25), "navy").save(images / p["image"])
            call_command("import_blog", images=images, stdout=io.StringIO())
            self.assertEqual(self.BlogPost.objects.count(), len(posts))
            # search text filled in, and "last changed" is the article's own date, not today
            imported = self.BlogPost.objects.get(slug=posts[1]["slug"])
            self.assertEqual(imported.seo_description, posts[1]["seo_description"])
            self.assertEqual(imported.updated_at.isoformat(), posts[1]["modified"])
            # an article imported before the search text existed is completed, without touching admin edits
            self.BlogPost.objects.filter(pk=imported.pk).update(seo_title="Mine", seo_description="", updated_at=timezone.now())
            call_command("import_blog", images=images, stdout=io.StringIO())
            imported.refresh_from_db()
            self.assertEqual(imported.seo_title, "Mine")
            self.assertEqual(imported.seo_description, posts[1]["seo_description"])
            self.assertEqual(imported.updated_at.isoformat(), posts[1]["modified"])
            first = self.BlogPost.objects.get(slug=posts[0]["slug"])
            first.title = "Edited"
            first.save()
            call_command("import_blog", images=images, stdout=io.StringIO())
            self.assertEqual(self.BlogPost.objects.count(), len(posts))
            self.assertEqual(self.BlogPost.objects.get(slug=posts[0]["slug"]).title, "Edited")
        finally:
            shutil.rmtree(images, ignore_errors=True)

    def test_admin_pages_load(self):
        from django.contrib.auth import get_user_model

        self.client.force_login(get_user_model().objects.create_superuser("admin", "a@example.com", "x"))
        post = self.make("post")
        for url in ("/admin/content/blogpost/", "/admin/content/blogpost/add/", f"/admin/content/blogpost/{post.pk}/change/"):
            self.assertEqual(self.client.get(url).status_code, 200, url)


@override_settings(MEDIA_ROOT=MEDIA, FRONTEND_REVALIDATE_URL="", REVALIDATE_SECRET="")
class InstagramReelApiTests(TestCase):
    def make(self, **kw):
        from .models import InstagramReel

        data = {"url": "https://www.instagram.com/reel/DAbc123xyz/", "cover": make_image("cover.jpg", size=(36, 64))}
        data.update(kw)
        return InstagramReel.objects.create(**data)

    def test_active_reels_in_order_with_shortcode_and_cover(self):
        self.make(caption="Second", order=2, url="https://www.instagram.com/reel/Second12/?igsh=abc")
        self.make(caption="First", order=1)
        self.make(caption="Hidden", is_active=False)
        data = self.client.get("/api/v1/reels/").json()
        self.assertEqual([r["caption"] for r in data], ["First", "Second"])
        self.assertEqual([r["shortcode"] for r in data], ["DAbc123xyz", "Second12"])
        self.assertEqual((data[0]["cover"]["width"], data[0]["cover"]["height"]), (36, 64))
        self.assertTrue(data[0]["cover"]["url"].startswith("http://testserver/media/reels/"))
        self.assertTrue(data[0]["plays_here"])

    def test_only_instagram_reel_or_post_links(self):
        from .models import InstagramReel, instagram_shortcode

        for good in (
            "https://www.instagram.com/reel/DAbc123xyz/",
            "https://instagram.com/reels/DAbc123xyz",
            "https://www.instagram.com/p/DAbc123xyz/?utm_source=ig_web_copy_link",
            "https://www.instagram.com/capitus_hub_/reel/DAbc123xyz/",
        ):
            self.assertEqual(instagram_shortcode(good), "DAbc123xyz", good)
        for bad in ("https://www.instagram.com/capitus_hub_/", "https://example.com/reel/DAbc123xyz/", "http://instagram.com/reel/DAbc123xyz/"):
            self.assertEqual(instagram_shortcode(bad), "", bad)
            reel = InstagramReel(url=bad, cover=make_image())
            with self.assertRaises(ValidationError):
                reel.full_clean()

    def test_admin_pages_load(self):
        from django.contrib.auth import get_user_model

        self.client.force_login(get_user_model().objects.create_superuser("admin", "a@example.com", "x"))
        reel = self.make()
        for url in ("/admin/content/instagramreel/", "/admin/content/instagramreel/add/", f"/admin/content/instagramreel/{reel.pk}/change/"):
            self.assertEqual(self.client.get(url).status_code, 200, url)


@override_settings(MEDIA_ROOT=MEDIA, FRONTEND_REVALIDATE_URL="", REVALIDATE_SECRET="")
@override_settings(MEDIA_ROOT=MEDIA, FRONTEND_REVALIDATE_URL="", REVALIDATE_SECRET="")
class TeamApiTests(TestCase):
    def test_active_members_in_order(self):
        from .models import TeamMember

        TeamMember.objects.create(name="Second", role="Faculty", order=2, qualifications="CA,  CMA (USA) ,")
        TeamMember.objects.create(name="First", role="Director", order=1, photo=make_image("p.jpg", size=(40, 50)))
        TeamMember.objects.create(name="Hidden", role="Faculty", is_active=False)
        data = self.client.get("/api/v1/team/").json()
        self.assertEqual([m["name"] for m in data], ["First", "Second"])
        self.assertEqual(data[1]["qualifications"], ["CA", "CMA (USA)"])
        self.assertIsNone(data[1]["photo"])
        self.assertEqual((data[0]["photo"]["width"], data[0]["photo"]["height"]), (40, 50))

    def test_linkedin_must_be_linkedin(self):
        from .models import TeamMember

        with self.assertRaises(ValidationError):
            TeamMember(name="A", role="B", linkedin="https://example.com/me").full_clean()

    def test_admin_pages_load(self):
        from django.contrib.auth import get_user_model

        from .models import TeamMember

        self.client.force_login(get_user_model().objects.create_superuser("admin", "a@example.com", "x"))
        m = TeamMember.objects.create(name="A", role="B")
        for url in ("/admin/content/teammember/", "/admin/content/teammember/add/", f"/admin/content/teammember/{m.pk}/change/"):
            self.assertEqual(self.client.get(url).status_code, 200, url)


@override_settings(MEDIA_ROOT=MEDIA, FRONTEND_REVALIDATE_URL="", REVALIDATE_SECRET="")
class PlacementApiTests(TestCase):
    def test_active_placements_in_order(self):
        from .models import Placement

        Placement.objects.create(student_name="Second", company="EY", order=2, image=make_image("a.jpg", size=(90, 160)))
        Placement.objects.create(student_name="First", company="KPMG", role="Analyst", course="ACCA", order=1, image=make_image("b.jpg"))
        Placement.objects.create(student_name="Hidden", company="X", is_active=False, image=make_image("c.jpg"))
        data = self.client.get("/api/v1/placements/").json()
        self.assertEqual([p["student_name"] for p in data], ["First", "Second"])
        self.assertEqual((data[0]["role"], data[0]["course"]), ("Analyst", "ACCA"))
        self.assertEqual((data[1]["image"]["width"], data[1]["image"]["height"]), (90, 160))

    def test_admin_pages_load(self):
        from django.contrib.auth import get_user_model

        from .models import Placement

        self.client.force_login(get_user_model().objects.create_superuser("admin", "a@example.com", "x"))
        p = Placement.objects.create(student_name="A", company="B", image=make_image("d.jpg"))
        for url in ("/admin/content/placement/", "/admin/content/placement/add/", f"/admin/content/placement/{p.pk}/change/"):
            self.assertEqual(self.client.get(url).status_code, 200, url)

    def test_link_must_be_instagram(self):
        from .models import Placement

        p = Placement(student_name="A", company="B", image=make_image("e.jpg"), link="https://example.com/x")
        with self.assertRaises(ValidationError):
            p.full_clean()
        p.link = "https://www.instagram.com/p/DAbc123xyz/"
        p.full_clean()

    def test_placements_page_seo_seeded(self):
        from .models import PageSeo

        self.assertTrue(PageSeo.objects.filter(page="placements").exists())


@override_settings(MEDIA_ROOT=MEDIA, FRONTEND_REVALIDATE_URL="", REVALIDATE_SECRET="")
class SiteSettingsTests(TestCase):
    def test_seeded_and_served(self):
        data = self.client.get("/api/v1/settings/").json()
        self.assertEqual(data["phone"], "+91 940-004-7567")
        self.assertEqual(data["email"], "info@capitus.in")
        self.assertEqual(data["postal_code"], "673004")

    def test_seeded_values_are_valid(self):
        from .models import SiteSettings

        SiteSettings.objects.get(pk=1).full_clean()

    def test_stays_one_record(self):
        from .models import SiteSettings

        s = SiteSettings.objects.get(pk=1)
        s.pk, s.email = None, "new@capitus.in"
        s.save()
        self.assertEqual(SiteSettings.objects.get().email, "new@capitus.in")

    def test_bad_phone_and_social_links_are_rejected(self):
        from .models import SiteSettings

        for field, value in (
            ("phone", "9400047567"),
            ("whatsapp", "+91 12"),
            ("instagram", "https://example.com/instagram.com/"),
            ("youtube", "https://notyoutube.com/x"),
        ):
            s = SiteSettings.objects.get(pk=1)
            setattr(s, field, value)
            with self.assertRaises(ValidationError) as e:
                s.full_clean()
            self.assertEqual(list(e.exception.message_dict), [field])

    @override_settings(FRONTEND_REVALIDATE_URL="http://frontend/api/revalidate", REVALIDATE_SECRET="s3cret")
    def test_saving_refreshes_the_website(self):
        from unittest.mock import patch

        from .models import SiteSettings

        with patch("content.signals.revalidate") as revalidate, self.captureOnCommitCallbacks(execute=True):
            SiteSettings.objects.get(pk=1).save()
        revalidate.assert_called_once_with(("settings",))

    def test_admin_menu_opens_the_form(self):
        from django.contrib.auth import get_user_model

        self.client.force_login(get_user_model().objects.create_superuser("admin", "a@example.com", "x"))
        res = self.client.get("/admin/content/sitesettings/")
        self.assertRedirects(res, "/admin/content/sitesettings/1/change/")
