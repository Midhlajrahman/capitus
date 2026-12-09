import io
import shutil
import tempfile
from unittest import mock

from django.core.exceptions import ValidationError
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import TestCase, override_settings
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
