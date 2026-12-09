"""Fill the course pages (/courses/<slug>) with the course content published on capitus.in.

    python manage.py import_course_details              # fill only what is still empty
    python manage.py import_course_details --overwrite  # replace with the capitus.in content

Safe to re-run: without --overwrite, a field or list (highlights, syllabus, FAQs) that already has content
is left untouched, so edits made in the admin are never lost. Courses that do not exist are skipped
(run import_courses first). Texts are those on each course's capitus.in page, lightly copy-edited.
Durations, eligibility and FAQ answers only restate what those pages say; nothing is made up.
"""

from django.core.management.base import BaseCommand
from django.db import transaction

from content.models import Course, CourseFaq, CourseHighlight, CourseModule
from content.revalidate import revalidate_now

# capitus.in's site-wide strengths ("What makes us special") are shown on every course page by the
# website itself, so highlights here are only the points specific to each course.

DETAILS = {
    # ------------------------------------------------------------------ professional courses
    "ca": {
        "source": "https://capitus.in/professional-courses/ca-course-in-calicut/",
        "seo_title": "Best CA Coaching Institute in Calicut",
        "seo_description": "CA coaching in Calicut at Capitus: expert faculty, results-focused training and career guidance for roles in audit, taxation and finance.",
        "awarding_body": "ICAI (Institute of Chartered Accountants of India)",
        "overview": [
            "At Capitus, we don’t just prepare students for exams — we prepare them for careers. Our graduates have gone on to work with leading organisations across India and internationally, taking up high-impact roles such as Chartered Accountant, Financial Analyst, Chief Financial Officer (CFO), Internal Auditor, Management Consultant and Tax Advisor.",
            "The finance and accounting profession is growing faster than ever. The demand for qualified professionals in auditing, taxation, financial consulting and corporate finance is at an all-time high — and Capitus exists to make sure students from Calicut and across Kerala can compete and win at the highest levels.",
        ],
        "why_title": "Why CA courses are more important than ever?",
        "why": [
            "In today’s fast-evolving financial landscape, pursuing a Chartered Accountancy (CA) course has become more valuable than ever. As businesses expand globally and financial regulations become more complex, the demand for skilled financial professionals continues to rise. A CA qualification equips students with in-depth knowledge of accounting, taxation, auditing and financial management — making them highly sought-after across industries.",
            "CA courses open a wide range of career opportunities. From working in top multinational companies to establishing an independent practice, CA professionals enjoy flexibility, job security and strong earning potential, and the qualification is recognised internationally. Choosing a CA course today is a smart investment toward a stable, respected and rewarding career.",
        ],
        "highlights": [],
        "modules": [
            ("CA Foundation", "The entry level of the ICAI Chartered Accountancy course."),
            ("CA Intermediate", "The second level of the ICAI Chartered Accountancy course."),
            ("CA Final", "The final level, leading to membership of ICAI as a Chartered Accountant."),
        ],
        "faqs": [
            ("What careers can I build after CA?",
             "CA professionals work as Chartered Accountants, Financial Analysts, Chief Financial Officers (CFO), Internal Auditors, Management Consultants and Tax Advisors, in leading organisations across India and abroad — or set up their own practice."),
            ("Why is the CA qualification in demand?",
             "As businesses expand globally and financial regulations become more complex, companies need professionals with in-depth knowledge of accounting, taxation, auditing and financial management. The demand for qualified professionals in these areas is at an all-time high."),
        ],
    },
    "acca": {
        "source": "https://capitus.in/professional-courses/acca-institute-in-calicut/",
        "seo_title": "ACCA Coaching Institute in Calicut",
        "seo_description": "ACCA coaching in Calicut at Capitus for Plus Two students and graduates: expert faculty, flexible exam schedules and hands-on training.",
        "awarding_body": "ACCA (UK)",
        "eligibility": "Plus Two students can join the ACCA course.",
        "overview": [
            "Build a global career in finance with expert ACCA coaching in Calicut at Capitus. Designed for those who want to start a career as accountants with excellent training, this programme offers global recognition and a wide range of job opportunities. The course is open to Plus Two students and is structured in three levels.",
            "Start your accounting career today as an ACCA professional with a leading accounting institute in Calicut. With flexible exam schedules, expert faculty and hands-on training, Capitus ensures strong results and career success.",
        ],
        "why_title": "How ACCA is shaping careers in global finance today",
        "why": [
            "In today’s rapidly changing business environment, the demand for globally skilled finance professionals is higher than ever. The Association of Chartered Certified Accountants (ACCA) qualification has emerged as one of the most valuable qualifications for those aiming to build a career in accounting, finance and management. ACCA professionals play a key role in preparing the analytical and strategic plans needed to drive a business forward, which opens up many career opportunities in the global accounting sector.",
            "ACCA professionals enjoy excellent career prospects and income potential. From roles such as financial analyst and auditor to senior positions such as finance manager or CFO, the opportunities are vast. Employers value ACCA members for their expertise, professionalism and ability to adapt to dynamic business environments.",
        ],
        "highlights": ["Flexible exam schedules", "Expert faculty and hands-on training"],
        "modules": [
            ("Applied Knowledge", "Business and Technology, Management Accounting and Financial Accounting."),
            ("Applied Skills", ""),
            ("Strategic Professional", ""),
        ],
        "faqs": [
            ("Who can join the ACCA course?", "The ACCA course is open to Plus Two students."),
            ("How is the ACCA course structured?",
             "ACCA is structured in three levels. The first, Applied Knowledge, covers Business and Technology, Management Accounting and Financial Accounting."),
            ("What jobs can I get after ACCA?",
             "ACCA professionals work in roles such as financial analyst and auditor, and grow into senior positions such as finance manager or CFO, in India and abroad."),
        ],
    },
    "cma-usa": {
        "source": "https://capitus.in/professional-courses/cma-usa-coaching-in-calicut/",
        "seo_title": "Best CMA USA Coaching Centre in Calicut",
        "seo_description": "CMA USA coaching in Calicut at Capitus: expert faculty, practical training, mock tests and exam-focused preparation for a global finance career.",
        "awarding_body": "IMA (Institute of Management Accountants, USA)",
        "overview": [
            "Advance your career in global finance with Capitus’s leading CMA USA course. Recognised as one of the best CMA institutes in Kozhikode, Capitus ensures strong exam preparation and career readiness through practical training, expert faculty and a results-oriented approach.",
            "This globally recognised programme builds in-demand skills in financial planning, analysis, control and decision-making, making you a valuable asset in top companies. The course covers key areas such as cost management, performance analysis and strategic financial management, and opens doors to rewarding roles across international markets.",
        ],
        "why_title": "Why CMA USA is a smart choice for a global finance career",
        "why": [
            "The global accounting industry is undergoing a major transformation: professionals must go beyond basic bookkeeping to play a strategic role in business growth and decision-making. The Certified Management Accountant (CMA USA) has become one of the most in-demand qualifications for a career in management accounting and financial leadership, and global employers increasingly prefer CMA USA professionals for their ability to handle advanced financial tasks, analyse data and support key business strategies.",
            "CMA USA offers strong global recognition and industry relevance, especially in multinational companies seeking skilled finance experts. At Capitus, the CMA USA course ensures career readiness through expert faculty, practical training, mock tests and exam-focused preparation, helping students succeed with confidence.",
        ],
        "highlights": ["Mock tests and exam-focused preparation", "Practical training with expert faculty"],
        "modules": [
            ("Part 1: Financial Planning, Performance and Analytics", "Includes cost management and performance analysis."),
            ("Part 2: Strategic Financial Management", ""),
        ],
        "faqs": [
            ("What does the CMA USA course cover?",
             "Financial planning, analysis, control and decision-making, including cost management, performance analysis and strategic financial management."),
            ("How does Capitus prepare students for the CMA USA exam?",
             "Through expert faculty, practical training, mock tests and exam-focused preparation, with a results-oriented approach."),
        ],
    },
    "cma-india": {
        "source": "https://capitus.in/professional-courses/best-cma-india-institute-in-calicut/",
        "seo_title": "CMA (IND) Coaching Institute in Calicut",
        "seo_description": "CMA India coaching in Calicut at Capitus Global Business School: expert faculty, practical sessions and a results-oriented approach.",
        "awarding_body": "ICMAI (Institute of Cost Accountants of India)",
        "overview": [
            "Take the first step towards a rewarding career in accounting and finance at Capitus Global Business School. Our Cost and Management Accountant (CMA IND) course is designed for students who want to start a career in an emerging global accounting environment. It is one of the most prestigious professional qualifications in India, offered by the Institute of Cost Accountants of India (ICMAI), for students who aim to build a career in accounting, finance and business strategy.",
            "With the growing need for skilled finance professionals, companies are choosing CMA-qualified candidates for their analytical thinking and ability to optimise costs and improve profitability.",
        ],
        "why_title": "Why CMA (IND) is gaining more career relevance",
        "why": [
            "Businesses increasingly seek finance professionals who contribute beyond traditional accounting. Companies focus on cost control, budgeting, financial planning and strategic decision-making to improve profitability and efficiency — exactly the skills CMA professionals are trained in, making them valuable in manufacturing, banking, IT, healthcare and consulting. This demand has made CMA (IND) one of the most promising career choices in finance and accounting.",
            "At Capitus, the CMA (IND) course is designed for maximum success and career readiness. With expert faculty, practical training sessions and a results-oriented approach, students receive the right guidance at every step of their journey.",
        ],
        "highlights": ["Practical training sessions with expert faculty", "Guidance at every step of your CMA journey"],
        "modules": [
            ("CMA Foundation", "The entry level of the ICMAI course."),
            ("CMA Intermediate", "The second level of the ICMAI course."),
            ("CMA Final", "The final level, leading to the Cost and Management Accountant qualification."),
        ],
        "faqs": [
            ("Who awards the CMA (IND) qualification?",
             "CMA (IND) is offered by the Institute of Cost Accountants of India (ICMAI). It is one of the most prestigious professional qualifications in India."),
            ("Which industries hire CMA professionals?",
             "CMA professionals are valued in manufacturing, banking, IT, healthcare and consulting, for their skills in cost control, budgeting, financial planning and strategic decision-making."),
        ],
    },
    # ------------------------------------------------------------------ short-term courses
    "certification-in-indian-accounting": {
        "source": "https://capitus.in/short-term-courses/certification-in-indian-accounting/",
        "seo_title": "Certification in Indian Accounting, Calicut",
        "seo_description": "2-month Certification in Indian Accounting at Capitus, Calicut: practical accounting, Tally Prime, GST, Income Tax, ESI & EPF and MS Office.",
        "duration": "2 months",
        "eligibility": "Students, graduates and job seekers — whether you are a beginner or looking to upgrade your accounting skills.",
        "overview": [
            "Build a strong foundation in accounting and finance with the Certification in Indian Accounting at Capitus. Designed for students, graduates and job seekers, this industry-oriented programme provides practical training in the essential accounting and taxation concepts required in today’s business environment.",
            "With a strong focus on real-time applications, you will learn how accounting processes work in businesses across various industries. The course covers Practical Accounting, Tally Prime, GST, Income Tax, MS Office, ESI & EPF and Business Laws, helping you develop both technical knowledge and real-world skills.",
        ],
        "why_title": "Why the Certification in Indian Accounting is a smart career choice",
        "why": [
            "Learners gain exposure to accounting software, taxation procedures, payroll compliance, financial reporting and office productivity tools through practical sessions and guided training. Along with technical expertise, the programme includes Skill Development Training to improve communication, professionalism and workplace readiness — preparing you for careers in accounting, taxation, finance, administration and payroll management.",
        ],
        "highlights": [
            "Hands-on, practical sessions on real accounting work",
            "Skill Development Training for communication and workplace readiness",
            "Prepares you for roles in accounting, taxation, payroll and office administration",
        ],
        "modules": [
            ("Practical Accounting", ""), ("Tally Prime", ""), ("Goods and Services Tax (GST)", ""),
            ("Income Tax", ""), ("MS Office", ""), ("ESI & EPF", ""), ("Business Laws", ""),
            ("Skill Development Training", ""),
        ],
        "faqs": [
            ("How long is the Certification in Indian Accounting?", "The course runs for 2 months."),
            ("Who can join?", "Students, graduates and job seekers — beginners as well as those looking to upgrade their accounting skills."),
        ],
    },
    "certification-in-gulf-accounting": {
        "source": "https://capitus.in/short-term-courses/certification-in-gulf-accounting/",
        "seo_title": "Certification in Gulf Accounting, Calicut",
        "seo_description": "Certification in Gulf Accounting at Capitus, Calicut: Tally Prime, UAE VAT, UAE Corporate Tax and MS Office, with placement assistance.",
        "eligibility": "Students and accounting aspirants aiming for accounting jobs in the UAE and the Gulf (GCC).",
        "overview": [
            "Build a successful finance career in the UAE with the Certification in Gulf Accounting at Capitus. This industry-oriented course teaches practical accounting skills such as Tally Prime, MS Office, UAE VAT and UAE Corporate Tax, along with Skill Development Training. Designed by industry experts, it puts you in charge of Gulf accounting systems and business requirements.",
            "The course covers the essential accounting and finance skills required in today’s Gulf job market, including computerised accounting and financial reporting. Under the guidance of experienced faculty and industry experts, students gain practical experience with Gulf accounting systems, tax procedures and real-time business practices.",
        ],
        "why_title": "Why Gulf Accounting is a smart choice for a career in the GCC",
        "why": [
            "The growing, highly competitive GCC job market is increasingly demanding skilled accounting professionals. Through practical training, career-oriented learning and expert guidance, students become confident professionals ready to work in global business environments. The programme also includes interview preparation, communication skill enhancement and placement assistance.",
        ],
        "highlights": [
            "Practical experience with Gulf accounting systems and tax procedures",
            "Interview preparation and communication skill enhancement",
            "Placement assistance",
        ],
        "modules": [
            ("Practical Accounting", ""), ("Tally Prime", ""), ("UAE VAT", ""), ("UAE Corporate Tax", ""),
            ("MS Office", ""), ("Skill Development Training", ""),
        ],
        "faqs": [
            ("Who is the Gulf Accounting course for?",
             "Students and accounting aspirants who want accounting jobs in the UAE and the Gulf."),
            ("Does the course include placement support?",
             "Yes. The programme includes interview preparation, communication skill enhancement and placement assistance."),
        ],
    },
    "masters-in-indian-and-foreign-accounting": {
        "source": "https://capitus.in/short-term-courses/masters-in-indian-and-foreign-accounting/",
        "seo_title": "Master’s in Indian & Foreign Accounting",
        "seo_description": "6-month Master’s in Indian and Foreign Accounting at Capitus, Calicut: GST, Income Tax, UAE VAT and Corporate Tax, Zoho Books and auditing.",
        "duration": "6 months",
        "eligibility": "Freshers and working professionals who want accounting careers in India, the Gulf or abroad.",
        "overview": [
            "Step into the world of global finance with the Master’s in Indian and Foreign Accounting at Capitus. This 6-month programme is designed to help students and accounting aspirants get high-paying jobs in the global accounting environment. Through expert-level training and real-time practical exposure, you gain the confidence and technical expertise international companies require.",
            "The programme gives you the skills to build an accounting career in India, the Gulf and other countries. It covers Practical Accounting, Tally Prime, GST, Income Tax, UAE VAT, UAE Corporate Tax, Advanced Zoho Books, Business Laws and Auditing, with simulation-based return filing for GST, TDS, ESI and EPF for real-world experience in taxation and compliance.",
        ],
        "why_title": "Why Indian and foreign accounting is a smart choice for a global career",
        "why": [
            "Since the pandemic, the global business world has shifted into high gear, creating strong demand for finance professionals with expertise in both Indian and foreign accounting practices. Finance professionals are sought after globally, and Capitus has crafted this programme with that in mind.",
            "Beyond technical learning, the programme focuses on professional skill development, communication training, interview preparation and workplace-based practical sessions, so you finish job-ready with the accounting tools, tax systems and financial practices followed by leading companies in India and abroad.",
        ],
        "highlights": [
            "Simulation-based return filing for GST, TDS, ESI and EPF",
            "Indian and foreign (UAE) taxation in one programme",
            "Communication training and interview preparation",
        ],
        "modules": [
            ("Practical Accounting", ""), ("Tally Prime", ""), ("Goods and Services Tax (GST)", ""),
            ("Income Tax", ""), ("UAE VAT and UAE Corporate Tax", ""), ("Advanced Zoho Books", ""),
            ("Business Laws and Auditing", ""),
            ("Simulation-based return filing", "GST, TDS, ESI and EPF returns."),
            ("Skill Development Training", ""),
        ],
        "faqs": [
            ("How long is the Master’s in Indian and Foreign Accounting?", "The programme runs for 6 months."),
            ("Is it suitable for freshers?",
             "Yes. Whether you are a fresher or a working professional, the course prepares you for accounting careers in India and abroad."),
        ],
    },
    "office-administration": {
        "source": "https://capitus.in/short-term-courses/diploma-in-office-administration/",
        "seo_title": "Office Administration Course in Calicut",
        "seo_description": "3-month Office Administration programme at Capitus, Calicut: MS Office, computer basics, CV preparation, office manners and skill development.",
        "duration": "3 months",
        "eligibility": "Students, graduates and job seekers.",
        "overview": [
            "Build a strong foundation in office management and compliance with the Office Administration programme at Capitus. This 3-month, industry-oriented programme is designed for students, graduates and job seekers, and provides practical training in the key administrative concepts needed in the corporate world today.",
            "Students gain practical skills in Word, Excel and PowerPoint, Tally Prime, Advanced Zoho Books and AI tools, with an emphasis on real-time applications. The curriculum also covers key compliance and operations through simulation, including UAE Corporate Tax, Business Laws, GST, TDS and filing of ESI & EPF returns.",
        ],
        "why_title": "Why office administration is a smart career choice",
        "why": [
            "Participants develop skills in office management, business communication, documentation, record keeping and customer service. These job-ready skills open opportunities in corporate offices, educational institutions, healthcare organisations, government departments and other professional sectors.",
        ],
        "highlights": [
            "Hands-on MS Office and computer skills",
            "CV preparation and self-introduction practice",
            "Opportunities in corporate offices, education, healthcare and government",
        ],
        "modules": [
            ("Word, Excel and PowerPoint", ""), ("Computer basics", ""), ("CV preparation", ""),
            ("Self introduction", ""), ("Office manners", ""), ("Skill Development Training", ""),
        ],
        "faqs": [
            ("How long is the Office Administration course?", "The programme runs for 3 months."),
            ("Where can I work after this course?",
             "In corporate offices, educational institutions, healthcare organisations, government departments and other professional sectors."),
        ],
    },
    "international-accounting-professional": {
        "source": "https://capitus.in/short-term-courses/international-accounting-course-in-calicut/",
        "seo_title": "International Accounting Course in Calicut",
        "seo_description": "5-month International Accounting Professional course at Capitus, Calicut: Tally Prime, GST, Income Tax, UAE VAT and Corporate Tax, placement training.",
        "duration": "5 months",
        "eligibility": "Students, graduates and job seekers. Suitable for beginners and commerce graduates.",
        "overview": [
            "Build a powerful global career in finance and accounting with the International Accounting Professional programme at Capitus. This 5-month, intensive, industry-oriented programme is designed for students, graduates and job seekers who want to make their mark in the corporate world, in India and abroad.",
            "You receive in-depth, hands-on training in core accounting, local taxation and international tax laws, with a strong emphasis on real-time corporate applications: financial accounting, payroll, Tally Prime, GST with simulation software, Income Tax, UAE VAT and UAE Corporate Tax, using tools such as Tally Prime, Zoho Books and MS Excel.",
        ],
        "why_title": "Why international accounting is a smart choice for a global finance career",
        "why": [
            "The programme also includes advanced Skill Development and Placement Training to build communication skills, workplace readiness and professional confidence. It opens opportunities in accounting firms, multinational companies, corporate finance departments and GCC-based organisations, in roles such as Accountant, Accounts Executive, Finance Executive, Payroll Executive and Audit Assistant.",
        ],
        "highlights": [
            "GST practical training using simulation software",
            "Skill Development and Placement Training",
            "Roles such as Accountant, Accounts Executive, Payroll Executive and Audit Assistant",
        ],
        "modules": [
            ("Practical Accounting", ""), ("Tally Prime", ""),
            ("GST", "Practical training using simulation software."),
            ("MS Office, ESI & PF", ""), ("Income Tax", ""), ("UAE VAT and UAE Corporate Tax", ""),
            ("Skill Development Training", ""),
        ],
        "faqs": [
            ("How long is the International Accounting Professional course?", "The programme runs for 5 months."),
            ("What jobs can I apply for after this course?",
             "Roles such as Accountant, Accounts Executive, Finance Executive, Payroll Executive and Audit Assistant, in accounting firms, multinational companies, corporate finance departments and GCC-based organisations."),
        ],
    },
    "diploma-in-financial-accounting": {
        "source": "https://capitus.in/short-term-courses/diploma-in-financial-accounting/",
        "seo_title": "Diploma in Financial Accounting, Calicut",
        "seo_description": "3-month Diploma in Financial Accounting at Capitus, Calicut: Tally Prime, GST, Income Tax, ESI & PF, Zoho Books, MS Office and a language lab.",
        "duration": "3 months",
        "eligibility": "Students, graduates and job seekers.",
        "overview": [
            "Build a strong foundation in accounting and finance with the 3-month Diploma in Financial Accounting at Capitus. This intensive, industry-oriented programme is created for students, graduates and job seekers, and is designed to bridge the gap between academic theory and real-world work, with comprehensive hands-on training in accounting, local taxation and core compliance.",
            "The curriculum ranges from software such as Tally Prime Advanced, Zoho Books and MS Office to frameworks such as Goods and Services Tax (GST), Income Tax, ESI & PF and Business Laws. Alongside technical training, the programme offers advanced Skill Development, a dedicated Language Lab and Placement Training to improve communication, workplace readiness and professional confidence.",
        ],
        "why_title": "Why the Diploma in Financial Accounting is a smart career move",
        "why": [
            "The course combines core accounting concepts with hands-on training in industry-standard software, helping you gain the confidence to handle real-world accounting tasks efficiently.",
            "On completion, you will be prepared for roles such as Accountant, Accounts Assistant, Accounts Executive, Tax Assistant, Payroll Executive and Finance Coordinator across various industries.",
        ],
        "highlights": [
            "Dedicated Language Lab sessions",
            "Skill Development and Placement Training",
            "Roles such as Accountant, Tax Assistant, Payroll Executive and Finance Coordinator",
        ],
        "modules": [
            ("Practical Accounting", ""), ("Tally Prime Advanced", ""), ("Goods and Services Tax (GST)", ""),
            ("Income Tax", ""), ("ESI & PF and Business Laws", ""), ("Zoho Books and MS Office", ""),
            ("Skill Development Training", ""),
        ],
        "faqs": [
            ("How long is the Diploma in Financial Accounting?", "The course runs for 3 months."),
            ("What jobs can I get after the diploma?",
             "Roles such as Accountant, Accounts Assistant, Accounts Executive, Tax Assistant, Payroll Executive and Finance Coordinator."),
        ],
    },
    "ms-office": {
        "source": "https://capitus.in/short-term-courses/ms-office-training/",
        "seo_title": "MS Office Course in Calicut",
        "seo_description": "1-month MS Office course at Capitus, Calicut: Advanced Word, Excel and PowerPoint with hands-on training for the workplace.",
        "duration": "1 month",
        "eligibility": "Students, graduates and job seekers.",
        "overview": [
            "Build essential computer and office skills with the MS Office course at Capitus. This 1-month practical programme is for students, graduates and job seekers who want to boost their productivity and professional efficiency with Microsoft Office tools.",
            "The course covers Advanced Word, Advanced Excel and Advanced PowerPoint through hands-on training focused on real workplace tasks: document creation, data management, reporting, presentations and advanced spreadsheet techniques. Technical training is combined with building workplace readiness and professional confidence.",
        ],
        "why_title": "Why MS Office skills are a smart choice for your career",
        "why": [
            "Microsoft Office tools are used in offices across every sector. Strong Word, Excel and PowerPoint skills improve your productivity and professional efficiency, and they are among the industry-relevant skills companies across various sectors look for.",
        ],
        "highlights": ["Hands-on practice on real workplace tasks", "Skills companies across sectors look for"],
        "modules": [
            ("Advanced Word", "Document creation."),
            ("Advanced Excel", "Data management, reporting and advanced spreadsheet techniques."),
            ("Advanced PowerPoint", "Presentations."),
            ("Skill Development Training", ""),
        ],
        "faqs": [("How long is the MS Office course?", "The course runs for 1 month.")],
    },
    "zoho": {
        "source": "https://capitus.in/short-term-courses/advanced-zoho-training/",
        "seo_title": "Zoho Books Course in Calicut",
        "seo_description": "1-month Zoho Books course at Capitus, Calicut: company setup, invoicing, banking, budgeting, multi-currency, TDS and payroll basics.",
        "duration": "1 month",
        "eligibility": "Students, graduates and job seekers.",
        "overview": [
            "Build a strong career in accounting and finance with the Zoho accounting programme at Capitus. This 1-month intensive programme is for students, graduates and job seekers, and gives you hands-on experience with modern accounting software used by businesses worldwide.",
            "You get practical training on Zoho Books, covering company setup, invoicing, banking, budgeting, multi-currency transactions, TDS accounting, payroll basics and advanced accounting features. Skill Development Training sessions also build your professional and workplace skills.",
        ],
        "why_title": "Why Zoho Books is a smart choice for an accounting career",
        "why": [
            "Zoho Books is modern accounting software used by businesses worldwide. With real-time learning and industry-focused training, you become a job-ready accounting professional who can efficiently handle modern business accounting processes.",
        ],
        "highlights": ["Hands-on Zoho Books practice", "Skill Development Training"],
        "modules": [
            ("Introduction to Zoho Books", ""), ("Account settings and company creation", ""),
            ("Supplier and customer creation", ""), ("Chart of accounts", ""), ("TDS accounting", ""),
            ("Employee timesheet", ""),
            ("Invoicing, banking and budgeting", "Including multi-currency transactions and payroll basics."),
        ],
        "faqs": [("How long is the Zoho course?", "The course runs for 1 month.")],
    },
    "tally": {
        "source": "https://capitus.in/short-term-courses/advanced-tally-training/",
        "seo_title": "Tally Prime Course in Calicut",
        "seo_description": "1-month Tally Prime course at Capitus, Calicut: GST, TDS, POS, bank reconciliation, MIS reports, branch accounting and manufacturing (BOM).",
        "duration": "1 month",
        "eligibility": "Students, graduates and job seekers.",
        "overview": [
            "Build practical accounting skills with the Tally course at Capitus. This 1-month, industry-oriented programme is for students, graduates and job seekers who want hands-on expertise in Tally Prime and modern business accounting.",
            "The course covers GST accounting, POS, TDS, bank reconciliation, MIS reports, multi-currency transactions, branch accounting, manufacturing and BOM, and the advanced Tally features required in today’s accounting industry. With a strong focus on real-time applications, you will see how businesses manage their day-to-day financial operations, and skill development training improves your communication and workplace readiness.",
        ],
        "why_title": "Why Tally Prime is a smart choice for an accounting career",
        "why": [
            "Hands-on expertise in Tally Prime and its advanced features, as required in today’s accounting industry, shows employers you can manage a business’s day-to-day financial operations, from GST and TDS to bank reconciliation and MIS reports.",
        ],
        "highlights": ["Hands-on Tally Prime practice on real business scenarios", "Skill Development Training"],
        "modules": [
            ("Tally Prime introduction", "Including migration from ERP 9 and loading a company on startup."),
            ("Ledgers, groups and chart of accounts", ""),
            ("GST", "Enabling, settings, entries and settlement."),
            ("Bank reconciliation", ""), ("MIS reports", ""),
            ("POS, TDS and multi-currency transactions", ""),
            ("Branch accounting, manufacturing and BOM", ""),
        ],
        "faqs": [("How long is the Tally course?", "The course runs for 1 month.")],
    },
}

TEXT_FIELDS = ("why_title", "seo_title", "seo_description", "duration", "mode", "awarding_body", "eligibility")


class Command(BaseCommand):
    help = "Fill course pages with the course content from capitus.in (only empty fields, unless --overwrite)."

    def add_arguments(self, parser):
        parser.add_argument(
            "--overwrite", action="store_true", help="Replace existing course page content with the capitus.in content."
        )

    def handle(self, *args, overwrite=False, **options):
        updated, skipped = [], []
        with transaction.atomic():
            for slug, d in DETAILS.items():
                course = Course.objects.filter(slug=slug).first()
                if course is None:
                    skipped.append(slug)
                    continue
                changed = False
                values = {f: d.get(f, "") for f in TEXT_FIELDS}
                values["overview"] = "\n\n".join(d["overview"])
                values["why_text"] = "\n\n".join(d.get("why", []))
                for field, value in values.items():
                    if value and (overwrite or not getattr(course, field).strip()):
                        if getattr(course, field) != value:
                            setattr(course, field, value)
                            changed = True
                if changed:
                    course.full_clean()
                    course.save()

                lists = (
                    (course.highlights, [CourseHighlight(course=course, text=t, order=i) for i, t in enumerate(d["highlights"])]),
                    (course.modules, [CourseModule(course=course, title=t, description=desc, order=i)
                                      for i, (t, desc) in enumerate(d["modules"])]),
                    (course.faqs, [CourseFaq(course=course, question=q, answer=a, order=i)
                                   for i, (q, a) in enumerate(d["faqs"])]),
                )
                for manager, items in lists:
                    if items and (overwrite or not manager.exists()):
                        for item in items:
                            item.full_clean(exclude=["course"])
                        manager.all().delete()
                        manager.model.objects.bulk_create(items)
                        changed = True
                if changed:
                    updated.append(slug)

        if updated:
            revalidate_now(["courses"])  # synchronously: a command exits before a background refresh would run
        self.stdout.write(self.style.SUCCESS(f"Course pages filled: {len(updated)}"))
        if skipped:
            self.stdout.write(self.style.WARNING("Not found (run import_courses first): " + ", ".join(skipped)))
