/**
 * Static home-page content (Phase 1). In Phase 3 courses, FAQs and
 * testimonials will come from the Django API with this as the fallback.
 * Course specifics marked [..] are placeholders awaiting confirmation.
 */

export type CourseCard = {
  slug: string;
  title: string;
  shortTitle: string;
  summary: string;
  levels: string;
};

export const courses: CourseCard[] = [
  {
    slug: "ca",
    title: "Chartered Accountancy (CA) Coaching",
    shortTitle: "CA",
    summary:
      "Structured coaching for the ICAI Chartered Accountancy pathway, with concept-focused classes and regular practice.",
    levels: "[CA_LEVELS_OFFERED]",
  },
  {
    slug: "acca",
    title: "ACCA Coaching",
    shortTitle: "ACCA",
    summary:
      "Preparation for the globally recognised Association of Chartered Certified Accountants qualification.",
    levels: "[ACCA_LEVELS_OFFERED]",
  },
  {
    slug: "cma-usa",
    title: "CMA USA Coaching",
    shortTitle: "CMA USA",
    summary:
      "Coaching for the US Certified Management Accountant credential, focused on management accounting and financial strategy.",
    levels: "[CMA_USA_PARTS_OFFERED]",
  },
  {
    slug: "cma-india",
    title: "CMA India Coaching",
    shortTitle: "CMA India",
    summary:
      "Coaching for the Cost and Management Accountant qualification in India, built around cost, management and financial accounting.",
    levels: "[CMA_INDIA_LEVELS_OFFERED]",
  },
  {
    slug: "short-term-accounting",
    title: "Short-term Accounting Courses",
    shortTitle: "Short-term",
    summary:
      "Practical, job-oriented accounting courses for students and job seekers who want employable skills quickly.",
    levels: "[SHORT_TERM_COURSE_LIST]",
  },
];

/**
 * Hero stats bar. Only real, verifiable numbers — [..] values are placeholders
 * that MUST be confirmed by Capitus before launch (or the stat removed).
 */
export const heroStats = [
  { value: "500", suffix: "+", label: "Students mentored" },
  { value: "[YEARS]", suffix: "+", label: "Years of experience" },
  { value: "5", suffix: "", label: "Professional course tracks" },
  { value: "[FACULTY]", suffix: "+", label: "Expert faculty" },
];
/** Hero "Backed by Results" figures (client-approved). Keep in sync with records. */
export const heroResults = [
  { value: "500", suffix: "+", label: "Students" },
  { value: "80", suffix: "%", label: "Success Rate" },
];
export const heroExperience = { value: "[YEARS]", label: "Years of experience" };

export const reasons = [
  {
    title: "Industry-focused education",
    body: "Our teaching connects exam concepts to how finance and accounting work in real organisations, so you learn what employers actually use.",
  },
  {
    title: "Expert mentorship",
    body: "Students are guided by experienced mentors who help with concepts, exam strategy and study planning throughout the course.",
  },
  {
    title: "Career-oriented approach",
    body: "From course selection to your first role, we keep your career goals at the centre of how we coach and support you.",
  },
  {
    title: "Globally recognised qualifications",
    body: "Coaching for CA, ACCA, CMA USA and CMA India under one roof, so you can choose the pathway that fits your ambitions.",
  },
];

export const shortTermCourses = [
  // [SHORT_TERM_COURSES] — replace with confirmed course names, durations and descriptions.
  { name: "[SHORT_TERM_COURSE_1]", duration: "[DURATION]", detail: "[ONE_LINE_DESCRIPTION]" },
  { name: "[SHORT_TERM_COURSE_2]", duration: "[DURATION]", detail: "[ONE_LINE_DESCRIPTION]" },
  { name: "[SHORT_TERM_COURSE_3]", duration: "[DURATION]", detail: "[ONE_LINE_DESCRIPTION]" },
  { name: "[SHORT_TERM_COURSE_4]", duration: "[DURATION]", detail: "[ONE_LINE_DESCRIPTION]" },
  { name: "[SHORT_TERM_COURSE_5]", duration: "[DURATION]", detail: "[ONE_LINE_DESCRIPTION]" },
  { name: "[SHORT_TERM_COURSE_6]", duration: "[DURATION]", detail: "[ONE_LINE_DESCRIPTION]" },
];

/** "Your path" steps — generic process wording; adjust to Capitus's real admission process. */
export const steps = [
  { title: "Talk to a counsellor", body: "Share your background and goals, and we help you compare CA, ACCA and CMA pathways." },
  { title: "Choose your course", body: "Pick the qualification and batch that fit your career plans and schedule." },
  { title: "Learn with mentors", body: "Industry-focused classes and expert mentorship to build strong concepts." },
  { title: "Prepare & progress", body: "Exam-focused preparation and career-oriented guidance as you move forward." },
];

/**
 * PHOTO SLOTS. Set `src` to a file in public/images (e.g. "/images/classroom-1.webp") to replace a
 * placeholder. Use real Capitus photos only (with consent from anyone pictured).
 */
export type Photo = { src: string | null; alt: string; label: string; sample?: boolean };
/** Empty branded placeholder (no photo yet). */
export const slot = (label: string, alt: string): Photo => ({ src: null, alt, label });
/**
 * SAMPLE photo (free Unsplash licence) used until the real Capitus photo is supplied.
 * Its alt text describes what the sample actually shows — NOT Capitus. When replacing, put the real file
 * in /public/images/ and use slot-style alt text that describes the real photo (e.g. "...at Capitus").
 */
const samplePhoto = (label: string, file: string, alt: string): Photo => ({ src: `/images/samples/${file}.webp`, alt, label, sample: true });

export const photos = {
  intro: [
    samplePhoto("Classroom", "intro-classroom", "Students taking notes in a classroom"),
    samplePhoto("Mentoring", "intro-mentoring", "Two students working through a problem together on a laptop"),
    samplePhoto("Study group", "intro-study-group", "Three students studying together with laptops"),
  ],
  courses: {
    ca: samplePhoto("CA class", "course-ca", "Tax forms and a calculator on a desk"),
    acca: samplePhoto("ACCA class", "course-acca", "Accounting documents and a calculator"),
    "cma-usa": samplePhoto("CMA USA class", "course-cma-usa", "Business analytics dashboard with performance charts"),
    "cma-india": samplePhoto("CMA India class", "course-cma-india", "Person reviewing and signing financial documents"),
    "short-term-accounting": samplePhoto("Accounting lab", "course-short-term", "Students working on laptops around a shared desk"),
  } as Record<string, Photo>,
  gallery: [
    samplePhoto("Campus", "gallery-campus", "University building with a green lawn"),
    samplePhoto("Classroom", "gallery-classroom", "Large lecture hall set up for a session"),
    samplePhoto("Library", "gallery-library", "Library shelves filled with books"),
    samplePhoto("Seminar", "gallery-seminar", "Audience at a seminar"),
    samplePhoto("Students", "gallery-students", "Graduates throwing their caps in the air"),
    samplePhoto("Events", "gallery-events", "Students in a group discussion at an event"),
  ],
};
export type Testimonial = {
  name: string;
  course: string; // e.g. "ACCA · 2025 batch"
  location?: string; // e.g. "Kozhikode, Kerala"
  title: string; // short headline in the student's words
  quote: string;
  rating?: number; // only the student's own rating (1–5); omit if not given
  photo?: string; // /images/students/... (with consent)
  sample?: boolean; // design placeholder — never rendered in production builds
};

/**
 * REAL testimonials only, each with the student's written consent. Add them to `realTestimonials`.
 * The SAMPLE entries exist only to preview the card design during development: they carry a
 * visible "Sample" badge and are filtered out of production builds automatically.
 */
const realTestimonials: Testimonial[] = [];

const sample = (course: string): Testimonial => ({
  name: "[Student name]",
  course,
  location: "[Place]",
  title: "[Review headline]",
  quote: "[The student's own words about their experience at Capitus — two or three sentences.]",
  rating: 5,
  sample: true,
});

const sampleTestimonials: Testimonial[] = [
  sample("CA · [Batch]"),
  sample("ACCA · [Batch]"),
  sample("CMA USA · [Batch]"),
  sample("CMA India · [Batch]"),
  sample("Short-term course · [Batch]"),
  sample("CA · [Batch]"),
];

export const testimonials: Testimonial[] =
  realTestimonials.length > 0
    ? realTestimonials
    : process.env.NODE_ENV === "production"
      ? []
      : sampleTestimonials;

// Draft answers — NEEDS REVIEW by Capitus for accuracy before launch.
export const faqs = [
  {
    q: "Which course is right for me: CA, ACCA or CMA?",
    a: "It depends on where you want to work and the role you want. CA is the leading qualification for audit, taxation and practice in India. ACCA is recognised internationally and suits careers with global firms. CMA (USA or India) focuses on management accounting, costing and financial strategy within companies. Our counsellors can help you compare them based on your goals.",
  },
  {
    q: "Can I join ACCA or CMA USA after Class 12?",
    a: "Students can generally begin ACCA after Class 12. CMA USA requires a bachelor's degree to be certified, but many students begin preparing during graduation. Eligibility rules are set by each professional body, so please contact us to check your specific situation.",
  },
  {
    q: "What is the difference between CMA USA and CMA India?",
    a: "CMA USA is awarded by the Institute of Management Accountants (IMA) and is recognised internationally, with two exam parts. CMA India is awarded by the Institute of Cost Accountants of India (ICMAI) and has Foundation, Intermediate and Final levels, with strong recognition in Indian industry and cost audit.",
  },
  {
    q: "Do you offer short-term accounting courses for job seekers?",
    a: "Yes. Capitus offers short-term accounting courses designed to build practical accounting skills and improve career opportunities for students and job seekers.",
  },
  {
    q: "Where is Capitus Global Business School located?",
    a: "We are located in Calicut (Kozhikode), Kerala. See the address and contact details at the bottom of this page, or send us an enquiry and our team will get in touch.",
  },
  {
    q: "How do I enrol or get details about fees and batch timings?",
    a: "Fill in the enquiry form on this page, call us, or message us on WhatsApp. Our team will share current batch timings, fees and admission steps.",
  },
];
