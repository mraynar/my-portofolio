// Default editorial profile settings and workflow steps
export const PERSONAL_INFO = {
  name: "Muhammad Raynar Hammam",
  shortName: "Muhammad Raynar",
  role: "Web & Mobile Developer",
  university: 'UPN "Veteran" Jawa Timur',
  location: "Surabaya, Indonesia",
  timezone: "WIB (UTC+7)",
  status: "Available for freelance projects",
  email: "raynarham23@gmail.com",
  github: "https://github.com/mraynar",
  linkedin: "https://linkedin.com/in/mraynar",
  instagram: "https://instagram.com/mraynarr",
  cvUrl:
    "https://drive.google.com/file/d/1pq52Be_s4RBNsxYBBS2YEAFgtYxQjrbi/view?usp=sharing",
  avatar: "",
  connectAvatar: "",
  heroHeadlineEn: "I build web and mobile apps that solve real business problems.",
  heroHeadlineId:
    "Saya membangun aplikasi web dan mobile untuk menyelesaikan masalah bisnis nyata.",
  heroSubheadlineEn:
    "I'm Muhammad Raynar Hammam, a Web & Mobile Developer based in Surabaya partnering with founders and teams to ship dependable products.",
  heroSubheadlineId:
    "Saya Muhammad Raynar Hammam, Web & Mobile Developer di Surabaya yang bermitra dengan founder dan tim untuk menghadirkan produk andal.",
  heroMetaEn: "Web & Mobile Engineering",
  heroMetaId: "Rekayasa Web & Mobile",
  valueProp:
    "I'm Muhammad Raynar Hammam, a Web & Mobile Developer based in Surabaya partnering with founders and teams to ship dependable products.",
  aboutP1:
    "I study Information Systems at UPN \"Veteran\" Jawa Timur and build full-stack web applications, cross-platform mobile apps, and practical AI integrations.",
  aboutP2:
    "My technical path started in vocational software engineering at SMKN 2 Surabaya, where I built a foundation in structured programming, relational databases, and shipping maintainable interfaces.",
  aboutP3:
    "I approach engineering through business clarity first: understanding operational bottlenecks, scoping clean deliverables, and shipping software teams can actually rely on.",
  aboutBusinessMindset:
    "Good software earns its keep when it removes manual friction, keeps data trustworthy, and helps a business serve customers faster.",
  aboutBusinessMindsetId:
    "Perangkat lunak yang baik bernilai ketika ia menghilangkan hambatan manual, menjaga integritas data, dan mempercepat layanan bisnis.",
  principleTitle: "Engineering & Business Approach",
  principleQuote:
    "Ship maintainable software rooted in real business workflows.",
};

export const NAV_LINKS = [
  { id: "about", label: "About", labelId: "Tentang", href: "/#about" },
  { id: "work", label: "Work", labelId: "Karya", href: "/#work" },
  {
    id: "experience",
    label: "Experience",
    labelId: "Pengalaman",
    href: "/#experience",
  },
  { id: "connect", label: "Connect", labelId: "Terhubung", href: "/#connect" },
];

export const DEFAULT_SERVICES = [
  {
    id: "svc-web",
    slug: "web-applications",
    title: "Web applications",
    titleId: "Aplikasi web",
    deliverable:
      "Full-stack React and Next.js web applications, internal dashboards, and custom admin workflows.",
    deliverableId:
      "Aplikasi web React dan Next.js full-stack, dasbor operasional, serta alur kerja admin.",
    outcome:
      "Production-ready web software with role-based access, structured APIs, and responsive UI.",
    outcomeId:
      "Perangkat lunak web siap pakai dengan kontrol akses, API rapi, dan UI responsif.",
    order_index: 1,
    status: "published",
  },
  {
    id: "svc-mobile",
    slug: "mobile-applications",
    title: "Mobile applications",
    titleId: "Aplikasi mobile",
    deliverable:
      "Cross-platform Android and iOS builds engineered with Flutter and React Native.",
    deliverableId:
      "Aplikasi lintas platform Android dan iOS menggunakan Flutter dan React Native.",
    outcome:
      "Dependable mobile applications connected to cloud backends, offline states, and clean handoff.",
    outcomeId:
      "Aplikasi mobile andal yang terhubung ke backend cloud dan siap rilis.",
    order_index: 2,
    status: "published",
  },
  {
    id: "svc-ai",
    slug: "ai-integration",
    title: "AI integration",
    titleId: "Integrasi AI",
    deliverable:
      "Document OCR, retrieval pipelines, and scoped LLM features integrated into existing systems.",
    deliverableId:
      "Otomasi OCR dokumen, pipeline pencarian RAG, dan fitur LLM pada sistem yang ada.",
    outcome:
      "Practical workflow automation built to cut manual data entry and speed up lookups.",
    outcomeId:
      "Alur otomasi terukur untuk memangkas input manual dan mempercepat pencarian data.",
    order_index: 3,
    status: "published",
  },
];

export const WORKFLOW_STEPS = [
  {
    step: "01",
    key: "discover",
    title: "Discover",
    titleId: "Eksplorasi",
    description:
      "Align on business constraints, user workflows, scope boundaries, and success criteria before writing code.",
    descriptionId:
      "Menyelaraskan kebutuhan bisnis, alur pengguna, batasan ruang lingkup, dan target sebelum menulis kode.",
  },
  {
    step: "02",
    key: "design",
    title: "Design",
    titleId: "Perancangan",
    description:
      "Map the data model, system architecture, and clear UI flows so every screen serves a concrete task.",
    descriptionId:
      "Merancang skema data, arsitektur sistem, dan alur antarmuka agar tiap layar fokus pada tugas nyata.",
  },
  {
    step: "03",
    key: "build",
    title: "Build",
    titleId: "Implementasi",
    description:
      "Develop in iterative milestones with clean code, responsive layouts, and regular progress previews.",
    descriptionId:
      "Membangun bertahap dengan kode rapi, tampilan responsif di semua layar, dan pratinjau berkala.",
  },
  {
    step: "04",
    key: "handover",
    title: "Handover",
    titleId: "Serah Terima",
    description:
      "Deliver tested builds, deployment setup, documentation, and walkthroughs so your team runs independently.",
    descriptionId:
      "Menyerahkan build teruji, setup deployment, dokumentasi, dan panduan agar tim siap beroperasi.",
  },
];
