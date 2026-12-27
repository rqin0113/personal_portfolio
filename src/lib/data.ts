// ---- identity ----

export type HighlightLink = { text: string; href: string; icon?: string };
// `marks`: phrases in `text` that are shown in bold
export type Highlight = { text: string; link?: HighlightLink; marks?: string[]; sub?: Highlight[] };

export const profile = {
  name: "Riza Qin",
  // drop a photo in /public (e.g. /headshot.jpg) and set the path here
  headshot: "/headshot.jpg" as string,
  // the hero's list of roles; `link` turns that phrase of the text into a link
  // `icon` (in /public/logos) shows just before the linked phrase
  highlights: [
    { text: "CS & Finance + Stats @ UWaterloo", link: { text: "UWaterloo", href: "https://uwaterloo.ca/", icon: "/logos/uwaterloo.png" } },
    { text: "prev Developer Intern @ OpenText", link: { text: "OpenText", href: "https://www.opentext.com/", icon: "/logos/opentext.png" } },
    {
      text: "VP Development @ DSC",
      link: { text: "DSC", href: "https://www.uwdatascience.ca/", icon: "/logos/dsc.png" },
      sub: [
        { text: "leading development of the CxC 2027 website", link: { text: "CxC 2027 website", href: "https://cxc.uwdatascience.ca/" } },
      ],
    },
  ] as Highlight[],
  // a short paragraph under the roles; each entry is a sentence
  about: [
    { text: "I enjoy building full-stack applications and exploring applied AI.", marks: ["full-stack applications", "applied AI"] },
    { text: "When I'm not coding, I'm usually on the curling ice, learning something new, or checking out a new restaurant." },
  ] as Highlight[],
  description:
    "Riza Qin: CS & Finance + Stats at the University of Waterloo. Full-stack development, applied AI and machine learning.",
  role: "Software Developer | AI Engineer | Data Scientist",
  location: "Waterloo/Toronto, ON",
  email: "r32qin@uwaterloo.ca",
  github: "github.com/rqin0113",
  linkedin: "linkedin.com/in/riza-qin",
  tagline: "full-stack · applied AI · data — shipping real things",
};

// ---- academics ----

export const education = {
  school: "University of Waterloo",
  degree: "Computer Science and Finance; Joint Honours in Statistics",
  period: "Sep 2025 — Apr 2030",
  gpa: "87%",
  coursework: [
    "Python (91%)",
    "Data Structures and Algorithms",
    "Object-Oriented Software Development",
    "Probability & Statistics",
  ],
};

// ---- awards ----

export type Award = { contest: string; year: string; honour: string };

export const awards: Award[] = [
  { contest: "Euclid Mathematics Contest", year: "2024", honour: "Certificate of Distinction · Top 10%" },
  { contest: "Canadian Senior Mathematics Contest (CSMC)", year: "2024", honour: "Certificate of Distinction" },
];

// ---- work ----

export type Experience = {
  company: string;
  companyUrl?: string;
  role: string;
  period: string;
  location: string;
  summary: string;
  // small line shown under the summary (e.g. hours / term)
  note?: string;
  bullets: string[];
  // phrases inside the bullets that become links
  links?: { text: string; href: string }[];
};

export const experience: Experience[] = [
  {
    company: "OpenText",
    role: "Software Engineer Intern",
    period: "Sep 2026 — Dec 2026",
    location: "Waterloo, ON",
    summary:
      "Built automated performance and integration workflows for OpenText Content Server.",
    bullets: [
      "Developed automated JavaScript workflows using LoadRunner DevWeb, implementing HTTP requests, session token extraction, and response validation for Content Server authentication, search, and document retrieval.",
      "Tested end-to-end interactions across a distributed multi-VM architecture, involving Content Server frontend and backend services, OTDS authentication, and a Microsoft SQL Server database.",
    ],
  },
  {
    company: "Waterloo Data Science Club",
    companyUrl: "https://www.uwdatascience.ca/",
    role: "Vice President of Development",
    period: "Nov 2026 — Present",
    location: "Waterloo, ON",
    summary:
      "Leading the development team behind the club's web platforms, serving 300+ members and 750+ hackathon applicants.",
    bullets: [
      "Lead a 10-member development team, overseeing technical projects, coordinating developer contributions, and collaborating with other subteams, including Events and Design, to deliver club initiatives.",
      "Develop full-stack applications for club initiatives, including DSC Hunt and the annual CxC hackathon website, using TypeScript, JavaScript, Next.js, Python, and SQL.",
    ],
    links: [
      { text: "DSC Hunt", href: "https://dsc-hunt.uwdatascience.ca/" },
      { text: "CxC", href: "https://cxc.uwdatascience.ca/" },
    ],
  },
  {
    company: "WAT.ai",
    role: "Machine Learning Engineer",
    period: "Apr 2026 — Dec 2026",
    location: "Waterloo, ON",
    summary:
      "Built the model leaderboard and forecast comparison tools for Weatherloo, a team project benchmarking and correcting weather forecasts.",
    bullets: [
      "Built a React leaderboard ranking 10+ weather forecasting methods, including HRRR, ECMWF AIFS, and GraphCast, by RMSE, MAE, bias, and anomaly correlation at 6–72 h lead times, using 2025 observations from Waterloo and Toronto Pearson Airport.",
      "Developed a model comparison screen in React Native and TypeScript with interactive temperature and wind charts for 5 models, plus scripts that compute and validate 24 h RMSE for 4 of them from 1,000+ forecast-observation pairs each.",
    ],
  },
];

// ---- teaching & academic ----

export const teaching: Experience[] = [
  {
    company: "School of Accounting and Finance",
    role: "Course Assistant",
    period: "Dec 2026 — Present",
    location: "Waterloo, ON",
    summary:
      "Supporting AFM 382 through in-person participation tracking and course administration.",
    bullets: [],
  },
];

// homepage research section
export const research: Experience[] = [
  {
    company: "UWaterloo Women in Math (WiM)",
    companyUrl: "https://uwaterloo.ca/women-in-mathematics/",
    role: "Undergrad Researcher",
    period: "Dec 2026 — Present",
    location: "Supervised by Tea Fazio and Gaia Noseworthy",
    summary: "Research project: Lean Mean Learning Machines.",
    bullets: [
      "Will study the mathematics and theory behind machine learning methods such as linear regression, decision trees, and neural networks, implementing them on real-world datasets, visualizing results, and analyzing when and why they fail.",
    ],
  },
  {
    company: "UWaterloo Women in Math (WiM)",
    companyUrl: "https://uwaterloo.ca/women-in-mathematics/",
    role: "Undergrad Researcher",
    period: "Dec 2025 — Apr 2026",
    location: "Supervised by Dr. Mathieu Rundström",
    summary:
      "Studied Helly's Theorem: intersection properties in high-dimensional geometry and their applications to optimization.",
    bullets: [
      "Studied intersection structure in high-dimensional convex sets, connecting classical results to modern optimization problems.",
      "Delivered a research presentation on Helly's Theorem and its applications to optimization.",
    ],
    links: [
      {
        text: "research presentation",
        href: "https://uwaterloo.ca/women-in-mathematics/sites/default/files/uploads/documents/co-4-w26-drp-slides_1.pdf",
      },
    ],
  },
];

export type Project = {
  id: string;
  index: string;
  name: string;
  status: "shipped" | "research" | "in-progress" | "internship";
  year: string;
  tagline: string;
  problem: string;
  approach: string;
  outcome: string;
  metrics: { label: string; value: string }[];
  stack: string[];
  links?: { label: string; href: string }[];
  // screenshot / demo shown in the project popup
  image?: { src: string; alt: string; width: number; height: number };
  // optional looping demo clip; plays in place of the image, which becomes its poster
  video?: string;
  accent: "cyan" | "violet" | "lime" | "amber" | "rose";
};

export const projects: Project[] = [
  {
    id: "opentext",
    index: "P-05",
    name: "OpenText Content Server Performance Testing",
    status: "internship",
    year: "2026",
    tagline: "Automated JavaScript performance testing for OpenText Content Server across a dual-instance, multi-VM environment.",
    problem:
      "Performance results vary with factors such as time of day and browser, making it difficult to determine whether a change in response time reflects the server and workflow themselves or only the conditions of the test.",
    approach:
      "Our team set up two identically configured instances of OpenText Content Server, each tested under the same workload to provide a controlled comparison. Front-end and back-end services were hosted on separate VMs to help isolate the source of a slowdown. I automated login, search, document retrieval, and logout in JavaScript using LoadRunner DevWeb, measuring each step as a separate transaction and monitoring CPU and memory usage during test runs.",
    outcome:
      "Automated workflows that run identical workloads on both instances concurrently, making benchmarks more reliable and reproducible by minimizing environmental confounding in performance measurements.",
    metrics: [
      { label: "scripting", value: "LoadRunner DevWeb" },
      { label: "load runs", value: "LoadRunner Controller" },
    ],
    stack: ["JavaScript", "LoadRunner", "OTDS", "PowerShell", "Windows Server"],
    image: {
      src: "/projects/opentext.png",
      width: 1440,
      height: 900,
      alt: "Slides from Riza's OpenText internship showcase: Content Server, the LoadRunner test script and transaction timings, load test graphs and a summary",
    },
    video: "/projects/opentext.webm",
    accent: "cyan",
  },
  {
    id: "easyonboard",
    index: "P-01",
    name: "EasyOnboard",
    status: "shipped",
    year: "2026",
    tagline: "AI-powered enterprise onboarding assistant that answers questions from internal docs, with source citations.",
    problem:
      "New hires lose days digging through scattered documentation to figure out tool setup and access prerequisites — and generic chatbots hallucinate answers that aren't grounded in the company's actual docs.",
    approach:
      "Built a RAG pipeline with hybrid retrieval (BM25 + TF-IDF) and the OpenAI API, served through FastAPI, to generate documentation-grounded answers. Implemented LangGraph troubleshooting workflows with configurable retrieval ranking, tool-specific filtering, and fallback handling for unsupported queries.",
    outcome:
      "An enterprise onboarding assistant that cites its sources, guides users through troubleshooting, and falls back gracefully when the docs don't cover a question.",
    metrics: [
      { label: "retrieval", value: "BM25 + TF-IDF" },
      { label: "workflows", value: "LangGraph" },
      { label: "service", value: "FastAPI" },
    ],
    stack: ["Python", "FastAPI", "RAG", "LangChain", "LangGraph", "OpenAI API"],
    links: [
      { label: "GitHub", href: "https://github.com/rqin0113/EasyOnboard" },
    ],
    image: {
      src: "/projects/easyonboard.png",
      width: 1440,
      height: 900,
      alt: "EasyOnboard overview: onboarding progress, next setup steps, tools and an AI assistant panel",
    },
    video: "/projects/easyonboard.webm",
    accent: "lime",
  },
  {
    id: "weatherloo",
    index: "P-04",
    name: "Weatherloo",
    status: "shipped",
    year: "2026",
    tagline: "ML-corrected weather forecasts for Waterloo and Toronto, built with WAT.ai.",
    problem:
      "Weather models like HRRR and ECMWF AIFS carry systematic local biases, and it's hard to tell which one to trust for a given place without checking it against what actually happened.",
    approach:
      "Our team benchmarks 10+ forecasting methods against 2025 observations from Waterloo and Toronto Pearson Airport, and trains a CNN that corrects HRRR at each station. I built the React leaderboard that ranks methods by RMSE, MAE, bias, and anomaly correlation across 6–72 h forecast horizons, redesigned the dashboard UI, and developed the forecast app's interactive 5-model comparison screen in React Native and TypeScript, along with automated pipelines that compute and validate 24 h RMSE from 1,000+ forecast-observation pairs per model.",
    outcome:
      "A benchmarking dashboard and a forecast app serving live CNN-corrected forecasts. On unseen 2025 data, the team's CNN cut temperature RMSE against raw HRRR by 19% in Waterloo and 32% at Toronto Pearson.",
    metrics: [
      { label: "models", value: "HRRR · AIFS · GraphCast" },
      { label: "correction", value: "CNN" },
    ],
    stack: ["React", "JavaScript", "React Native", "TypeScript", "Python", "CNN"],
    links: [
      { label: "GitHub", href: "https://github.com/weatherloo/weatherloo-internal" },
    ],
    image: {
      src: "/projects/weatherloo.png",
      width: 1440,
      height: 900,
      alt: "Weatherloo dashboard: HRRR CNN-corrected forecast for the Waterloo station, with current temperature, hourly forecast, precipitation and sunrise",
    },
    video: "/projects/weatherloo.webm",
    accent: "cyan",
  },
  {
    id: "socialscript",
    index: "P-02",
    name: "SocialScript",
    status: "shipped",
    year: "2026",
    tagline: "LLM-powered training platform for autistic youth to practice workplace communication.",
    problem:
      "Autistic youth often have few low-stakes spaces to rehearse the messy, unscripted social interactions of work and school. Static role-play scripts can't adapt — and a wrong response in real life is hard to take back.",
    approach:
      "Used Google Gemini 2.5 to simulate workplace conversations, and engineered multi-turn conversational feedback and replay workflows with FastAPI, prompt-engineered agents, and ElevenLabs TTS for real-time AI-driven voice interactions.",
    outcome:
      "An end-to-end platform submitted to Hack The Globe, with 10+ workplace communication scenarios to practice, real-time voice interaction, and feedback and replay after each conversation.",
    metrics: [
      { label: "model", value: "Gemini 2.5" },
      { label: "voice", value: "ElevenLabs" },
      { label: "loop", value: "adaptive" },
    ],
    stack: ["React", "TypeScript", "FastAPI", "Gemini API", "ElevenLabs"],
    links: [
      { label: "Devpost", href: "https://devpost.com/software/socialscript" },
      { label: "GitHub", href: "https://github.com/ryanwng/Hack_The_Globe" },
    ],
    image: {
      src: "/projects/socialscript.png",
      width: 1440,
      height: 900,
      alt: "SocialScript's landing page, then the Workplace map: walk between rooms and pick a social scenario to practice",
    },
    video: "/projects/socialscript.webm",
    accent: "cyan",
  },
  {
    id: "helly",
    index: "P-03",
    name: "Research on Helly's Theorem",
    status: "research",
    year: "2025–26",
    tagline: "Intersection properties in high-dimensional geometry and their applications to optimization.",
    problem:
      "Helly's Theorem characterizes when a family of convex sets shares a common point — a deceptively simple statement with deep consequences for high-dimensional geometry and optimization.",
    approach:
      "Conducted research on Helly's Theorem under the supervision of Dr. Mathieu Rundström (Dec 2025 – Apr 2026), exploring intersection properties in high-dimensional geometry and their applications to optimization.",
    outcome:
      "Delivered a research presentation on Helly's Theorem and its applications to optimization.",
    metrics: [
      { label: "field", value: "discrete geometry" },
      { label: "focus", value: "optimization" },
    ],
    stack: ["Discrete Geometry", "Optimization"],
    links: [
      {
        label: "Presentation",
        href: "https://uwaterloo.ca/women-in-mathematics/sites/default/files/uploads/documents/co-4-w26-drp-slides_1.pdf",
      },
    ],
    image: {
      src: "/projects/helly.png",
      width: 1440,
      height: 900,
      alt: "Slides from the Helly-type Theorems in Geometry presentation: convex sets, transversals and Cantor's intersection theorem",
    },
    video: "/projects/helly.webm",
    accent: "amber",
  },
];

export type Skill = {
  group: string;
  items: { name: string; level: number; note?: string }[];
};

export const skills: Skill[] = [
  {
    group: "Languages",
    items: [
      { name: "Python", level: 0.95 },
      { name: "Java", level: 0.8 },
      { name: "JavaScript / TypeScript", level: 0.9 },
      { name: "C / C++", level: 0.7 },
      { name: "HTML", level: 0.95 },
      { name: "CSS", level: 0.9 },
      { name: "JSON", level: 0.95 },
      { name: "SQL", level: 0.75 },
      { name: "R", level: 0.6 },
      { name: "Racket", level: 0.55 },
    ],
  },
  {
    group: "Frameworks & Tools",
    items: [
      { name: "React", level: 0.9 },
      { name: "Next.js", level: 0.85 },
      { name: "FastAPI", level: 0.9 },
      { name: "REST APIs", level: 0.85 },
      { name: "Node.js", level: 0.7 },
      { name: "Flask", level: 0.7 },
      { name: "Git", level: 0.9 },
      { name: "GitHub", level: 0.9 },
      { name: "Linux", level: 0.75 },
      { name: "Jupyter", level: 0.85 },
      { name: "VS Code", level: 0.95 },
    ],
  },
  {
    group: "AI / GenAI & ML",
    items: [
      { name: "LLM APIs", level: 0.9 },
      { name: "Prompt engineering", level: 0.9 },
      { name: "Scikit-learn", level: 0.85 },
      { name: "TensorFlow", level: 0.7 },
      { name: "PyTorch", level: 0.75 },
      { name: "Pandas", level: 0.9 },
      { name: "NumPy", level: 0.9 },
      { name: "Matplotlib", level: 0.8 },
    ],
  },
];

// homepage skills section — grouped tags (the terminal `skills` command uses `skills` above)
export type SkillGroup = { group: string; items: string[] };

export const skillGroups: SkillGroup[] = [
  {
    group: "Software Engineering",
    items: [
      "Python",
      "C/C++",
      "SQL",
      "JavaScript/TypeScript",
      "Linux",
      "Git",
      "REST APIs",
      "React",
      "FastAPI",
    ],
  },
  {
    group: "AI/ML",
    items: [
      "PyTorch",
      "Pandas",
      "NumPy",
      "Scikit-learn",
      "LLM APIs",
      "RAG",
      "LangChain",
      "LangGraph",
      "AI Agent Development",
    ],
  },
];

// ---- personal ----

export const now = [
  "working across software testing, development, and machine learning",
  "refining the Curling Shot Advisor",
  "building projects that connect software and real-world problems",
];

export const hobbies = [
  "🥌 curling: 3+ years, TDSSAA Regional Champion (x2), UW Curling Club exec + player. strategy-heavy sport that also inspired one of my projects",

  "🍜 food + city exploration: hunting hidden gems, trying new spots, and revisiting comfort places. current obsession: Ngogo (downtown Toronto)",

  "🧠 psychology: personality tests...guess my MBTI type 👀 (click to reveal)",

  "✈️ travel: 20+ cities across Asia, North America, and Europe. I like seeing how different places think and live",
];

export type Track = { title: string; artist: string; url: string };

export const music: Track[] = [
  {
    title: "nowhere, nobody",
    artist: "Ariana Grande",
    url: "https://open.spotify.com/search/nowhere%2C%20nobody%20Ariana%20Grande",
  },
  {
    title: "Drop Dead",
    artist: "Olivia Rodrigo",
    url: "https://open.spotify.com/track/6gkbtMtioHgtyGjrMel6ei",
  },
  {
    title: "Dream",
    artist: "LISA",
    url: "https://open.spotify.com/search/Dream%20LISA",
  },
];

export const quotes: { text: string; by?: string }[] = [
  { text: "for whatever we lose (like a you or a me) it's always ourselves we find in the sea", by: "E.E. Cummings" },
  { text: "a ship is safe in harbor, but that's not what ships are for", by: "John A. Shedd " },
  { text: "miles to go before I sleep 🌙", by: "Robert Frost" },
];
