export const profile = {
  name: "Min Khant Ko",
  title: "Full-Stack Software Engineer",
  /** the About notebook: what he does, what he is doing now, and how a project goes */
  about: {
    statement: "I build the whole product: the app people use, the API behind it, and the cloud it runs on.",
    now: "Right now I’m a Product Engineer at Partipost in Singapore, and I help businesses and NGOs through Voix Advisory in Prague. I work remotely from Bangkok.",
    steps: [
      { icon: "map", title: "Scope", text: "We turn your goals into a technical roadmap." },
      { icon: "code", title: "Build", text: "Front-end, back-end, and AI where it helps, with code reviews along the way." },
      { icon: "plane", title: "Ship", text: "I deploy it, watch how it runs, and keep maintaining it." },
    ] as const,
  },
  availability: "Available for consulting, and open to the right full-time role.",
  email: "th.minkhantko@gmail.com",
  phone: "+66951045725",
  linkedin: "https://www.linkedin.com/in/min-khant-ko-b846b0247/",
  github: "https://github.com/minkhantko-0",
  cvFile: "/minkhantko_cv_fullstack_engineer.pdf",
};

/** a new message in Gmail, addressed and with a subject */
export const writeUrl = `https://mail.google.com/mail/?${new URLSearchParams({
  view: "cm",
  fs: "1",
  to: profile.email,
  su: "Work inquiry from minkhantko.com",
})}`.replaceAll("+", "%20");

/** each highlight is an object on the desk (Desk.astro): the drawing it
 *  sits on, and, where one fits, the project it points to in the town */
export interface Highlight {
  text: string;
  note: string;
  desk: { kind: "note" | "clouds" | "stack" | "chart" | "calendar" | "postcard"; project?: string };
}

export const highlights: Highlight[] = [
  {
    text: "Architected an AWS-native AI platform at Myanmar’s largest private bank using Bedrock, Lambda, and EventBridge.",
    note: "the bank’s first AI product!",
    desk: { kind: "note", project: "kbz" },
  },
  {
    text: "Led cloud and DevOps strategy across AWS, Azure, GCP, Cloudflare, and Hostinger for the Benchmark clinical platform.",
    note: "multi-cloud, for real",
    desk: { kind: "clouds", project: "benchmark" },
  },
  {
    text: "Built and owned both the back-end and front-end for 4+ production products across fintech, healthcare, and real estate.",
    note: "full ownership",
    desk: { kind: "stack" },
  },
  {
    text: "Implemented an ELK stack (Elasticsearch + Kibana) for real-time performance monitoring and log aggregation.",
    note: "observability nerd",
    desk: { kind: "chart", project: "benchmark" },
  },
  {
    text: "Delivered a digital banking MVP (React Native + Node.js) in 2 weeks, and its admin panel in under 2 days.",
    note: "yes, really → 2 weeks",
    desk: { kind: "calendar", project: "meral" },
  },
  {
    text: "Worked with NGOs and non-profits in healthcare, such as Sun Community Health Myanmar.",
    note: "tech for good",
    desk: { kind: "postcard", project: "sch" },
  },
];

export interface Job {
  role: string;
  company: string;
  /** company website */
  url?: string;
  period: string;
  location: string;
  /** the row's one line, readable without opening it */
  line: string;
  bullets: string[];
  /** phrases inside bullets to hand-annotate; type maps to rough-notation */
  annotate?: { phrase: string; type: "underline" | "highlight" }[];
}

export const experience: Job[] = [
  {
    role: "Web Development Consultant",
    company: "Voix Advisory",
    url: "https://www.voiximpact.com/",
    period: "Jun 2026 – Present",
    location: "Prague, Czechia (Remote)",
    line: "Websites, registration workflows, and AI automations for businesses, NGOs, and non-profits.",
    bullets: [
      "Provide web development consulting to businesses, NGOs, and non-profit organizations, scoping requirements and translating business goals into technical roadmaps.",
      "Design, build, and ship client web projects end to end: landing pages, customer registration workflows, and AI-powered automations.",
      "Advise on technology selection, performance, SEO, and deployment strategy, with ongoing maintenance and support.",
    ],
    annotate: [
      { phrase: "non-profit organizations", type: "highlight" },
    ],
  },
  {
    role: "Product Engineer",
    company: "Partipost",
    url: "https://www.partipost.com/",
    period: "Mar 2026 – Present",
    location: "Singapore (Remote)",
    line: "The Partipost mobile app and the Campaign Manager web portal brands use.",
    bullets: [
      "Develop and maintain the Partipost mobile app in React Native, from new features to its API integrations.",
      "Maintain and enhance the Campaign Manager web portal in React, which brands and agencies use to create and manage campaigns.",
      "Ship responsive UI and shared components with the product, design, and back-end teams, and occasionally help on the back-end.",
    ],
    annotate: [{ phrase: "Campaign Manager", type: "underline" }],
  },
  {
    role: "Supervising Full-Stack Developer",
    company: "KBZ Bank",
    url: "https://www.kbzbank.com/en/",
    period: "Oct 2024 – Mar 2026",
    location: "Myanmar",
    line: "Led the back-end of the bank’s first AI product and supervised a front-end team.",
    bullets: [
      "Architected and led back-end development of the bank’s first AI-integrated product (AWS Bedrock, Lambda, S3, and EventBridge), from API design to infrastructure provisioning.",
      "Led and supervised the front-end development of the Employee Loan Project, and helped build its APIs and set up its infrastructure.",
      "Ran end-to-end delivery of the Earthquake Home Loan Project: server-side logic, deployment pipeline, third-party integrations, and front-end delivery.",
      "Upgraded Firebase Cloud Messaging from legacy APIs to HTTP v1, improving push-notification reliability.",
      "Supervised and mentored a team of front-end developers: code reviews, coding standards, and the occasional pep talk.",
    ],
    annotate: [{ phrase: "first AI-integrated product", type: "highlight" }],
  },
  {
    role: "Cloud & DevOps Consultant / Full-Stack Developer",
    company: "TwoSteps.ai",
    url: "https://twosteps.ai/",
    period: "Apr 2024 – Oct 2024",
    location: "Remote (Contract)",
    line: "Cloud architecture and monitoring for Benchmark, a clinical platform, on a team of four.",
    bullets: [
      "Most experienced cloud engineer on a team of four, with hands-on architecture guidance across AWS, Azure, GCP, Cloudflare, and Hostinger VPS.",
      "Co-built Benchmark, a clinical performance platform for physiotherapists, focusing on the Node.js and Nest.js back-end services.",
      "Designed the ELK observability stack: real-time log aggregation, alerting, and performance dashboards.",
      "Provisioned AWS (EC2, ECS, ALB, RDS) and Azure infrastructure with Docker-based CI/CD pipelines.",
      "Locked down PostgreSQL and MongoDB with database-security and access-control policies; fronted everything with Cloudflare WAF.",
    ],
    annotate: [{ phrase: "ELK observability stack", type: "underline" }],
  },
  {
    role: "Full-Stack Developer",
    company: "MyanCare Telemedicine",
    url: "https://myancare.org/",
    period: "Feb 2022 – Oct 2024",
    location: "Myanmar",
    line: "Owned the back-end of a telehealth app with 700+ doctors.",
    bullets: [
      "Owned the back-end of the MyanCare TeleHealth App: REST APIs with Node.js and Express.js, PostgreSQL stored procedures, RBAC, and data-encryption policies.",
      "Handled both the React front-end and Node.js back-end, keeping API contracts consistent between layers.",
      "Built business logic, schema migrations, and back-end services for the YinThway Call Center; reviewed code and mentored peers.",
      "Led full-stack maintenance of the YCare POS system: critical bug fixes, SQL optimization, and new features end to end.",
      "Sole developer on a cross-platform React Native app with a tRPC back-end for a Japanese client.",
    ],
    annotate: [{ phrase: "Sole developer", type: "highlight" }],
  },
];

export interface Project {
  name: string;
  /** what the business/product is */
  about?: string;
  /** what I did on it */
  description: string;
  tech: string[];
  link?: string;
  stores?: { ios?: string; android?: string };
  flagship?: boolean;
  note?: string;
}

export const projects: Project[] = [
  {
    name: "KBZ Wiki — AI-Powered Bank Agent",
    about:
      "An AI-powered bank agent that answers anything about KBZ Bank, always up to date on policies, announcements, loan changes, and new releases.",
    description:
      "Led back-end architecture and cloud infrastructure for the bank’s first AI product. Built its RESTful APIs and business logic, and supervised the front-end team.",
    tech: [
      "AWS Bedrock",
      "Lambda",
      "EventBridge",
      "Nest.js",
      "React",
      "PostgreSQL",
    ],
    link: "https://kbzwiki.kbzbank.com/",
    flagship: true,
    note: "this one’s my favorite",
  },
  {
    name: "HollywoodPest — Entertainment News Media",
    about:
      "A celebrity and entertainment news site: breaking news, celebrities, sports, and viral stories, plus its own Originals video shows.",
    description:
      "Sole developer, from design to launch. An Astro site built to static pages on Cloudflare, a Sanity Studio newsroom with scheduled publishing and automatic redirects, Turnstile-protected news-tip forms, nightly backups, and structured data for Google and AI search.",
    tech: ["Astro", "Sanity CMS", "TypeScript", "Tailwind CSS", "Cloudflare Workers", "D1", "R2", "Pagefind"],
    link: "https://hollywoodpestmedia.com/",
    note: "the newest one",
  },
  {
    name: "Benchmark — Clinical Performance Platform",
    about:
      "A clinical performance platform that lets physiotherapists objectively measure patient progress, benchmark results, and generate data-driven rehabilitation plans.",
    description:
      "Back-end API services, an ELK-based observability stack, and multi-cloud infrastructure. Team of 4.",
    tech: [
      "Nest.js",
      "PostgreSQL",
      "Elasticsearch",
      "Kibana",
      "Docker",
      "AWS",
      "Azure",
    ],
    link: "https://www.benchmarkps.org/",
  },
  {
    name: "MyanCare TeleHealth App",
    about:
      "Myanmar’s leading telehealth app: advice, diagnosis, treatment, and prescriptions from home, with 700+ top-rated doctors across specialties via video, audio, and text.",
    description:
      "Owned the full back-end: REST API design, PostgreSQL schema and stored procedures, RBAC, and data-encryption policies. Contributed to the React front-end too.",
    tech: [
      "Node.js",
      "Express.js",
      "PostgreSQL",
      "React",
      "React Native",
      "tRPC",
    ],
    link: "https://myancare.org/",
    stores: {
      android: "https://play.google.com/store/apps/details?id=com.myancare&hl=en",
      ios: "https://apps.apple.com/us/app/myancare-telehealth/id1396490288",
    },
  },
  {
    name: "Sun Community Health — NGO",
    about:
      "A national non-governmental healthcare organization operating in Myanmar since 2022.",
    description:
      "Advised on and delivered websites and web tooling across multiple projects.",
    tech: ["React", "Express.js", "Node.js", "MongoDB"],
    link: "https://schmyanmar.org/",
  },
  {
    name: "OYA Health",
    about:
      "A longevity and preventive-wellness platform blending evidence-based primary care with lifestyle medicine and health-optimization technology.",
    description:
      "Revamped the landing page and rebuilt the customer registration workflow.",
    tech: ["Next.js", "Google Cloud"],
    link: "https://oya.health/",
  },
  {
    name: "Social Lady",
    about:
      "A digital and technology company helping businesses grow, scale, and reach their full potential.",
    description:
      "Built an AI-powered daily email digest that summarizes incoming mail, so potential high-value inquiries never get lost in a crowded inbox.",
    tech: ["n8n", "OpenAI", "Outlook Mail API", "Hostinger Cloud"],
    link: "https://social-lady.com/",
  },
  {
    name: "Meral Myanmar — Digital Banking",
    about: "A digital banking startup building the future of finance in Myanmar.",
    description:
      "Designed the Node.js, Express.js, and PostgreSQL API layer. Led a junior developer to ship the React Native MVP in 2 weeks; built the Next.js admin panel in under 2 days.",
    tech: ["React Native", "Next.js", "Express.js", "PostgreSQL", "Clerk"],
    note: "MVP in 2 weeks",
  },
  {
    name: "Myanmar Ahla Gallery",
    about:
      "A vibrant art gallery in the heart of Yangon, showcasing emerging and established Myanmar artists.",
    description:
      "Hono-based back-end API and admin dashboard built under contract, plus the front-end landing page.",
    tech: ["Next.js", "Hono", "PostgreSQL", "Vercel"],
    link: "https://www.myanmarahla.com",
  },
  {
    name: "Magical Face Luxury Aesthetic Complex",
    about:
      "Myanmar’s biggest luxury aesthetic complex, providing facial and body aesthetic health services.",
    description:
      "Sole developer: REST API and MongoDB schema design, back-end business logic, and the React Native front-end. Delivered on schedule.",
    tech: ["React Native", "Node.js", "Express.js", "MongoDB"],
    link: "https://proxclinic.com/clinic/magical-face-luxury-aesthetic",
    stores: {
      android:
        "https://play.google.com/store/apps/details?id=com.myancare.magicalface&hl=en",
      ios: "https://apps.apple.com/us/app/magical-face-aesthetic/id6739198220",
    },
  },
  {
    name: "Z8 Real Estate",
    about:
      "Myanmar’s smartest real-estate technology platform for agents, companies, and individuals.",
    description:
      "Nest.js back-end with PostgreSQL alongside the React Native app, plus the platform website. Shipped Android and iOS MVPs with a teammate and a UI/UX designer.",
    tech: ["React Native", "Next.js", "TypeScript", "Nest.js", "PostgreSQL"],
    link: "https://z8-re.com/",
    stores: {
      android:
        "https://play.google.com/store/apps/details?id=com.mc.z8realestate&hl=en",
      ios: "https://apps.apple.com/us/app/z8/id6748935878",
    },
  },
];

/**
 * Only skills a project above can prove. `tech` lists the tags to look for in
 * projects[].tech; Skills.astro finds the projects and links to them, and the
 * build fails if a skill has none.
 */
/** `tech` finds the projects that prove a skill; `jobs` names employers who are not in the town */
export const skills: { group: string; items: { name: string; tech: string[]; jobs?: string[] }[] }[] = [
  {
    group: "Web and mobile",
    items: [
      { name: "React", tech: ["React"], jobs: ["Partipost"] },
      { name: "React Native", tech: ["React Native"], jobs: ["Partipost"] },
      { name: "Next.js", tech: ["Next.js"] },
      { name: "TypeScript", tech: ["TypeScript"] },
      { name: "Astro", tech: ["Astro"] },
    ],
  },
  {
    group: "Back-end and data",
    items: [
      { name: "Node.js, Express.js", tech: ["Node.js", "Express.js"] },
      { name: "Nest.js", tech: ["Nest.js"] },
      { name: "tRPC", tech: ["tRPC"] },
      { name: "PostgreSQL", tech: ["PostgreSQL"] },
      { name: "MongoDB", tech: ["MongoDB"] },
    ],
  },
  {
    group: "Cloud and AI",
    items: [
      { name: "AWS", tech: ["AWS", "AWS Bedrock", "Lambda", "EventBridge"] },
      { name: "Cloudflare", tech: ["Cloudflare Workers"] },
      { name: "Docker", tech: ["Docker"] },
      { name: "Elasticsearch, Kibana", tech: ["Elasticsearch", "Kibana"] },
      { name: "OpenAI, n8n", tech: ["OpenAI", "n8n"] },
    ],
  },
];

export const education = {
  /** attended, not completed — see the closing note. Do not reword to a
      completed degree without also restoring `alumniOf` in Base.astro. */
  degree: "Studied Information and Communication Technology",
  school: "University of Technology (Yadanapon Cyber City)",
  period: "Jul 2018 – Jul 2021",
  notes: [
    "Computer science fundamentals, algorithms, databases, and software engineering.",
    "Second prize in a university Arduino prototype contest.",
    "Left in 2021 to pursue a full-time software development career.",
  ],
};

export const languages = ["English", "Burmese"];
