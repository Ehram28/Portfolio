export type EducationItem = {
  level: string;
  institute: string;
  years: string;
  grade: string;
};

export type ProjectItem = {
  title: string;
  description: string;
  tech: string[];
  image: string;
  demoUrl?: string;
  repoUrl?: string;
};

export type CertificationItem = {
  title: string;
  issuer: string;
  date: string;
  details?: string;
  skills?: string[];
  certificateUrl?: string;
  verificationUrl?: string;
  credentialUrl?: string;
};
export type TrainingItem = {
  title: string;
  organization: string;
  type: "Training" | "Internship" | "Job";
  // date: string;
  description: string;
  skills: string[];
  credentialUrl?: string;
  years: string;
};

export type StatItem = {
  label: string;
  value: string;
  detail: string;
};

export type FocusAreaItem = {
  title: string;
  description: string;
  tools: string[];
};

export type UpdateItem = {
  title: string;
  status: string;
  description: string;
  points: string[];
};

export type SkillCategoryItem = {
  name: string;
  command: string;
  summary: string;
  skills: string[];
};

export type BlogPostItem = {
  title: string;
  slug: string;
  date: string; // YYYY-MM-DD
  excerpt: string;
  content: string;
  tags: string[];
  coverImage?: string;
  published: boolean;
};

export type PortfolioData = {
  fullName: string;
  role: string;
  location: string;
  bio: string;
  email: string;
  phone: string;
  whatsapp: string;
  profilePhoto: string;
  cvUrl: string;
  socials: { label: string; href: string }[];
  stats: StatItem[];
  focusAreas: FocusAreaItem[];
  updates: UpdateItem[];
  skills: string[];
  skillCategories: SkillCategoryItem[];
  education: EducationItem[];
  projects: ProjectItem[];
  training:TrainingItem[];
  certifications: CertificationItem[];
  blogPosts: BlogPostItem[];
  hasMacbookModel: boolean;
  showInProgressWatermark: boolean;
};

export const portfolioData: PortfolioData = {
  fullName: "Rizwan Ahmed",
  role: "Digital Forensics Enthusiast | Security-Focused Software Engineer",
  location: "Mirpur AJK, Pakistan",
  bio: "I am a Software Engineering student focused on digital forensics and secure application development. I build web systems with strong attention to evidence integrity, auditability, and security controls. With practical experience in JavaScript, React, Node.js, Python, Linux, and penetration testing labs, I approach every project with an investigator mindset: identify risk, preserve signals, analyze artifacts, and deliver reliable technical outcomes.",
  email: "ehram0506@gmail.com",
  phone: "+92 370 1176322",
  whatsapp: "+92 370 1176322",
  profilePhoto: "/ra/profile_Pic.png",
  // Empty = use the bundled static CV at /resume/rizwan-ahmed-cv.pdf.
  cvUrl: "",
  
  socials: [
    {
      label: "LinkedIn",
     href: "https://www.linkedin.com/in/ehram0605" },
    {
      label: "GitHub",
      href: "https://github.com/Ehram28"
    }
  ],
  stats: [
    {
      label: "Degree",
      value: "BSSE",
      detail: "Software Engineering at MUST, 2024 - 2028"
    },
    {
      label: "Focus",
      value: "DFIR",
      detail: "Endpoint artifacts, logs, timelines, and evidence workflows"
    },
    {
      label: "Build Style",
      value: "Secure UX",
      detail: "Readable dashboards, RBAC, validation, and audit-friendly flows"
    }
  ],
  focusAreas: [
    {
      title: "Endpoint Evidence Triage",
      description:
        "Collecting and organizing process, login, file, and command-line artifacts so analysts can quickly separate normal activity from suspicious signals.",
      tools: ["Windows/Linux artifacts", "Logs", "Python", "Bash"]
    },
    {
      title: "Investigation Dashboards",
      description:
        "Designing searchable interfaces for case data, severity review, and timeline reconstruction with clear status, filters, and role-aware access.",
      tools: ["Next.js", "React", "Node.js", "MongoDB"]
    },
    {
      title: "Security-Aware Engineering",
      description:
        "Building web features with input validation, rate limiting, authentication boundaries, and readable operational behavior from the first version.",
      tools: ["TypeScript", "RBAC", "API validation", "Secure forms"]
    }
  ],
  updates: [
    {
      title: "Endpoint Artifact Intelligence Dashboard",
      status: "Live demo — Dec 2026",
      description:
        "DFIR investigation tool that parses 12 Windows forensic artifacts into one timeline with explainable, MITRE ATT&CK-mapped flags. Includes case management, IOC matching, analyst notes, role-based login, and PDF reporting, with a read-only live demo and a built-in sample intrusion case.",
      points: ["12 artifact parsers", "MITRE ATT&CK-mapped flags", "IOC matching", "Role-based login", "109 automated tests"]
    },
    {
      title: "Portfolio Contact Workflow",
      status: "Production-ready",
      description:
        "Contact route includes spam protection, request rate limiting, Gmail transport support, and client feedback states.",
      points: ["Honeypot field", "IP rate limit", "Email fallback messaging"]
    },
    {
      title: "DFIR Practice Roadmap",
      status: "In progress",
      description:
        "Current learning track is centered on Linux triage, log review, timeline building, and turning lab work into portfolio-ready case studies.",
      points: ["Linux labs", "Log correlation", "Case documentation"]
    }
  ],
  skills: [
    "Digital Forensics",
    "Incident Response",
    "Log Analysis",
    "Threat Hunting",
    "Network Security",
    "JavaScript",
    "React",
    "Node.js",
    "HTML",
    "CSS",
    "C#",
    "Python",
    "Linux (Kali)",
    "Penetration Testing",
    "Leadership"
  ],
  skillCategories: [
    {
      name: "Forensics",
      command: "forensics",
      summary:
        "Collecting, preserving, and analyzing digital evidence — artifacts, logs, and timelines handled with chain-of-custody discipline.",
      skills: [
        "Digital Forensics",
        "Evidence Handling",
        "Chain of Custody",
        "Artifact Analysis",
        "Log Analysis",
        "Live Triage",
        "Windows/Linux Artifacts"
      ]
    },
    {
      name: "Security",
      command: "security",
      summary:
        "Security-first thinking across investigations and the software I build — from threat hunting to authentication boundaries.",
      skills: [
        "Incident Response",
        "Threat Hunting",
        "Network Security",
        "Penetration Testing",
        "RBAC",
        "API Validation",
        "Input Validation",
        "Authentication"
      ]
    },
    {
      name: "Development",
      command: "development",
      summary:
        "Building investigation dashboards and secure web applications with modern JavaScript, Python, and C#.",
      skills: [
        "JavaScript",
        "TypeScript",
        "React",
        "Next.js",
        "Node.js",
        "Python",
        "C#",
        "HTML",
        "CSS",
        "Tailwind CSS"
      ]
    },
    {
      name: "Tools",
      command: "tools",
      summary:
        "The everyday toolkit behind the lab work and the projects — Linux triage, APIs, and databases.",
      skills: [
        "Linux (Kali)",
        "Bash",
        "FastAPI",
        "Express",
        "PostgreSQL",
        "SQLite",
        "MongoDB"
      ]
    }
  ],
  education: [
    // {
    //   level: "Matriculation",
    //   institute: "Minhaj Model High School (MMHS) Liaquatabad, Bhimber",
    //   years: "2020 - 2022",
    //   grade: "A+"
    // },
    {
      level: "FSc (Pre-Engineering)",
      institute: "Read Foundation College, Bhimber AJK",
      years: "2022 - 2024",
      grade: "A"
    },
    {
      level: "BS Software Engineering (In Progress)",
      institute: "Mirpur University of Science and Technology (MUST), Mirpur AJK",
      years: "2024 - 2028",
      grade: "B+"
    }
  ],
  projects: [
    {
      title: "Endpoint Artifact Intelligence Dashboard",
      description:
        "A DFIR investigation tool that parses 12 Windows forensic artifacts (Prefetch, LNK, Jump Lists, Event Logs, browser history, Registry, ShimCache, Amcache, ShellBags, $MFT, Recycle Bin, Windows Timeline) into one timeline, flags suspicious activity with explainable rules mapped to MITRE ATT&CK, and supports case management, IOC matching, analyst notes, role-based login, and PDF investigation reports. Built-in sample case: a fictional after-hours intrusion reconstructed from 40 artifacts. Backed by 109 automated backend tests.",
      tech: ["Python", "FastAPI", "SQLite", "Next.js", "TypeScript", "Tailwind CSS"],
      image: "https://raw.githubusercontent.com/Ehram28/Endpoint-Artifact-Intelligence-Dashboard/main/docs/screenshots/overview.png",
      demoUrl: "https://endpoint-artifact-intelligence-dash.vercel.app",
      repoUrl: "https://github.com/Ehram28/Endpoint-Artifact-Intelligence-Dashboard"
    },
    {
      title: "Incident Timeline Reconstruction Tool",
      description:
        "A case-analysis tool that combines logs from multiple sources and reconstructs an investigation timeline. Built for analysts to correlate events, mark indicators of compromise, and generate concise incident summaries.",
      tech: ["React", "Express", "PostgreSQL", "Tailwind CSS"],
      image: "/projects/project-2.svg"
    },
    {
      title: "Linux Evidence Triage Toolkit",
      description:
        "A modular Python and Bash toolkit for live triage in Linux lab environments. It collects volatile artifacts, system logs, and configuration baselines while preserving chain-of-custody style output files.",
      tech: ["Python", "Bash", "Linux", "DFIR", "Automation"],
      image: "/projects/project-3.svg"
    }
  ],
 training: [
   /*
  {
    title: "Digital Forensics Intern",
    organization: "Cyber Security & Forensics Lab",
    type: "Internship",
    years: "2025 – Present",
    description:
      "Assisted with digital evidence collection, artifact analysis, timeline reconstruction, and documentation of forensic findings.",
    skills: ["Digital Forensics", "DFIR", "Evidence Analysis"],
  },
  {
    title: "Cyber Security Intern",
    organization: "Security Operations Team",
    type: "Internship",
    years: "2025",
    description:
      "Worked with security monitoring, log analysis, incident investigation, and basic threat detection workflows.",
    skills: ["SIEM", "Log Analysis", "Incident Response"],
  },
  {
    title: "Software Engineering Intern",
    organization: "Software Development Team",
    type: "Internship",
    years: "2024 – 2025",
    description:
      "Developed and tested software components using Python, C#, SQL, and modern web technologies.",
    skills: ["Python", "C#", "SQL", "Web Development"],
  },
  {
    title: "Junior Security Analyst",
    organization: "Security Operations Center",
    type: "Job",
    years: "2025 – Present",
    description:
      "Supported security analysis activities including event investigation, network monitoring, threat identification, and technical reporting.",
    skills: ["Security Analysis", "Threat Hunting", "Network Security"],
  },
  */
],
  certifications: [
    {
      title: "Digital Forensics Fundamentals",
      issuer: "Coursework and self-directed lab practice",
      date: "2026",
      details:
        "Core digital forensics concepts covered through coursework and self-directed labs: evidence handling, chain of custody, artifact analysis, and documenting findings in a repeatable way.",
      skills: ["Evidence Handling", "Chain of Custody", "Artifact Analysis"]
      // certificateUrl: "/certificates/digital-forensics-fundamentals.pdf",
      // verificationUrl: "https://example.com/verify/credential-id"
    },
    {
      title: "Linux Security and Evidence Triage",
      issuer: "Kali Linux and forensic lab exercises",
      date: "2026",
      details:
        "Hands-on Linux lab work focused on live evidence triage: collecting volatile artifacts, reviewing system logs, and preserving output in a chain-of-custody style format.",
      skills: ["Kali Linux", "Live Triage", "Log Analysis"]
      // certificateUrl: "/certificates/linux-security-evidence-triage.pdf",
      // verificationUrl: "https://example.com/verify/credential-id"
    },
    {
      title: "Secure Web Application Development",
      issuer: "Project-based practice with React, Node.js, and validation controls",
      date: "2025 - 2026",
      details:
        "Project-based practice building web applications with React and Node.js, with attention to input validation, authentication, and secure handling of user data.",
      skills: ["React", "Node.js", "Input Validation", "Authentication"]
      // certificateUrl: "/certificates/secure-web-application-development.pdf",
      // verificationUrl: "https://example.com/verify/credential-id"
    }
  ],
  
  blogPosts: [
    {
      // Example draft: unpublished, so nothing shows on the site until
      // it is edited and the Published switch is turned on in /admin.
      title: "How I analyze a Windows artifact (example draft)",
      slug: "example-draft",
      date: "2026-12-31",
      excerpt:
        "This is an example draft. Edit it in the admin panel's Blog tab, write your own walkthrough, then turn on Published to make it live.",
      content: [
        "This draft shows the simple format write-ups use. A blank line starts a new paragraph, like this one. Replace everything here with your own notes from the lab.",
        "## Start with the question",
        "Before touching any artifact, write down what you are trying to prove. For example: did this program run on the machine, and when? A clear question keeps the analysis focused and stops you from collecting data you never use.",
        "## What I check first",
        "- The artifact's location and timestamps, recorded before opening anything",
        "- Whether the timestamps agree with each other or look tampered with",
        "- Related artifacts that can confirm or contradict the first finding",
        "> One artifact is a hint. Two artifacts agreeing is evidence.",
        "## Write it up",
        "Finish with what you found, what it means, and what you would check next. Short and honest beats long and vague — that is the whole style of these write-ups.",
      ].join("\n\n"),
      tags: ["DFIR", "Write-up"],
      published: false,
    },
  ],

  hasMacbookModel: false,
  showInProgressWatermark: true
};
