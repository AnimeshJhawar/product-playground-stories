// Everything the home page says about work, study and life. Edit the words here;
// sections.tsx only decides how they are shown.

// Everything I have built, work and my own, in the order I would show it to someone.
// "made" is what I did, in my words; "story" is how it went.
export type Build = {
  id: string;
  title: string;
  where: string;
  year?: string;
  mine: boolean;
  made: string;
  story?: string;
  facts: string[];
  links?: { label: string; href: string }[];
};

export const dawadaar = {
  demo: "https://dawadaar.up.railway.app",
  video: "https://www.youtube.com/watch?v=oQfJs5H5Xhw",
};

export const builds: Build[] = [
  {
    id: "ads",
    title: "Image ads that research, write, draw and wait for a yes",
    where: "Gushwork",
    year: "2026",
    mine: false,
    made: "I wrote the spec and prototyped it first, then worked alongside the engineers who built the real thing.",
    story: "It runs Meta ads for industrial businesses: agents research the company and draft the creative, the client approves, and it goes live. The hard part was taste. An AI-made ad has to be good enough that a real business owner says yes, and a person has to sign off at the right moment.",
    facts: ["Built from zero", "Research to launch", "A person approves"],
  },
  {
    id: "sdr",
    title: "A sales rep that never forgets a lead",
    where: "Gushwork",
    year: "2026",
    mine: false,
    made: "I shaped it from the first prototype onward: what it says, when it calls and when it emails.",
    story: "Small businesses lose leads because nobody follows up fast enough. This one calls and emails every new lead in the client's name, handles the replies, and knows when to step back and hand the lead to a person.",
    facts: ["Calls and emails", "Speaks as the client", "Hands over warm leads"],
  },
  {
    id: "keywords",
    title: "Keyword research by a team of agents",
    where: "Gushwork",
    year: "2026",
    mine: false,
    made: "A team project. I worked on making its quality measurable.",
    story: "It decides which searches a client's pages should go after, replacing slow manual research.",
    facts: ["Many agents at once", "Tested before shipping", "Faster runs"],
  },
  {
    id: "video",
    title: "A video ad built from a business's own photos",
    where: "Gushwork",
    year: "2026",
    mine: false,
    made: "I have been prototyping a way to turn what a business can prove, plus its real photos, into a short vertical video ad.",
    story: "It takes what a business can show and prove and turns it into a short vertical ad. A person watches the final cut before anything goes out.",
    facts: ["Working prototype", "Checked before a person sees it", "Real product, never invented"],
  },
  {
    id: "seo-images",
    title: "Prompts that draw the pictures on search pages",
    where: "Gushwork",
    year: "2026",
    mine: false,
    made: "Where I started. I wrote the prompts that generate the images for the pages built to bring a client search traffic.",
    facts: ["Not an agent, just prompts", "Images for search pages"],
  },
  {
    id: "cost",
    title: "A cost tracker that counts every token",
    where: "Gushwork",
    year: "2026",
    mine: false,
    made: "I worked on the tool that works out what our AI work costs: the tokens each run used, how many of them were cached, and the live price of each model.",
    story: "No agents here, just careful plumbing, so nobody has to guess what the AI work costs. Where a number is an estimate, it says so.",
    facts: ["Tokens and cached tokens", "Live model prices", "Estimates labelled"],
  },
  {
    id: "recap",
    title: "Agent Wrapped: your year with agents as one image",
    where: "My own",
    year: "2026",
    mine: true,
    made: "A page that gives your coding agent one line to run. It counts its own work and the tools connected to it, day by day, and draws your year as a single card.",
    facts: ["Made on your computer", "2 to 5 tools", "Only counts are saved"],
    links: [{ label: "Make yours", href: "/agent-wrapped/" }],
  },
  {
    id: "meditally",
    title: "Meditally, the first pharmacy prototype",
    where: "My own, during a fellowship",
    mine: true,
    made: "A prototype I made to put a small pharmacy's stock on a screen. DawaDaar grew out of the same idea.",
    facts: ["Prototype", "Inventory"],
    links: [{ label: "Open it", href: "https://meditally.netlify.app/" }],
  },
  {
    id: "thesis",
    title: "A point of sale for rural pharmacies, on paper first",
    where: "Indian Network for Impact",
    mine: false,
    made: "I helped make the case for a simple point of sale that rural pharmacies could really use, through interviews and prototype tests.",
    story: "The work looked at how stock is tracked in rural pharmacies and where a lightweight tool, built on what shops already use, could help.",
    facts: ["Interviews", "Prototypes", "A written thesis"],
  },
  {
    id: "dscoin",
    title: "DSCoin, a blockchain from scratch",
    where: "My own",
    mine: true,
    made: "A blockchain I wrote to learn how one works, with transactions and smart contracts.",
    facts: ["From scratch", "Smart contracts"],
    links: [{ label: "GitHub", href: "https://github.com/AnimeshJhawar/DS_Coin" }],
  },
  {
    id: "dweb",
    title: "The diagnostics site, rebuilt",
    where: "Tata 1mg",
    year: "2024",
    mine: false,
    made: "I was the product manager on the redesign of the desktop lab-test booking journey, from home to checkout, with a lean team.",
    story: "We started with a UX audit, moved the things that build trust to where people look, and reworked search, the test page and checkout. Conversion, search traffic and paid marketing all got better.",
    facts: ["10k+ daily users", "+6% conversion", "+10 points CSAT"],
  },
  {
    id: "reports",
    title: "Lab reports that arrive in parts",
    where: "Tata 1mg",
    year: "2024",
    mine: false,
    made: "I worked on partial reports for multi-test packages and on automated callouts for critical results.",
    story: "People kept asking where their report was. Sending the ready parts early answered that, saved the support team a great deal of time, and kept us within government norms.",
    facts: ["4,000+ reports automated", "20,000 support hours saved", "18% fewer queries"],
  },
  {
    id: "comms",
    title: "Fewer, better order messages",
    where: "Tata 1mg",
    mine: false,
    made: "I worked on redesigning the messages a quick-commerce order sends, and on the dashboards that watch them.",
    story: "A clear message flow replaced a pile of repeated push notifications. It cost less to run and was calmer for the customer.",
    facts: ["₹10L saved a year", "55% fewer messages"],
  },
];

export const roles = [
  {
    title: "Product Manager @ Gushwork",
    summary: "Ads, a sales rep and keyword research done by AI agents, and the tools that measure what they cost.",
    period: "Apr 2026 – Now",
    status: "Full Time",
    location: "Bengaluru, India",
    fullDescription: "Gushwork helps industrial small businesses get found and win customers. I work on its AI products end to end: talking to customers, writing the PRD, building the first prototype myself with coding agents, and then shipping alongside engineers.",
    achievements: [
      "Took Gushwork Ads, a managed Meta ads product for B2B firms, from idea to live clients",
      "Designed and built an AI sales rep that calls and emails each client's new leads and hands over the interested ones",
      "Lead contributor on the agentic keyword research pipeline that plans what a client's pages should target",
      "Built internal tools along the way: an AI cost dashboard, a delivery tracker and an in-house support desk",
      "Work test-first: replays on real cases, blind comparisons and human-labelled sets before a change ships"
    ],
    skills: ["AI Agents", "0 → 1 Product", "Evals", "Prototyping", "Customer Discovery", "Cost Optimisation"],
    link: "https://www.gushwork.ai"
  }
];

export interface Experience {
  company: string;
  title: string;
  duration: string;
  summary: string;
  location: string;
  fullDescription: string;
  achievements: string[];
  skills: string[];
  link?: string;
}

export const experiences: Experience[] = [
  {
    company: "Tata 1mg",
    title: "Associate Product Manager",
    duration: "Jul 2024 – Mar 2026",
    summary: "Lab test booking, health reports and order communications for millions of users.",
    location: "Gurugram, India",
    fullDescription: "Led the complete desktop web revamp for lab test bookings, impacting 5M+ users. Reimagined how users discover, book and access their health reports, and worked on internal order management systems to make the supply chain more efficient.",
    achievements: [
      "Spearheaded lab test booking flow redesign affecting 5M+ monthly users",
      "Released automated partial reports and critical callouts, saving 20,000 CX hours a year",
      "Redesigned quick commerce communications, cutting messages by 55% and saving ₹10L annually",
      "Built dashboards for monitoring communication performance and supply chain metrics",
      "Ran A/B tests across product features with engineering, design and operations"
    ],
    skills: ["Product Strategy", "User Research", "A/B Testing", "Supply Chain Optimization", "Healthcare UX", "Cross-functional Leadership"],
    link: "https://www.1mg.com/labs"
  },
  {
    company: "Indian Network for Impact",
    title: "Fellow",
    duration: "2025",
    summary: "Bridging healthcare & technology for social impact.",
    location: "Remote",
    fullDescription: "Developed Meditally, a POS application designed for rural pharmacies to improve inventory management in underserved healthcare markets. It addresses gaps in pharmaceutical supply chain management in rural India.",
    achievements: [
      "Designed and developed Meditally POS system for rural pharmacy inventory management",
      "Conducted extensive field research in rural pharmacy operations across 3 states",
      "Built user-friendly interface considering low digital literacy constraints",
      "Implemented offline-first architecture for areas with poor connectivity",
      "Established partnerships with 50+ rural pharmacies for pilot deployment"
    ],
    skills: ["Social Impact", "Rural Healthcare", "POS Systems", "Inventory Management", "User Research", "Product Development"],
    link: "https://meditally.lovable.app"
  },
  {
    company: "Crackle Technologies",
    title: "Product Development Intern",
    duration: "Jan 2024 – May 2024",
    summary: "Part of the founding team, and developed ML model for ad quality.",
    location: "New Delhi, India",
    fullDescription: "Worked on building data-driven ad-tech solutions by developing a BERT-based machine learning model to evaluate app quality, improving ad performance by 30%. Conducted market analysis of SSPs and DSPs, identified differentiating features, and optimized header bidding strategies to boost revenue by 15%.",
    achievements: [
      "Developed BERT-based machine learning model for app quality assessment, boosting ad performance by 30%",
      "Conducted competitive analysis of top SSPs and DSPs, identifying 10+ unique features for platform enhancement",
      "Optimized and refined header bidding strategies, achieving a 15% increase in CPM and revenue potential"
    ],
    skills: ["Machine Learning", "AdTech", "BERT", "Competitive Analysis", "Header Bidding", "Revenue Optimization"],
    link: "https://www.linkedin.com/company/crackletech/"
  },
  {
    company: "Samsung Research & Development Institute",
    title: "Developer Automation Intern",
    duration: "May 2023 – Jun 2023",
    summary: "Built automation utilities and test suites to improve API validation.",
    location: "New Delhi, India",
    fullDescription: "Designed and implemented automation tools to streamline API testing workflows. Created 40+ utility functions and 12 specialized test suites to validate diverse scenarios, significantly enhancing extensibility and reliability. Leveraged the TestNG framework to accelerate processing, achieving a 70% efficiency gain over manual test execution.",
    achievements: [
      "Constructed 40+ utility functions to streamline field additions and improve test case extensibility",
      "Developed 12 specialized test suites for diverse scenarios, rigorously validating API calls",
      "Leveraged TestNG framework to boost test case processing time, achieving 70% efficiency gain over manual execution"
    ],
    skills: ["Automation", "API Testing", "TestNG", "Java", "Software Development", "Process Efficiency"]
  }
];

export type Project = {
  name: string;
  impact: string;
  demoLink?: string;
  videoLink?: string;
  githubLink?: string;
  caseStudyLink?: string;
};

export const caseStudies: Project[] = [
  {
    name: "Tata 1mg Personalization",
    impact: "Enhanced personalization for users on the 1mg app to improve user experience and engagement.",
    caseStudyLink: "https://drive.google.com/file/d/16_l4Ec_nga0X_BlZDzW3lCQDJR_4jAdu/view?usp=sharing",
  },
  {
    name: "Business Mela Competition by Recruit",
    impact: "Business opportunities creation and management mechanism for Medium Small Scale Enterprises.",
    caseStudyLink: "#",
  },
  {
    name: "Groww Campus Recruitment Deck",
    impact: "Strategic product case study for campus recruitment at Groww.",
    caseStudyLink: "https://drive.google.com/file/d/1xFn2sjJgE8ww9UxzIsqiOP7rnGYxYkan/view?usp=sharing",
  },
  {
    name: "Flipkart Campus Recruitment Deck", 
    impact: "Product strategy and analysis for Flipkart recruitment process.",
    caseStudyLink: "https://drive.google.com/file/d/1yY9feLpPM6FsWUZGxvlGUb8QgxQY6zX/view?usp=sharing",
  },
];

export const awards = [
  {
    name: "Thinking Competition - First Runner Up",
    detail: "Issued by Indian Network For Impact",
    year: "Dec 2024",
  },
   {
    name: "McKinsey Forward Graduate",
    detail: "Issued by McKinsey & Company",
    year: "Jul 2025",
  },
  {
    name: "Business Mela Contest Winner",
    detail: "Issued by Recruit Co.Pvt. Ltd and IIT Delhi",
    year: "May 2024",
  },
  {
    name: "Best House Secretary Award",
    detail: "Issued by Board of Hostel Management, IIT Delhi",
    year: "May 2024",
  },
  {
    name: "Cumulative Outstanding Contribution to Hostel Activities",
    detail: "Issued by Indian Institute of Technology, Delhi",
    year: "May 2024",
  },
  {
    name: "Pride of Alumni Relations",
    detail: "Issued by Student Alumni Relations, IIT Delhi",
    year: "May 2024",
  },
  {
    name: "Best Maintenance Secretary",
    detail: "Issued by Board of Hostel Management, IIT Delhi",
    year: "May 2023",
  },
  {
    name: "Outstanding Contribution to Club",
    detail: "Issued by Student Alumni Relations, IIT Delhi",
    year: "May 2023",
  }
];

export const educationData = [
  {
    institution: "IIT Delhi",
    degree: "B.Tech in Electrical Engineering",
    duration: "2020-24",
    details: {
      leadership: [
        "Deputy General Secretary, Student Alumni Relations (2023–24)",
        "House Secretary, Kumaon House (2023–24)", 
        "Outreach Coordinator, Student Alumni Relations (2022–23)",
        "Maintenance Secretary, Kumaon House (2022–23)"
      ],
      welfare: [
        "Student Mentor, Board for Student Welfare (2022–23)",
        "Head Volunteer, Office of Career Services (2022–23)",
        "Representative (a.k.a. bablu), Board for Student Welfare (2021–22)"
      ],
      cultural: [
        "Production Head, IIT Delhi On Air (2021–22)",
        "Publicity Activity Head, Tryst (2021–22)",
        "Member, Ankahi: Dramatics Society",
        "Member, Timeline: Photography Society"
      ],
      technical: [
        "Frontend Developer, NSS",
        "Frontend Developer, Devclub"
      ]
    }
  },
  {
    institution: "Department of Management Studies, IIT Delhi", 
    degree: "Minor Degree Business Management",
    duration: "2023-24",
    details: {
      courses: [
        "Managerial Accounting and Financial Management",
        "Marketing Management", 
        "Organizational and People Management",
        "Managing Operations",
        "Financial Institutions and Markets",
        "Financial Mathematics",
        "Management of Small and Medium Scale Industries"
      ]
    }
  },
  {
    institution: "Kendriya Vidyalaya",
    degree: "SSC, Class 12", 
    duration: "2019",
    details: {
      grade: "95.8%",
      achievements: [
        "District Rank 1 in Class 12 examinations",
        "CBSE Merit Certificate for securing a perfect 100 in Informatics Practices (Top 0.1% nationally)",
        "School President",
        "Maths Olympiad – State Stage"
      ]
    }
  },
  {
    institution: "Kendriya Vidyalaya",
    degree: "HSC, Class 10",
    duration: "2017", 
    details: {
      grade: "10/10 CGPA",
      achievements: [
        "KV Bhopal Zone Merit Award",
        "Green Olympiad State Merit Award", 
        "District Top Rank"
      ]
    }
  }
];

// A card can carry a real photo. Only freely licensed ones, each with its credit.
type LifeItem = { name: string; why: string; image?: string; alt?: string; credit?: string };
export const lifeTopics: { title: string; content: { title: string; items: LifeItem[] } }[] = [
  {
    title: "🎥 Cinema Love",
    content: {
      title: "Stories That Inspire",
      items: [
        { name: "KGF 2", image: "/life/yash.jpg", alt: "Yash, the lead actor, at a KGF Chapter 2 promotion in Chennai", credit: "Photo: Silverscreen Media Inc., CC BY-SA 3.0, Wikimedia Commons", why: "How cinema can present a new, larger-than-life immersive world, where every detail is well thought out and creative." },
        { name: "Money Heist", image: "/life/morte.jpg", alt: "Álvaro Morte, who plays the Professor", credit: "Photo: Pedro J Pacheco, CC BY-SA 4.0, Wikimedia Commons", why: "A masterclass in narrative power – how the director tricks the audience, shifts sympathies, and redefines heroes through screenplay." },
        { name: "The Social Network", image: "/life/zuck.jpg", alt: "Mark Zuckerberg, whose story the film tells", credit: "Photo: The White House, public domain", why: "Product strategy lessons from Zuck’s journey and execution under pressure." },
        { name: "Steve Jobs", image: "/life/jobs.jpg", alt: "Steve Jobs holding a phone on stage", credit: "Photo: Matthew Yohe, CC BY-SA 3.0, Wikimedia Commons", why: "Vision meets execution storytelling – shaping ideas into revolutionary products." }
      ]
    }
  },
  {
    title: "📚 New-Age Reading",
    content: {
      title: "Currently Reading Stack",
      items: [
        { name: "Bhagavad Gita", image: "/life/gita.jpg", alt: "A 19th century illustrated Sanskrit page of the Bhagavad Gita, with Krishna and Arjuna on a chariot", credit: "19th century manuscript, public domain", why: "Timeless lessons on duty, clarity of thought, and decision-making under dilemmas." },
        { name: "Atomic Habits", image: "/life/clear.jpg", alt: "James Clear, the author, speaking", credit: "Photo: James Clear, CC BY-SA 4.0, Wikimedia Commons", why: "Building systems for continuous improvement through small, compounding actions." },
        { name: "The Power of Your Subconscious Mind", why: "Harnessing inner thought processes to build confidence and focus." },
        { name: "Hooked", why: "Building habit-forming products by understanding human psychology." }
      ]
    }
  },
  {
    title: "🎮 Play & Sports",
    content: {
      title: "Games & Sports Philosophy",
      items: [
        { name: "Football", image: "/life/football.jpg", alt: "Two football teams lined up before a match", credit: "Photo: Krish Dulal, CC BY-SA 3.0, Wikimedia Commons", why: "Teamwork, strategy, and adapting quickly in dynamic situations." },
        { name: "Gym", image: "/life/gym.jpg", alt: "A lifter on a bench press, seen from above", credit: "Photo: US Marine Corps, public domain", why: "Discipline, consistency, and incremental growth mindset." },
        { name: "Table Tennis", image: "/life/tt.jpg", alt: "Two players in a table tennis match", credit: "Photo: Pierre-Yves Beaudouin, CC BY-SA 3.0, Wikimedia Commons", why: "Quick decision-making under pressure and reflex training." },
        { name: "Random Insta Ad Games", why: "Exploring quick design psychology – downloading, playing, then deleting reveals user retention challenges." }
      ]
    }
  },
  {
    title: "🎨 Creative Projects",
    content: {
      title: "Team Building & Events",
      items: [
        { name: "Swarnleela (Golden Jubilee)", why: "Complex stakeholder management & cultural storytelling." },
        { name: "50th Birthday Celebration", why: "Personalized experience design & surprise choreography." },
        { name: "Team Offsites", why: "Building psychological safety and keeping the team connected through creativity." },
        { name: "Organizing Ideas", why: "Enjoying the process of planning and executing events that keep the team together." }
      ]
    }
  }
];

export const systems = [
  {
    title: "Test Before Deciding",
    short: "Test first",
    description: "No change ships on a hunch. It gets replayed on real cases and compared blind first.",
    diagram: "test-first",
    metrics: ["Replay", "Blind A/B", "Human labels"]
  },
  {
    title: "Building With AI Agents",
    short: "Build with agents",
    description: "I write the spec and review the result. Coding agents do the building in between.",
    diagram: "agents",
    metrics: ["Spec", "Build", "Review"]
  },
  {
    title: "Cost per Good Result",
    short: "Cost per result",
    description: "A model is judged on quality and price together, never on either one alone.",
    diagram: "cost",
    metrics: ["Quality", "Price", "Speed"]
  },
  {
    title: "Discovery That Returns Facts",
    short: "Fact-first discovery",
    description: "Every customer question must come back with a name, a number, a date or a real instance.",
    diagram: "discovery",
    metrics: ["A name", "A number", "A date"]
  }
];

export const socialPlatforms = [
  {
    name: 'LinkedIn',
    description: 'Work updates',
    url: 'https://www.linkedin.com/in/animeshjhawar/',
  },
  {
    name: 'YouTube', 
    description: 'More about my life',
    url: 'https://www.youtube.com/@beingaakrshit',
  },
  {
    name: 'Behance Portfolio',
    description: 'Design work and case studies',
    url: 'https://www.behance.net/animeshjhawar',
  },
  {
    name: 'GitHub',
    description: 'My code',
    url: 'https://github.com/AnimeshJhawar',
  }
];
