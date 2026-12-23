// Default project dataset supporting editorial case studies and ownership types
export const PROJECTS = [
  {
    id: "portal-ukm-penalaran",
    title: "Portal Digital UKM Penalaran & Penelitian",
    label: "Web App",
    projectType: "Personal",
    year: "2024",
    categoryColor: "green",
    image: "",
    featured: true,
    status: "published",
    badges: ["WordPress Engine", "PHP", "MySQL", "UI/UX Design"],
    problem:
      "Student research proposals and event documentation were scattered across disconnected forms with no central archive.",
    solution:
      "Built an organization web portal uniting a research directory, competition calendar, and member repository.",
    impact:
      "Centralized research archives and sped up internal competition document verification.",
    repo: null,
    repoNotice: "Private Repository",
    demoUrl: null,
    caseStudy: {
      client: "Campus Organization",
      role: "Web & IT Staff",
      duration: "2024",
      background:
        "Student research proposals and competition announcements lived across separate forms without structured search.",
      solution:
        "Built a modular portal with hierarchical taxonomy categories and caching for fast mobile and desktop access.",
      architecture: [
        "Customized PHP portal with structured relational taxonomy.",
        "Role-scoped authoring permissions for research staff.",
      ],
      challenges:
        "Designing role-based publishing permissions so research staff could post drafts safely.",
      keyResults:
        "Adopted as the primary research archive and information hub for campus members.",
    },
  },
  {
    id: "temuaksi-mobile",
    title: "TemuAksi - Social Volunteering Mobile Platform",
    label: "Mobile App",
    projectType: "Personal",
    year: "2024",
    categoryColor: "yellow",
    image: "",
    featured: true,
    status: "published",
    badges: ["Flutter", "Firebase Auth", "Firestore", "Google Sign-In"],
    problem:
      "Local social initiative organizers lacked a trusted platform to match volunteers with domain-specific community actions.",
    solution:
      "Developed a cross-platform mobile application with interest-based event discovery and one-tap Google authentication.",
    impact:
      "Streamlined volunteer onboarding and event participation tracking in a unified mobile flow.",
    repo: null,
    repoNotice: "Private Team Repository",
    demoUrl: null,
    caseStudy: {
      client: "Student Product Initiative",
      role: "Mobile Frontend & Firebase Developer",
      duration: "2024",
      background:
        "Volunteers and community organizers relied on manual spreadsheets to coordinate local social campaigns.",
      solution:
        "Implemented a Flutter app separated cleanly by state management and backed by Cloud Firestore.",
      architecture: [
        "Flutter mobile client with modular state management.",
        "Firebase Authentication with Google Sign-In and Cloud Firestore persistence.",
      ],
      challenges:
        "Maintaining clean responsive layouts across varied Android screen ratios.",
      keyResults:
        "Delivered a working cross-platform prototype validated in product usability testing.",
    },
  },
  {
    id: "griya-asri-kos",
    title: "Boarding House billing & Management System",
    label: "Web App",
    projectType: "Client",
    year: "2025",
    categoryColor: "blue",
    image: "",
    featured: true,
    status: "draft",
    badges: ["Laravel", "Tailwind CSS", "Midtrans", "MySQL"],
    problem:
      "Monthly room billing and payment reconciliation relied on manual notes and messaging receipts, causing ledger mismatches.",
    solution:
      "Built an integrated web platform automating room tracking, recurring invoices, and payment gateway verification.",
    impact:
      "Replaced manual receipt checks with automated billing status updates.",
    repo: null,
    repoNotice: "Client Project",
    demoUrl: null,
    caseStudy: {
      client: "Private Property Owner (Anonymized)",
      role: "Full-Stack Web Developer",
      duration: "2025",
      background:
        "Property billing relied on manual spreadsheets and chat receipts across monthly billing cycles.",
      solution:
        "Engineered a Laravel MVC application with Snap webhook handling and room occupancy state.",
      architecture: [
        "Laravel relational backend with MySQL invoice ledger.",
        "Webhook-driven payment status synchronization and Tailwind CSS responsive UI.",
      ],
      challenges:
        "Handling pending payment states without double-locking rooms before settlement.",
      keyResults:
        "Automated invoice reconciliation and eliminated manual transfer proof checks.",
    },
  },
  {
    id: "shopping-kuy",
    title: "Shopping Kuy - Pre-Loved C2C Marketplace",
    label: "Web App",
    projectType: "Personal",
    year: "2024",
    categoryColor: "blue",
    image: "",
    featured: true,
    status: "published",
    badges: ["Laravel", "React", "RajaOngkir API", "MySQL"],
    problem:
      "Campus peer-to-peer apparel sales struggled with manual shipping fee estimates and unverified bank transfers.",
    solution:
      "Built a web marketplace pairing domestic courier rate calculation with structured checkout tracking.",
    impact:
      "Enabled transparent shipping estimates and structured order statuses for buyers and sellers.",
    repo: null,
    repoNotice: "Academic Project",
    demoUrl: null,
    caseStudy: {
      client: "Academic Project",
      role: "Full-Stack Developer",
      duration: "2024",
      background:
        "Student buyers and sellers coordinated shipping estimates manually before checkout.",
      solution:
        "Connected a React storefront to a Laravel API and live domestic courier endpoints.",
      architecture: [
        "React SPA consuming Laravel REST endpoints.",
        "Live courier tariff lookup during checkout calculation.",
      ],
      challenges:
        "Keeping checkout calculations responsive while fetching external courier quotes.",
      keyResults:
        "Completed end-to-end marketplace flow with automated order verification.",
    },
  },
  {
    id: "rent-car-b2b",
    title: "Fleet Reservation & Scheduling System",
    label: "Web App",
    projectType: "Client",
    year: "2024",
    categoryColor: "blue",
    image: "",
    featured: false,
    status: "draft",
    badges: ["Laravel", "Bootstrap 5", "Midtrans", "MySQL"],
    problem:
      "Vehicle rental scheduling risked overlapping reservations when tracked manually across date ranges.",
    solution:
      "Implemented conflict-checked booking validation and a centralized availability calendar.",
    impact:
      "Prevented overlapping vehicle bookings across rental, available, and maintenance states.",
    repo: null,
    repoNotice: "Private Repository",
    demoUrl: null,
    caseStudy: {
      client: "Private Rental Business (Anonymized)",
      role: "Backend & System Analyst",
      duration: "2024",
      background:
        "Manual fleet logs introduced scheduling overlaps on peak rental weekends.",
      solution:
        "Built date-range availability queries and fleet status views in Laravel.",
      architecture: [
        "Laravel 9 backend with date-range overlap validation.",
        "Monthly revenue and fleet utilization summaries.",
      ],
      challenges:
        "Handling edge-case date range boundaries on overlapping reservations.",
      keyResults:
        "Standardized unit status tracking across available, rented, and service states.",
    },
  },
  {
    id: "si-paling-uiux",
    title: "Si Paling - Public Facility Reporting App",
    label: "UI/UX Design",
    projectType: "Personal",
    year: "2024",
    categoryColor: "red",
    image: "",
    featured: false,
    status: "published",
    badges: ["Figma", "Design System", "User Research", "Wireframing"],
    problem:
      "Citizens avoided reporting broken public facilities due to multi-step forms with no status visibility.",
    solution:
      "Designed a 3-step mobile reporting flow with automatic location capture and ticket progress tracking.",
    impact:
      "Produced an 18-screen interactive Figma system tested for accessible contrast.",
    repo: null,
    repoNotice: "Figma Prototype",
    demoUrl: null,
    caseStudy: {
      client: "Design Competition Entry",
      role: "UI/UX Designer",
      duration: "2024",
      background:
        "Civic reporting forms required heavy manual typing with poor status feedback.",
      solution:
        "Created an atomic Figma design system focused on accessible contrast and fast photo capture.",
      architecture: [
        "18-screen component system in Figma with clear typography hierarchy.",
        "Interactive ticket timeline prototype.",
      ],
      challenges:
        "Balancing compact mobile screens with legible status clarity.",
      keyResults:
        "Delivered a tested clickable prototype ready for engineering handoff.",
    },
  },
];
