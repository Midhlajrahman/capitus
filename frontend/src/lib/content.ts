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

export type ShortTermCategory = "Accounting" | "Software & office" | "Foundation";

/**
 * Short-term courses, as listed on capitus.in/short-term-courses (names + one-line descriptions verbatim;
 * names converted from ALL CAPS to title case). Durations, fees and syllabi are not published there —
 * add them here once Capitus confirms them.
 */
export const shortTermCourses: { slug: string; name: string; category: ShortTermCategory; detail: string }[] = [
  {
    slug: "certification-in-indian-accounting",
    name: "Certification in Indian Accounting",
    category: "Accounting",
    detail: "Learn Indian accounting, GST, TDS, and payroll with practical training for real-world careers.",
  },
  {
    slug: "diploma-in-financial-accounting",
    name: "Diploma in Financial Accounting",
    category: "Accounting",
    detail: "Build strong financial accounting skills with hands-on training in taxation and reporting.",
  },
  {
    slug: "certification-in-gulf-accounting",
    name: "Certification in Gulf Accounting",
    category: "Accounting",
    detail: "Master Gulf accounting and VAT practices for career opportunities across GCC countries.",
  },
  {
    slug: "masters-in-indian-and-foreign-accounting",
    name: "Masters in Indian and Foreign Accounting",
    category: "Accounting",
    detail: "Learn Indian and international accounting practices for global career opportunities.",
  },
  {
    slug: "masters-in-financial-accounting",
    name: "Masters in Financial Accounting",
    category: "Accounting",
    detail: "Develop advanced accounting, taxation, and financial management skills with expert guidance.",
  },
  {
    slug: "international-accounting-professional",
    name: "International Accounting Professional",
    category: "Accounting",
    detail: "Gain global accounting skills and professional expertise for international career growth.",
  },
  {
    slug: "ms-office",
    name: "MS Office",
    category: "Software & office",
    detail: "Learn Word, Excel, PowerPoint, and Outlook for professional office productivity.",
  },
  {
    slug: "zoho",
    name: "Zoho",
    category: "Software & office",
    detail: "Learn Zoho tools for accounting, CRM, automation, and business management.",
  },
  {
    slug: "tally",
    name: "Tally",
    category: "Software & office",
    detail: "Master Tally with practical training in GST, payroll, inventory, and financial accounting.",
  },
  {
    slug: "office-administration",
    name: "Office Administration",
    category: "Software & office",
    detail: "Build essential office management and communication skills for modern workplaces.",
  },
  {
    slug: "cat",
    name: "CAT",
    category: "Foundation",
    detail:
      "Start your accounting journey with CAT. Build strong fundamentals and step confidently into ACCA or other advanced finance programs.",
  },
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
  title?: string; // short headline in the student's words (optional)
  quote: string;
  rating?: number; // only the student's own rating (1–5); omit if not given
  photo?: string; // /images/students/... (with consent)
  sample?: boolean; // design placeholder — never rendered in production builds
};

/**
 * REAL testimonials, copied verbatim (names, text, photos) from the testimonials section of capitus.in.
 * They carry no star ratings or headlines there, so none are shown. Add new ones only with the student's consent.
 * The SAMPLE entries below are a dev-only design preview, used only when this list is empty.
 */
const realTestimonials: Testimonial[] = [
  {
    name: "Nihal T",
    course: "Student",
    quote:
      "The study materials and online resources offered by capitus are outstanding. From detailed notes to practice exams, everything is designed to help students succeed on their CMA exams.",
    photo: "/images/students/nihal-t.webp",
  },
  {
    name: "Nashath",
    course: "Student",
    quote:
      "I can confidently say this CMA coaching center stands out from all other institute in providing quality education. The workshop system is very helpful, and the classes are well-structured. They focus on conceptual clarity and exam-oriented preparation. Highly recommended for CMA aspirants!- “The best CMA institute”",
    photo: "/images/students/nashath.webp",
  },
  {
    name: "Habeer Hussain",
    course: "Student",
    quote:
      "The CMA USA institution provides an exceptionally well-structured curriculum that is both comprehensive and easy to follow. The course material is up-to-date and relevant, making it a perfect fit for anyone aiming for a global career in management accounting.",
    photo: "/images/students/habeer-hussain.webp",
  },
  {
    name: "Vaheeda Sulfi",
    course: "Student",
    quote:
      "One of the best institute for cma studies in calicut , Their teaching method and their mentorship will help us to get conceptual clarity and it will help us to attend the exam confidently",
    photo: "/images/students/vaheeda-sulfi.webp",
  },
  {
    name: "Farseena K",
    course: "Student",
    quote:
      "In my personal opinion…. capitus is the best institution… capitus The knowledge Hub provides the best quality class with experienced friendly facilities….it is a best choice for those who pursuing CMA or looking forward to.. Capitus is a comfort zone that provides the best to students with all facilities. I Am so proud as an student.",
    photo: "/images/students/farseena-k.webp",
  },
  {
    name: "sreelakshmi BV",
    course: "Student",
    quote:
      "There was a lot of tension when choosing to study a difficult course like CMA. I decided to join Capitus based on the knowledge I heard about it. Now I feel that it was a good decision taken in life. Especially if we talk about the faculties there, the classes are taken in such a way that you don’t feel that you are taking such a tough course.",
    photo: "/images/students/sreelakshmi-bv.webp",
  },
  {
    name: "Abija Jishu",
    course: "Student",
    quote:
      "Capitus institution is very good. There are faculties that support learning in a good way. Working, homework and exams are very helpful. There are teachers there who understand all the difficulties of children.",
    photo: "/images/students/abija-jishu.webp",
  },
  {
    name: "Muhammed Ramshad Ck",
    course: "Student",
    quote:
      "In my personal opinion..Capitus is the best institution in calicut with lowest coaching fee and Best classes…Their Faculty pool is very muchhh🩶💯 am so proud as an student",
    photo: "/images/students/muhammed-ramshad-ck.webp",
  },
  {
    name: "Sandra vs",
    course: "Student",
    quote:
      "The faculties in Capitus Institution are very friendly. Classes are taken very well here, everything is explained and understood. The facilities here are good.",
    photo: "/images/students/sandra-vs.webp",
  },
  {
    name: "Liya Fathima",
    course: "Student",
    quote:
      "First of all heartfully thankyou.. I hope the hands of capitus lead to me success Management and faculties are nice I am totally satisfied ☺️🤝",
    photo: "/images/students/liya-fathima.webp",
  },
  {
    name: "Aneesha Siddiq",
    course: "Student",
    quote:
      "The only institute in Kerala which sticks to its words and provides high quality classes and study sessions!!. Best at everything!!👍🏻 it is the authorized institution formed for CA &CMA with good faculty and staff support.",
    photo: "/images/students/aneesha-siddiq.webp",
  },
  {
    name: "Muzammil Mavoor",
    course: "Student",
    quote:
      "For better coching for CA, CMA and CS, best option in calicut which i suggest is capitus the knowledge hub They are superb in providing proper monitoring and the ambience. they are best to lead their students in to success❤️",
    photo: "/images/students/muzammil-mavoor.webp",
  },
];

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
    a: "We are located in Calicut (Kozhikode), Kerala. See the address and contact details at the bottom of this page, or call us and our team will help.",
  },
  {
    q: "How do I enrol or get details about fees and batch timings?",
    a: "Call us or message us on WhatsApp. Our team will share current batch timings, fees and admission steps.",
  },
];

/**
 * REAL blog posts, copied from capitus.in/blog (titles and listing excerpts verbatim; the site truncates
 * excerpts with "…"). Links go to the live posts until this site has its own /blog pages.
 * Images: the posts' featured images, converted to webp in /public/images/blog.
 */
export type BlogPost = { title: string; excerpt: string; url: string; image: string; topic: string };
export const blogIndexUrl = "https://capitus.in/blog/";
export const blogPosts: BlogPost[] = [
  {
    title: "CMA USA Jobs in India: Roles, Skills and Career Opportunities",
    excerpt: "CMA USA Jobs in India are becoming an important career option for commerce graduates and…",
    url: "https://capitus.in/cma-usa-jobs-in-india-roles-skills-and-career-opportunities/",
    image: "/images/blog/cma-usa-jobs-in-india.webp",
    topic: "CMA USA",
  },
  {
    title: "From Accounting to Financial Analysis: Career Paths for CA, CMA & ACCA Aspirants",
    excerpt: "When students choose a CA, CMA, or ACCA, accounting or accountant is…",
    url: "https://capitus.in/from-accounting-to-financial-analysis-career-paths-for-ca-cma-acca-aspirants/",
    image: "/images/blog/accounting-to-financial-analysis.webp",
    topic: "Career paths",
  },
  {
    title: "CMA USA: The Best Decision That Defines Your Career Path",
    excerpt: "The prestigious CMA USA certification, awarded by the Institute of Management Accountants…",
    url: "https://capitus.in/cma-usa-the-best-decision-that-defines-your-career-path/",
    image: "/images/blog/cma-usa-career-path.webp",
    topic: "CMA USA",
  },
  {
    title: "How to Build a Successful Global Accounting Career with the Best Professional Certificates",
    excerpt: "Accounting careers aren’t tied to a single country anymore. The global…",
    url: "https://capitus.in/how-to-build-a-successful-global-accounting-career-with-the-best-professional-certificates/",
    image: "/images/blog/global-accounting-career.webp",
    topic: "Global careers",
  },
  {
    title: "Best Professional Accounting Courses After Plus Two Commerce in Kerala",
    excerpt: "The real question that all students, parents and career counsellors who have…",
    url: "https://capitus.in/best-professional-accounting-courses-after-plus-two-commerce-in-kerala/",
    image: "/images/blog/courses-after-plus-two-commerce.webp",
    topic: "Course guide",
  },
  {
    title: "Top 7 Skills Every Finance Professional Must Have",
    excerpt: "A successful career in finance requires more than just a degree or…",
    url: "https://capitus.in/top-7-skills-every-finance-professional-must-have/",
    image: "/images/blog/finance-professional-skills.webp",
    topic: "Skills",
  },
  {
    title: "CMA vs ACCA: Which Course is Right for You?",
    excerpt: "If you are a commerce student or someone passionate about building a…",
    url: "https://capitus.in/cma-vs-acca-comparison-guide/",
    image: "/images/blog/cma-vs-acca.webp",
    topic: "ACCA",
  },
];
