/**
 * Static site content. Courses are NOT here: they come only from the Django backend (see lib/cms.ts).
 */

/**
 * Hero stats bar. Only real, verifiable numbers — [..] values are placeholders
 * that MUST be confirmed by Capitus before launch (or the stat removed).
 */
export const heroStats = [
  { value: "[YEARS]", suffix: "+", label: "Years of experience" },
  { value: "5", suffix: "", label: "Professional course tracks" },
  { value: "[FACULTY]", suffix: "+", label: "Expert faculty" },
];
/** Fallback for getResults() (lib/cms.ts). The live figures are edited in Django admin → Results. */
export const heroResults = [
  { value: "500", suffix: "+", label: "Students" },
  { value: "80", suffix: "%", label: "Success Rate" },
];
export const heroExperience = { value: "[YEARS]", label: "Years of experience" };

/**
 * Approved "About" copy, verbatim from capitus.in/about-us: statement + detail ("Who we are"), the tagline,
 * mission and vision. Used on the home page (About section) and the About page.
 */
export const aboutCopy = {
  tagline: "Fueling aspirations,",
  taglineHighlight: "building careers",
  promise:
    "We empower future finance professionals with expert guidance and personalized support to confidently reach their career goals.",
  statement:
    "At Capitus Global Business School, we are committed to shaping the future of aspiring finance and accounting professionals through industry-focused education and expert mentorship. Recognized as the Best CA, CMA (USA & IND), ACCA Institute in Calicut, Kerala, Capitus has become a trusted destination for students seeking globally recognized professional accounting qualifications.",
  detail:
    "With a strong academic foundation and a career-oriented approach, Capitus offers comprehensive coaching for prestigious courses, including Chartered Accountancy (CA), Association of Chartered Certified Accountants (ACCA), Certified Management Accountant CMA, CMA USA, and CMA IND. In addition, we provide specialized short-term accounting courses designed to help students and job seekers build practical accounting skills and improve career opportunities in today's competitive market.",
  mission: "Empowering future finance leaders through expert training and hands-on learning to build global careers.",
  vision: "To redefine commerce education with innovation, excellence, and industry-focused learning.",
};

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

/**
 * "What makes us special" on course pages (from the capitus.in course pages). capitus.in repeats two
 * descriptions under the wrong titles, so those two are matched to the right point here.
 * Read them through getStrengths() (lib/cms.ts), which fills in {successRate} from the admin.
 */
export const strengths = [
  {
    title: "Proven success rate – {successRate}",
    body: "We take pride in maintaining an impressive {successRate} success rate, reflecting our commitment to quality education and consistent student achievements.",
    icon: "chart",
  },
  {
    title: "Expert faculty",
    body: "Experienced faculty guide you at every step, from building strong concepts to exam preparation.",
    icon: "users",
  },
  {
    title: "Kerala’s 1st lab-equipped commerce institute",
    body: "We’re Kerala’s first commerce institute with a dedicated practical accounting lab, giving students hands-on learning and real-world exposure.",
    icon: "calculator",
  },
  {
    title: "Professional & short-term accounting courses",
    body: "Coaching for CA, ACCA, CMA USA and CMA India, plus job-oriented short-term accounting courses, under one roof.",
    icon: "book",
  },
  {
    title: "100% result-oriented training",
    body: "Our training approach is fully focused on results, combining structured learning, regular assessments and personalised support to ensure student success.",
    icon: "target",
  },
  {
    title: "Globally recognised certification",
    body: "Our courses offer certifications that are widely recognised, helping students build credible careers and unlock opportunities in India and internationally.",
    icon: "globe",
  },
] as const;

/** "Recognition & beyond" on course pages (images from capitus.in). */
export const recognitions = [
  {
    src: "/images/recognition/hock-partner-2024.png",
    width: 946,
    height: 512,
    alt: "2024 HOCK partner: Hock international and Capitus, partner since 2024",
    title: "HOCK international partner",
    body: "Partner of HOCK international since 2024.",
    tag: "Partner since 2024",
    icon: "globe",
  },
  {
    src: "/images/recognition/iso-9001-2015.png",
    width: 992,
    height: 506,
    alt: "ISO 9001:2015 certified company seal",
    title: "ISO 9001:2015 certified",
    body: "Our institute is ISO 9001:2015 certified for quality management.",
    tag: "Certified",
    icon: "shield",
  },
] as const;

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
export type Photo = {
  src: string | null;
  alt: string;
  label: string;
  sample?: boolean;
  /** Set for photos from the backend (stable key, real pixel size for the lightbox). */
  id?: number;
  width?: number;
  height?: number;
};
/** Empty branded placeholder (no photo yet). */
export const slot = (label: string, alt: string): Photo => ({ src: null, alt, label });
/**
 * SAMPLE photo (free Unsplash licence) used until the real Capitus photo is supplied.
 * Its alt text describes what the sample actually shows — NOT Capitus. When replacing, put the real file
 * in /public/images/ and use slot-style alt text that describes the real photo (e.g. "...at Capitus").
 */
const samplePhoto = (label: string, file: string, alt: string): Photo => ({ src: `/images/samples/${file}.webp`, alt, label, sample: true });

/** Photos shown in the home / About "Campus life" mosaic; all photos are on the /gallery page. */
export const GALLERY_MOSAIC_MAX = 6;

export const photos = {
  intro: [
    samplePhoto("Classroom", "intro-classroom", "Students taking notes in a classroom"),
    samplePhoto("Mentoring", "intro-mentoring", "Two students working through a problem together on a laptop"),
    samplePhoto("Study group", "intro-study-group", "Three students studying together with laptops"),
  ],
  /** Decorative photo on the short-term feature card in "Our courses". */
  shortTermFeature: samplePhoto("Accounting lab", "course-short-term", "Students working on laptops around a shared desk"),
  /** Fallback for "Campus life" when the backend has no Gallery photos (see getGallery in cms.ts). */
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
  designation: string; // shown under the name, e.g. "Student" or "ACCA · 2025 batch"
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
    designation: "Student",
    quote:
      "The study materials and online resources offered by capitus are outstanding. From detailed notes to practice exams, everything is designed to help students succeed on their CMA exams.",
    photo: "/images/students/nihal-t.webp",
  },
  {
    name: "Nashath",
    designation: "Student",
    quote:
      "I can confidently say this CMA coaching center stands out from all other institute in providing quality education. The workshop system is very helpful, and the classes are well-structured. They focus on conceptual clarity and exam-oriented preparation. Highly recommended for CMA aspirants!- “The best CMA institute”",
    photo: "/images/students/nashath.webp",
  },
  {
    name: "Habeer Hussain",
    designation: "Student",
    quote:
      "The CMA USA institution provides an exceptionally well-structured curriculum that is both comprehensive and easy to follow. The course material is up-to-date and relevant, making it a perfect fit for anyone aiming for a global career in management accounting.",
    photo: "/images/students/habeer-hussain.webp",
  },
  {
    name: "Vaheeda Sulfi",
    designation: "Student",
    quote:
      "One of the best institute for cma studies in calicut , Their teaching method and their mentorship will help us to get conceptual clarity and it will help us to attend the exam confidently",
    photo: "/images/students/vaheeda-sulfi.webp",
  },
  {
    name: "Farseena K",
    designation: "Student",
    quote:
      "In my personal opinion…. capitus is the best institution… capitus The knowledge Hub provides the best quality class with experienced friendly facilities….it is a best choice for those who pursuing CMA or looking forward to.. Capitus is a comfort zone that provides the best to students with all facilities. I Am so proud as an student.",
    photo: "/images/students/farseena-k.webp",
  },
  {
    name: "sreelakshmi BV",
    designation: "Student",
    quote:
      "There was a lot of tension when choosing to study a difficult course like CMA. I decided to join Capitus based on the knowledge I heard about it. Now I feel that it was a good decision taken in life. Especially if we talk about the faculties there, the classes are taken in such a way that you don’t feel that you are taking such a tough course.",
    photo: "/images/students/sreelakshmi-bv.webp",
  },
  {
    name: "Abija Jishu",
    designation: "Student",
    quote:
      "Capitus institution is very good. There are faculties that support learning in a good way. Working, homework and exams are very helpful. There are teachers there who understand all the difficulties of children.",
    photo: "/images/students/abija-jishu.webp",
  },
  {
    name: "Muhammed Ramshad Ck",
    designation: "Student",
    quote:
      "In my personal opinion..Capitus is the best institution in calicut with lowest coaching fee and Best classes…Their Faculty pool is very muchhh🩶💯 am so proud as an student",
    photo: "/images/students/muhammed-ramshad-ck.webp",
  },
  {
    name: "Sandra vs",
    designation: "Student",
    quote:
      "The faculties in Capitus Institution are very friendly. Classes are taken very well here, everything is explained and understood. The facilities here are good.",
    photo: "/images/students/sandra-vs.webp",
  },
  {
    name: "Liya Fathima",
    designation: "Student",
    quote:
      "First of all heartfully thankyou.. I hope the hands of capitus lead to me success Management and faculties are nice I am totally satisfied ☺️🤝",
    photo: "/images/students/liya-fathima.webp",
  },
  {
    name: "Aneesha Siddiq",
    designation: "Student",
    quote:
      "The only institute in Kerala which sticks to its words and provides high quality classes and study sessions!!. Best at everything!!👍🏻 it is the authorized institution formed for CA &CMA with good faculty and staff support.",
    photo: "/images/students/aneesha-siddiq.webp",
  },
  {
    name: "Muzammil Mavoor",
    designation: "Student",
    quote:
      "For better coching for CA, CMA and CS, best option in calicut which i suggest is capitus the knowledge hub They are superb in providing proper monitoring and the ambience. they are best to lead their students in to success❤️",
    photo: "/images/students/muzammil-mavoor.webp",
  },
];

const sample = (designation: string): Testimonial => ({
  name: "[Student name]",
  designation,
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

// FAQs are edited in Django admin → FAQs. This copy is only shown if the backend is unreachable.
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

