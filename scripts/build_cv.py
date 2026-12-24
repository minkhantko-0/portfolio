"""Builds public/minkhantko_cv_fullstack_engineer.pdf. Run from the repo root:

    uv run --with reportlab python scripts/build_cv.py

Wording rules, shared with src/data/resume.ts: job titles in Title Case and
identical in both places; "back-end", "front-end" and "full-stack" hyphenated;
"Web Development Consultant" is the Voix Advisory title and nobody else's; the
degree was not completed, so the CV must never read as if it was.
"""
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import HRFlowable, KeepTogether, Paragraph, SimpleDocTemplate, Spacer

OUT = "public/minkhantko_cv_fullstack_engineer.pdf"
BLUE = "#1a56db"


def style(name, font="Helvetica", size=10, lead=13, color="#333333", **kw):
    return ParagraphStyle(name, fontName=font, fontSize=size, leading=lead, textColor=color, **kw)


NAME = style("name", "Helvetica-Bold", 18, 22, "#000000", alignment=1)
CONTACT = style("contact", size=9, lead=12, color="#555555", alignment=1)
HEAD = style("head", "Helvetica-Bold", 12, 16, "#000000", spaceBefore=11)
TITLE = style("title", "Helvetica-Bold", 10, 13, "#000000", spaceBefore=6)
META = style("meta", "Helvetica-Oblique", 9, 12, "#555555")
BODY = style("body")
ABOUT = style("about", "Helvetica-Oblique")
BULLET = style("bullet", leftIndent=22, bulletIndent=12)


def link(text, url):
    return f'<a href="{url}" color="{BLUE}">{text}</a>'


def section(title, first):
    """a heading that never sits alone at the foot of a page"""
    rule = HRFlowable(width="100%", thickness=0.5, color="#cccccc", spaceBefore=4, spaceAfter=5)
    return KeepTogether([Paragraph(title, HEAD), rule, *first])


def bullets(items):
    return [Paragraph(t, BULLET, bulletText="\u2022") for t in items]


def job(role, company, url, meta, items):
    head = [Paragraph(f"{role} \u2014 {link(company, url)}", TITLE), Paragraph(meta, META)]
    return head + bullets(items)


def project(name, url, tech, about, did):
    shown = url and url.replace("https://", "")
    title = f"{name} ({link(shown, url)})" if url else name
    return [Paragraph(title, TITLE), Paragraph(f"Tech: {tech}", META), Paragraph(about, ABOUT), Paragraph(did, BODY)]


jobs = [
    job("Web Development Consultant", "Voix Advisory", "https://www.voiximpact.com/", "Jun 2026 \u2013 Present | Prague, Czechia (Remote)", [
        "Consult for businesses, NGOs, and non-profit organizations, scoping requirements and translating business goals into technical roadmaps.",
        "Design, build, and ship client web projects end to end, from landing pages and customer registration workflows to AI-powered automations.",
        "Advise clients on technology selection, performance, SEO, and deployment strategy, and provide ongoing maintenance and support.",
    ]),
    job("Product Engineer", "Partipost", "https://www.partipost.com/", "Mar 2026 \u2013 Present | Singapore (Remote)", [
        "Develop and maintain the Partipost mobile application in React Native, delivering new features and improving the user experience.",
        "Maintain and enhance the Partipost Campaign Manager web portal in React, which brands and agencies use to create and manage campaigns.",
        "Collaborate with product, design, and back-end teams to ship features on schedule, occasionally helping on the back-end.",
        "Implement responsive UI components and ensure consistent behavior across web and mobile platforms.",
    ]),
    job("Supervising Full-Stack Developer", "KBZ Bank", "https://www.kbzbank.com/en/", "Oct 2024 \u2013 Mar 2026 | Myanmar", [
        "Led development of KBZ Wiki, the bank\u2019s first AI-integrated product: an AI-powered bank agent that answers questions about policies, announcements, and loan products, built on AWS Bedrock and related AWS services.",
        "Upgraded Firebase Cloud Messaging from the legacy APIs to HTTP v1, improving push notification reliability.",
        "Led and supervised the React front-end development of the Employee Loan Project, and helped build its APIs and set up its infrastructure.",
        "Managed end-to-end development, deployment, and integration of the Earthquake Home Loan Project for bank employees.",
    ]),
    job("Cloud &amp; DevOps Consultant / Full-Stack Developer", "TwoSteps.ai", "https://twosteps.ai/", "Apr 2024 \u2013 Oct 2024 | Remote (Contract)", [
        "Served as the most experienced cloud engineer on a team of four, providing architecture guidance across AWS, Azure, GCP, Cloudflare, and Hostinger VPS.",
        "Co-developed and maintained Benchmark, a clinical performance platform that lets physiotherapists objectively measure patient progress, benchmark results, and generate data-driven rehabilitation plans, contributing to both back-end services (Node.js, Nest.js) and front-end dashboards.",
        "Designed and implemented the observability stack with Elasticsearch and Kibana, enabling real-time log aggregation, alerting, and dashboards.",
        "Provisioned and managed cloud infrastructure on AWS (EC2, ECS, ALB, RDS) and Azure, automating deployments with Docker-based CI/CD pipelines.",
        "Integrated Cloudflare WAF and DNS management to secure public-facing endpoints and improve platform availability.",
    ]),
    job("Full-Stack Developer", "MyanCare Telemedicine", "https://myancare.org/", "Feb 2022 \u2013 Oct 2024 | Myanmar", [
        "Collaborated with product and marketing teams to prioritize features and translate requirements into technical deliverables.",
        "Developed and maintained the front-end and back-end codebases of the MyanCare TeleHealth App using React, Node.js, and PostgreSQL.",
        "Implemented business logic, conducted code reviews, and mentored peers on the YinThway Call Center project.",
        "Led bug resolution, feature development, and full-stack maintenance for the YCare POS system.",
        "Built a cross-platform React Native app with a tRPC back-end for a Japanese client under contract.",
    ]),
]

projects = [
    project("Sun Community Health", "https://schmyanmar.org", "React, Express.js, Node.js, MongoDB",
            "A national non-governmental healthcare organization operating in Myanmar since 2022.",
            "Advised on and delivered websites and web tooling across multiple projects."),
    project("OYA Health", "https://oya.health", "Next.js, Google Cloud",
            "A longevity and preventive-wellness platform blending evidence-based primary care with lifestyle medicine and health-optimization technology.",
            "Revamped the landing page and rebuilt the customer registration workflow."),
    project("Social Lady", "https://social-lady.com", "n8n, OpenAI, Outlook Mail API, Hostinger Cloud",
            "A digital and technology company helping businesses grow, scale, and reach their full potential.",
            "Built an AI-powered daily email digest that summarizes incoming mail, so potential high-value inquiries never get lost in a crowded inbox."),
    project("Myanmar Ahla Gallery", "https://www.myanmarahla.com", "Next.js, React, Vercel",
            "An art gallery in the heart of Yangon showcasing emerging and established Myanmar artists.",
            "Built a dynamic landing page and admin dashboard under contract."),
    project("Meral Myanmar", None, "React Native, Next.js, Clerk, Node.js",
            "A digital banking startup building the future of finance in Myanmar.",
            "Led a junior developer to ship the React Native MVP in 2 weeks. Built the admin panel with Next.js and Clerk in under 2 days."),
    project("Magical Face Luxury Aesthetic Complex", "https://proxclinic.com/clinic/magical-face-luxury-aesthetic", "React Native, Node.js",
            "Myanmar\u2019s biggest luxury aesthetic complex, providing facial and body aesthetic health services.",
            "Sole developer. Consulted directly with the client and delivered on schedule."),
    project("Z8 Real Estate", "https://z8-re.com", "React Native, Next.js, TypeScript",
            "Myanmar\u2019s smartest real-estate technology platform for agents, companies, and individuals.",
            "Shipped an MVP for Android and iOS and built the platform website, in close collaboration with a teammate and a UI/UX designer."),
]

story = [
    Paragraph("Min Khant Ko", NAME),
    Spacer(1, 2 * mm),
    Paragraph(" | ".join([
        link("th.minkhantko@gmail.com", "mailto:th.minkhantko@gmail.com"),
        "+66951045725",
        link("minkhantko.com", "https://minkhantko.com"),
        link("linkedin.com/in/min-khant-ko-b846b0247", "https://linkedin.com/in/min-khant-ko-b846b0247"),
        link("github.com/minkhantko-0", "https://github.com/minkhantko-0"),
    ]), CONTACT),
    section("PROFESSIONAL SUMMARY", [Paragraph(
        "Full-stack software engineer with 5 years of experience building and shipping web and mobile applications across fintech, "
        "healthcare, SaaS, e-commerce, and influencer marketing, including work with NGOs and non-profit healthcare "
        "organizations. Proficient in React, React Native, Node.js, Next.js, AWS, PostgreSQL, MongoDB, and .NET Core. "
        "Proven ability to lead small teams, integrate AI services, and deliver production-ready products under tight deadlines.", BODY)]),
    section("KEY HIGHLIGHTS", bullets([
        "Led the first AI-integrated project at Myanmar\u2019s largest private bank using AWS Bedrock.",
        "Worked with NGOs and non-profits in healthcare, such as Sun Community Health Myanmar.",
        "Shipped 4+ freelance products (web and mobile) across fintech, healthcare, and real estate.",
        "Delivered a digital banking MVP in 2 weeks and its admin panel in under 2 days.",
        "Supervised front-end teams and mentored junior developers across multiple projects.",
    ])),
    section("TECHNICAL SKILLS", [Paragraph(f"<b>{k}:</b> {v}", BODY) for k, v in [
        ("Languages &amp; Frameworks", "JavaScript, TypeScript, Python, React, React Native, Next.js, Angular 8+, Node.js, Nest.js, Express.js, FastAPI, Hono, Bun, .NET Core, HTML, CSS"),
        ("AI &amp; LLM", "LangChain, LangGraph, AWS Bedrock, S3 Vector Store"),
        ("Databases", "PostgreSQL, MySQL, MSSQL, MongoDB, DynamoDB, Firestore"),
        ("Cloud &amp; DevOps", "AWS (Bedrock, Lambda, S3, EC2, ECR, ECS &amp; Fargate, ALB, EventBridge), Azure, Google Cloud, Cloudflare, Docker, Firebase, Heroku, Active Directory"),
        ("Tools &amp; Practices", "Git, tRPC, REST APIs, CI/CD, Code Review, Agile, SEO"),
    ]]),
    section("WORK EXPERIENCE", jobs[0]),
    *[KeepTogether(j) for j in jobs[1:]],
    section("PROJECTS", projects[0]),
    *[KeepTogether(p) for p in projects[1:]],
    section("EDUCATION", [
        Paragraph("Studied Information and Communication Technology (degree not completed)", TITLE),
        Paragraph("University of Technology (Yadanapon Cyber City) | Jul 2018 \u2013 Jul 2021", META),
        *bullets([
            "Studied computer science fundamentals and software engineering.",
            "Won second prize in a university Arduino prototype contest.",
            "Participated in hackathons and programming competitions.",
            "Left during the coup in 2021 to pursue a full-time software development career.",
        ]),
    ]),
    section("LANGUAGES", [Paragraph("English, Burmese", BODY)]),
]

margin = 20 * mm - 6 + 0.33  # SimpleDocTemplate's frame adds 6pt of its own padding
SimpleDocTemplate(
    OUT, pagesize=A4, leftMargin=margin, rightMargin=margin, topMargin=12 * mm, bottomMargin=12 * mm,
    title="Min Khant Ko, Full-Stack Software Engineer: CV", author="Min Khant Ko", subject="Curriculum vitae",
    invariant=1,
).build(story)
print("wrote", OUT)
