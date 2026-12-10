export interface FestivalInfoSetting {
  name: string;
  edition: string;
  tagline: string;
  subtitle: string;
  start_date: string;
  end_date: string;
  date_display: string;
  venue: string;
  is_date_confirmed: boolean;
  registration_open: boolean;
}

export interface UniversityInfoSetting {
  name: string;
  location: string;
  tagline: string;
  description: string;
  website_url: string;
  highlights: string[];
}

export interface ContactInfoSetting {
  email: string;
  phone: string;
  address: string;
  is_verified: boolean;
  socials: Record<string, string>;
}

export interface CustomRegistrationField {
  id: string;
  label: string;
  type: "text" | "select";
  placeholder?: string;
  options?: string[];
  required: boolean;
}

export interface SiteSettingsMap {
  festival_info: FestivalInfoSetting;
  university_info: UniversityInfoSetting;
  contact_info: ContactInfoSetting;
  registration_custom_fields: CustomRegistrationField[];
}

export interface EventCategoryRow {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  accentColor: "blue" | "indigo" | "sky" | "emerald" | "amber" | "violet";
}

export interface EventWithCategory {
  id: string;
  slug: string;
  title: string;
  short_description: string;
  description: string;
  rules: string;
  eligibility: string;
  banner_url: string;
  participation_mode: "individual" | "team" | "both";
  min_team_size: number;
  max_team_size: number;
  event_date: string;
  start_time: string;
  end_time: string;
  venue: string;
  registration_deadline: string;
  capacity: number;
  registered_count: number;
  is_registration_open: boolean;
  is_featured: boolean;
  prize_details: {
    first: string;
    second: string;
    third: string;
  };
  organizing_department: string;
  contact_person: string;
  contact_email: string;
  updated_at: string;
  category: EventCategoryRow;
}

export interface ScheduleSlot {
  id: string;
  day_number: number;
  title: string;
  description: string;
  start_time: string;
  end_time: string;
  venue: string;
  stage: string;
  event_slug?: string;
}

export interface GameConfigItem {
  id: string;
  slug: string;
  title: string;
  description: string;
  game_type: "quiz" | "coding" | "memory" | "puzzle" | "daily";
  time_limit_seconds: number;
  max_points: number;
}

export interface SponsorItem {
  id: string;
  name: string;
  category: string;
  logo_url: string;
  website_url: string;
  description: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  caption: string;
  category: string;
  image_url: string;
}

export const SITE_SETTINGS: SiteSettingsMap = {
  festival_info: {
    name: "TECHITHON'27",
    edition: "2027",
    tagline: "WHERE INNOVATION MEETS IMAGINATION.",
    subtitle: "Explore technology. Challenge possibilities. Build the future.",
    start_date: "2027-02-18T09:00:00+05:30",
    end_date: "2027-02-20T18:00:00+05:30",
    date_display: "February 18–20, 2027 (Configurable Placeholder)",
    venue: "Atharva University Campus, Malad West, Mumbai (Configurable)",
    is_date_confirmed: false,
    registration_open: true,
  },
  university_info: {
    name: "Atharva University",
    location: "Mumbai, Maharashtra, India",
    tagline: "Empowering Innovation, Research, and Engineering Excellence",
    description:
      "Atharva University, Mumbai fosters an academic ecosystem rooted in hands-on engineering, applied research, interdisciplinary collaboration, and student-led technological innovation.",
    website_url: "https://atharvauniversity.edu.in",
    highlights: [
      "Dedicated innovation laboratories and project incubation spaces",
      "Student-driven technical chapters and engineering communities",
      "Cross-disciplinary tracks across Computing, AI, Electronics, and Design",
      "Collaborative campus spaces hosting hackathons and live showcases",
    ],
  },
  contact_info: {
    email: "techithon@atharvauniversity.edu.in (Placeholder)",
    phone: "+91 022 0000 0000 (Placeholder)",
    address: "Atharva Educational Complex, Malad-Marve Road, Malad West, Mumbai, Maharashtra",
    is_verified: false,
    socials: {},
  },
  registration_custom_fields: [
    {
      id: "github_url",
      label: "GitHub / Portfolio URL",
      type: "text",
      placeholder: "https://github.com/username",
      required: false,
    },
    {
      id: "experience_level",
      label: "Technical Experience Level",
      type: "select",
      options: ["Beginner", "Intermediate", "Advanced"],
      required: false,
    },
  ],
};

export const EVENT_CATEGORIES: EventCategoryRow[] = [
  {
    id: "cat-coding",
    name: "Coding",
    slug: "coding",
    description: "Competitive programming, algorithms, and high-speed problem solving.",
    icon: "Code2",
    accentColor: "blue",
  },
  {
    id: "cat-ai",
    name: "Artificial Intelligence",
    slug: "artificial-intelligence",
    description: "Machine learning, generative AI, computer vision, and data science.",
    icon: "BrainCircuit",
    accentColor: "indigo",
  },
  {
    id: "cat-robotics",
    name: "Robotics",
    slug: "robotics",
    description: "Autonomous bots, rover challenges, and embedded hardware control.",
    icon: "Bot",
    accentColor: "sky",
  },
  {
    id: "cat-webdev",
    name: "Web Development",
    slug: "web-development",
    description: "Full-stack product engineering, UI architecture, and rapid web builds.",
    icon: "Globe",
    accentColor: "emerald",
  },
  {
    id: "cat-electronics",
    name: "Electronics",
    slug: "electronics",
    description: "IoT prototypes, PCB design, and digital circuit debugging.",
    icon: "Cpu",
    accentColor: "sky",
  },
  {
    id: "cat-startup",
    name: "Innovation & Startups",
    slug: "innovation-startups",
    description: "Tech entrepreneurship, product pitching, and venture ideation.",
    icon: "Rocket",
    accentColor: "amber",
  },
  {
    id: "cat-gaming",
    name: "Gaming",
    slug: "gaming",
    description: "Competitive esports tournaments and real-time strategy arenas.",
    icon: "Gamepad2",
    accentColor: "violet",
  },
  {
    id: "cat-quiz",
    name: "Technical Quizzes",
    slug: "technical-quizzes",
    description: "Rapid-fire engineering, CS fundamentals, and emerging tech trivia.",
    icon: "Sparkles",
    accentColor: "amber",
  },
];

const CAT = Object.fromEntries(EVENT_CATEGORIES.map((c) => [c.slug, c]));

export const FESTIVAL_EVENTS: EventWithCategory[] = [
  {
    id: "evt-code-pulse",
    slug: "code-pulse-27",
    title: "CodePulse'27 Algorithmic Sprint",
    short_description:
      "High-intensity competitive programming challenge testing data structures, dynamic programming, and algorithmic speed.",
    description:
      "CodePulse'27 brings together student programmers to solve multi-tier algorithmic challenges under strict time and memory constraints.",
    rules:
      "1. Carry valid college ID and TECHITHON'27 registration QR pass.\n2. Supported languages: C++, Java, Python 3.\n3. Any plagiarism during live rounds results in immediate disqualification.\n4. Judges' tie-breaker rulings are final.",
    eligibility: "Open to undergraduate and postgraduate engineering & CS students.",
    banner_url: "/images/events/coding.svg",
    participation_mode: "both",
    min_team_size: 1,
    max_team_size: 2,
    event_date: "2027-02-18",
    start_time: "10:00",
    end_time: "13:30",
    venue: "Lab Complex A — Block 2 (Configurable)",
    registration_deadline: "2027-02-16T23:59:00+05:30",
    capacity: 120,
    registered_count: 0,
    is_registration_open: true,
    is_featured: true,
    prize_details: {
      first: "Winner Trophy + Merit Certificate (Configurable)",
      second: "Medal + Merit Certificate",
      third: "Merit Certificate",
    },
    organizing_department: "Department of Computer Engineering",
    contact_person: "Faculty Coordinator (Configurable)",
    contact_email: "techithon@atharvauniversity.edu.in",
    updated_at: "2026-12-10T00:00:00.000Z",
    category: CAT["coding"],
  },
  {
    id: "evt-neural-forge",
    slug: "neural-forge-hackathon",
    title: "NeuralForge AI Hackathon",
    short_description:
      "Build, fine-tune, and deploy intelligent AI workflows solving real-world campus, healthcare, or sustainability problems.",
    description:
      "An applied Artificial Intelligence sprint where teams architect end-to-end LLM, computer vision, or predictive ML systems and pitch live to a technical jury.",
    rules:
      "1. Teams of 2 to 4 members.\n2. Problem tracks are released at kickoff.\n3. Open-source models and frameworks are permitted with attribution.\n4. Final evaluation requires a working demonstration.",
    eligibility: "Open to college students with valid institutional ID.",
    banner_url: "/images/events/ai.svg",
    participation_mode: "team",
    min_team_size: 2,
    max_team_size: 4,
    event_date: "2027-02-18",
    start_time: "11:00",
    end_time: "18:00",
    venue: "Innovation Auditorium (Configurable)",
    registration_deadline: "2027-02-16T23:59:00+05:30",
    capacity: 80,
    registered_count: 0,
    is_registration_open: true,
    is_featured: true,
    prize_details: {
      first: "Winner Trophy + AI Track Recognition (Configurable)",
      second: "Runner-up Trophy + Certificate",
      third: "Merit Certificate",
    },
    organizing_department: "Department of AI & Data Science",
    contact_person: "AI Track Lead (Configurable)",
    contact_email: "techithon@atharvauniversity.edu.in",
    updated_at: "2026-12-10T00:00:00.000Z",
    category: CAT["artificial-intelligence"],
  },
  {
    id: "evt-robotitan",
    slug: "autonomous-rover-arena",
    title: "RoboTitan Autonomous Arena",
    short_description:
      "Design and navigate autonomous and precision rovers through multi-obstacle tracks against the clock.",
    description:
      "Engineering meets kinetic precision. Teams calibrate line-following and obstacle-evading rovers across multi-stage arena courses.",
    rules:
      "1. Maximum bot footprint: 30cm x 30cm x 25cm.\n2. Maximum supply voltage: 12V DC.\n3. 3-minute calibration window per team.\n4. Touch penalties apply on manual intervention.",
    eligibility: "Open to diploma, UG, and PG students across engineering streams.",
    banner_url: "/images/events/robotics.svg",
    participation_mode: "team",
    min_team_size: 2,
    max_team_size: 4,
    event_date: "2027-02-19",
    start_time: "09:30",
    end_time: "16:00",
    venue: "Central Quadrangle Arena (Configurable)",
    registration_deadline: "2027-02-16T23:59:00+05:30",
    capacity: 60,
    registered_count: 0,
    is_registration_open: true,
    is_featured: true,
    prize_details: {
      first: "Championship Trophy + Certificate (Configurable)",
      second: "Silver Medal + Certificate",
      third: "Bronze Medal + Certificate",
    },
    organizing_department: "Department of Electronics & Robotics",
    contact_person: "Robotics Coordinator (Configurable)",
    contact_email: "techithon@atharvauniversity.edu.in",
    updated_at: "2026-12-10T00:00:00.000Z",
    category: CAT["robotics"],
  },
  {
    id: "evt-webcraft",
    slug: "webcraft-studio",
    title: "WebCraft Full-Stack Studio",
    short_description:
      "Architect and deploy a responsive, accessible full-stack web product from brief to launch in 6 hours.",
    description:
      "Focused on modern web architecture, accessibility, performance, and design craft under live judging.",
    rules:
      "1. Individual or duo participation.\n2. Source code must be authored during the event window.\n3. Evaluated on UX/UI Craft, Engineering & Security, and Innovation.",
    eligibility: "Open to students passionate about web engineering and UI/UX.",
    banner_url: "/images/events/webdev.svg",
    participation_mode: "both",
    min_team_size: 1,
    max_team_size: 2,
    event_date: "2027-02-19",
    start_time: "10:00",
    end_time: "16:30",
    venue: "Design & Computing Studio (Configurable)",
    registration_deadline: "2027-02-16T23:59:00+05:30",
    capacity: 100,
    registered_count: 0,
    is_registration_open: true,
    is_featured: true,
    prize_details: {
      first: "Best Web Engineering Trophy (Configurable)",
      second: "Runner-up Award",
      third: "Best UI Craft Certificate",
    },
    organizing_department: "Department of Information Technology",
    contact_person: "Web Track Coordinator (Configurable)",
    contact_email: "techithon@atharvauniversity.edu.in",
    updated_at: "2026-12-10T00:00:00.000Z",
    category: CAT["web-development"],
  },
  {
    id: "evt-silicon-spark",
    slug: "silicon-spark-iot",
    title: "SiliconSpark IoT & Circuit Lab",
    short_description:
      "Diagnose hardware schematics and build live sensor-to-cloud microcontroller telemetry prototypes.",
    description:
      "Two-round electronics showdown combining circuit debugging with rapid ESP32/Arduino sensor integration.",
    rules:
      "1. Standard lab equipment provided on benches.\n2. Safety compliance mandatory before power-on checks.",
    eligibility: "Open to Electronics, Electrical, and Mechatronics students.",
    banner_url: "/images/events/electronics.svg",
    participation_mode: "team",
    min_team_size: 2,
    max_team_size: 3,
    event_date: "2027-02-19",
    start_time: "11:00",
    end_time: "15:30",
    venue: "VLSI & Embedded Lab (Configurable)",
    registration_deadline: "2027-02-16T23:59:00+05:30",
    capacity: 60,
    registered_count: 0,
    is_registration_open: true,
    is_featured: false,
    prize_details: {
      first: "Hardware Trophy + Certificate (Configurable)",
      second: "Merit Certificate",
      third: "Merit Certificate",
    },
    organizing_department: "Department of Electronics & Telecommunication",
    contact_person: "Hardware Lead (Configurable)",
    contact_email: "techithon@atharvauniversity.edu.in",
    updated_at: "2026-12-10T00:00:00.000Z",
    category: CAT["electronics"],
  },
  {
    id: "evt-ignite-pitch",
    slug: "ignite-pitch-summit",
    title: "Ignite Tech Startup Pitch",
    short_description:
      "Present original technology ventures and working MVPs to campus mentors and entrepreneurship leads.",
    description:
      "Finalists deliver a focused 7-minute product pitch followed by a 5-minute jury Q&A.",
    rules:
      "1. Pitch deck (max 10 slides) due before round start.\n2. Working prototype demonstrations receive bonus evaluation weight.",
    eligibility: "Open to student founders and innovators across all disciplines.",
    banner_url: "/images/events/startup.svg",
    participation_mode: "team",
    min_team_size: 1,
    max_team_size: 4,
    event_date: "2027-02-20",
    start_time: "10:30",
    end_time: "15:00",
    venue: "Seminar Hall A (Configurable)",
    registration_deadline: "2027-02-16T23:59:00+05:30",
    capacity: 60,
    registered_count: 0,
    is_registration_open: true,
    is_featured: false,
    prize_details: {
      first: "Best Venture Pitch Award (Configurable)",
      second: "Runner-up Citation",
      third: "Jury Special Mention",
    },
    organizing_department: "Atharva Innovation & Entrepreneurship Cell",
    contact_person: "E-Cell Coordinator (Configurable)",
    contact_email: "techithon@atharvauniversity.edu.in",
    updated_at: "2026-12-10T00:00:00.000Z",
    category: CAT["innovation-startups"],
  },
  {
    id: "evt-cyber-arena",
    slug: "cyber-arena-esports",
    title: "CyberArena Tactical Esports",
    short_description:
      "Bracketed campus LAN esports championship with live tactical stage finals.",
    description:
      "Organized competitive gaming championship testing coordination, discipline, and response precision.",
    rules:
      "1. Squad of 5 players.\n2. Standard fair-play rules enforced.\n3. Teams report 20 minutes before scheduled match.",
    eligibility: "Open to registered college students with valid festival pass.",
    banner_url: "/images/events/gaming.svg",
    participation_mode: "team",
    min_team_size: 5,
    max_team_size: 5,
    event_date: "2027-02-20",
    start_time: "09:30",
    end_time: "17:00",
    venue: "Esports Arena — Hall B (Configurable)",
    registration_deadline: "2027-02-16T23:59:00+05:30",
    capacity: 40,
    registered_count: 0,
    is_registration_open: true,
    is_featured: false,
    prize_details: {
      first: "Champions Trophy (Configurable)",
      second: "Runner-up Certificate",
      third: "Semi-finalist Recognition",
    },
    organizing_department: "Student Technical Council",
    contact_person: "Gaming Marshal (Configurable)",
    contact_email: "techithon@atharvauniversity.edu.in",
    updated_at: "2026-12-10T00:00:00.000Z",
    category: CAT["gaming"],
  },
  {
    id: "evt-quantum-quiz",
    slug: "quantum-quiz-bowl",
    title: "Quantum Tech Quiz Bowl",
    short_description:
      "Fast-paced buzzer championship covering systems, AI, cybersecurity, and computing history.",
    description:
      "Starts with a timed written/digital qualifier leading to a live auditorium stage buzzer finale.",
    rules:
      "1. External phones/laptops prohibited during rounds.\n2. Negative scoring applies in rapid buzzer rounds.\n3. Quizmaster decision is final.",
    eligibility: "Open to all registered TECHITHON'27 participants.",
    banner_url: "/images/events/quiz.svg",
    participation_mode: "both",
    min_team_size: 1,
    max_team_size: 2,
    event_date: "2027-02-18",
    start_time: "14:30",
    end_time: "17:00",
    venue: "Main Auditorium (Configurable)",
    registration_deadline: "2027-02-16T23:59:00+05:30",
    capacity: 150,
    registered_count: 0,
    is_registration_open: true,
    is_featured: false,
    prize_details: {
      first: "Quiz Champion Trophy (Configurable)",
      second: "Medal + Certificate",
      third: "Merit Certificate",
    },
    organizing_department: "Department of Computer Science",
    contact_person: "Quiz Coordinator (Configurable)",
    contact_email: "techithon@atharvauniversity.edu.in",
    updated_at: "2026-12-10T00:00:00.000Z",
    category: CAT["technical-quizzes"],
  },
];

export const FESTIVAL_SCHEDULES: ScheduleSlot[] = [
  {
    id: "sch-1",
    day_number: 1,
    title: "Opening Ceremony & Keynote",
    description: "Inauguration of TECHITHON'27 at Atharva University.",
    start_time: "2027-02-18T09:00:00+05:30",
    end_time: "2027-02-18T10:00:00+05:30",
    venue: "Main Auditorium",
    stage: "Main Stage",
  },
  {
    id: "sch-2",
    day_number: 1,
    title: "CodePulse'27 Algorithmic Sprint",
    description: "Primary competitive programming round.",
    start_time: "2027-02-18T10:00:00+05:30",
    end_time: "2027-02-18T13:30:00+05:30",
    venue: "Lab Complex A — Block 2",
    stage: "Computing Track",
    event_slug: "code-pulse-27",
  },
  {
    id: "sch-3",
    day_number: 1,
    title: "NeuralForge AI Hackathon Kickoff",
    description: "Problem statement release and sprint build.",
    start_time: "2027-02-18T11:00:00+05:30",
    end_time: "2027-02-18T18:00:00+05:30",
    venue: "Innovation Auditorium",
    stage: "AI Arena",
    event_slug: "neural-forge-hackathon",
  },
  {
    id: "sch-4",
    day_number: 1,
    title: "Quantum Tech Quiz Bowl",
    description: "Qualifier round and stage buzzer finals.",
    start_time: "2027-02-18T14:30:00+05:30",
    end_time: "2027-02-18T17:00:00+05:30",
    venue: "Main Auditorium",
    stage: "Main Stage",
    event_slug: "quantum-quiz-bowl",
  },
  {
    id: "sch-5",
    day_number: 2,
    title: "RoboTitan Autonomous Trials",
    description: "Bot calibration and multi-obstacle time trials.",
    start_time: "2027-02-19T09:30:00+05:30",
    end_time: "2027-02-19T16:00:00+05:30",
    venue: "Central Quadrangle Arena",
    stage: "Robotics Arena",
    event_slug: "autonomous-rover-arena",
  },
  {
    id: "sch-6",
    day_number: 2,
    title: "WebCraft Full-Stack Studio",
    description: "6-hour full-stack sprint and jury review.",
    start_time: "2027-02-19T10:00:00+05:30",
    end_time: "2027-02-19T16:30:00+05:30",
    venue: "Design & Computing Studio",
    stage: "Computing Track",
    event_slug: "webcraft-studio",
  },
  {
    id: "sch-7",
    day_number: 2,
    title: "SiliconSpark IoT & Circuit Lab",
    description: "Hardware debugging and sensor-to-cloud prototyping.",
    start_time: "2027-02-19T11:00:00+05:30",
    end_time: "2027-02-19T15:30:00+05:30",
    venue: "VLSI & Embedded Lab",
    stage: "Hardware Lab",
    event_slug: "silicon-spark-iot",
  },
  {
    id: "sch-8",
    day_number: 3,
    title: "Ignite Tech Startup Pitch",
    description: "Venture pitch finals and prototype demonstrations.",
    start_time: "2027-02-20T10:30:00+05:30",
    end_time: "2027-02-20T15:00:00+05:30",
    venue: "Seminar Hall A",
    stage: "Startup Stage",
    event_slug: "ignite-pitch-summit",
  },
  {
    id: "sch-9",
    day_number: 3,
    title: "CyberArena Finals & Valedictory",
    description: "Grand LAN finals and official winner announcements.",
    start_time: "2027-02-20T15:00:00+05:30",
    end_time: "2027-02-20T18:00:00+05:30",
    venue: "Main Auditorium",
    stage: "Main Stage",
    event_slug: "cyber-arena-esports",
  },
];

export const FESTIVAL_GAMES: GameConfigItem[] = [
  {
    id: "game-quiz",
    slug: "tech-quiz",
    title: "Tech Quiz Blitz",
    description:
      "Answer curated CS, AI, systems, and web engineering MCQs before the server timer expires.",
    game_type: "quiz",
    time_limit_seconds: 180,
    max_points: 100,
  },
  {
    id: "game-coding",
    slug: "coding-challenge",
    title: "Coding Output Trace",
    description:
      "Predict algorithmic stdout execution results across recursion, hashing, and bit manipulation.",
    game_type: "coding",
    time_limit_seconds: 300,
    max_points: 150,
  },
  {
    id: "game-memory",
    slug: "memory-challenge",
    title: "Circuit Memory Matrix",
    description:
      "Match architecture protocol cards across Easy, Medium, and Hard difficulty tiers in minimum moves.",
    game_type: "memory",
    time_limit_seconds: 180,
    max_points: 120,
  },
  {
    id: "game-puzzle",
    slug: "puzzle-challenge",
    title: "Cipher & Logic Puzzle",
    description:
      "Solve binary conversions, bitwise XOR ciphers, and numeric sequences against the clock.",
    game_type: "puzzle",
    time_limit_seconds: 240,
    max_points: 120,
  },
  {
    id: "game-daily",
    slug: "daily-challenge",
    title: "Daily Tech Challenge",
    description:
      "High-signal daily architecture problem contributing directly to your overall festival rank.",
    game_type: "daily",
    time_limit_seconds: 120,
    max_points: 50,
  },
];

export const FESTIVAL_SPONSORS: SponsorItem[] = [
  {
    id: "sp-aic",
    name: "Atharva Innovation Council",
    category: "Academic Partner",
    logo_url: "/images/sponsors/aic.svg",
    website_url: "https://atharvauniversity.edu.in",
    description: "University academic innovation and research ecosystem partner.",
  },
  {
    id: "sp-cloud",
    name: "Cloud Infrastructure Partner (Placeholder)",
    category: "Platinum Tier",
    logo_url: "/images/sponsors/cloud.svg",
    website_url: "https://vercel.com",
    description: "Replace with confirmed Platinum Sponsor details.",
  },
  {
    id: "sp-guild",
    name: "Campus Engineering Guild (Placeholder)",
    category: "Community Partner",
    logo_url: "/images/sponsors/guild.svg",
    website_url: "https://github.com",
    description: "Replace with confirmed Community Partner details.",
  },
];

export const FESTIVAL_GALLERY: GalleryItem[] = [
  {
    id: "gal-ai",
    title: "AI & Neural Systems Showcase",
    caption: "Applied machine learning models and neural architecture exhibits planned for TECHITHON'27.",
    category: "Exhibitions",
    image_url: "/images/gallery/ai-showcase.svg",
  },
  {
    id: "gal-robo",
    title: "Autonomous Robotics Arena",
    caption: "Precision rover obstacle grounds and hardware prototyping benches.",
    category: "Competitions",
    image_url: "/images/gallery/robotics-arena.svg",
  },
  {
    id: "gal-labs",
    title: "Full-Stack Engineering Labs",
    caption: "Collaborative product building sprints and systems engineering workshops.",
    category: "Workshops",
    image_url: "/images/gallery/fullstack-labs.svg",
  },
  {
    id: "gal-hub",
    title: "Campus Innovation Hub",
    caption: "Student founders, faculty mentors, and engineering teams collaborating at Atharva University.",
    category: "Campus Zones",
    image_url: "/images/gallery/innovation-hub.svg",
  },
];
