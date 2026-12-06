// Preset courses shown on the home page.
// `key` matches the key the old Vite app used in localStorage (lower-case, no spaces),
// so progress saved by the old site still lines up.

export const CATALOG = [
  {
    id: "languages",
    line: "amber",
    title: "Core languages",
    blurb: "Pick one, learn it properly, and everything else gets easier.",
    courses: [
      { slug: "javascript", key: "javascript", name: "JavaScript", icon: "SiJavascript", tag: "Web · scripting" },
      { slug: "python", key: "python", name: "Python", icon: "SiPython", tag: "General purpose" },
      { slug: "java", key: "java", name: "Java", icon: "SiOpenjdk", tag: "Backend · Android" },
      { slug: "cpp", key: "c++", name: "C++", icon: "SiCplusplus", tag: "Systems · DSA" },
      { slug: "c", key: "c", name: "C", icon: "SiC", tag: "Systems" },
      { slug: "go", key: "go", name: "Go", icon: "SiGo", tag: "Cloud · services" },
      { slug: "ruby", key: "ruby", name: "Ruby", icon: "SiRuby", tag: "Web" },
      { slug: "rust", key: "rust", name: "Rust", icon: "SiRust", tag: "Systems · safety" },
      { slug: "swift", key: "swift", name: "Swift", icon: "SiSwift", tag: "iOS · macOS" },
      { slug: "typescript", key: "typescript", name: "TypeScript", icon: "SiTypescript", tag: "Typed JavaScript" },
    ],
  },
  {
    id: "web-mobile",
    line: "blue",
    title: "Web and mobile",
    blurb: "Ship things people can open in a browser or install on a phone.",
    courses: [
      { slug: "full-stack-web-development", key: "fullstackwebdevelopment", name: "Full-stack web development", icon: "Layers", tag: "Frontend + backend" },
      { slug: "frontend-development-with-react", key: "frontenddevelopmentwithreact", name: "Frontend with React", icon: "SiReact", tag: "UI engineering" },
      { slug: "backend-development-with-nodejs", key: "backenddevelopmentwithnodejs", name: "Backend with Node.js", icon: "SiNodedotjs", tag: "APIs · servers" },
      { slug: "mobile-app-development-with-flutter", key: "mobileappdevelopmentwithflutter", name: "Mobile apps with Flutter", icon: "SiFlutter", tag: "Cross-platform" },
      { slug: "progressive-web-apps", key: "progressivewebapps", name: "Progressive web apps", icon: "SiPwa", tag: "Offline-first web" },
    ],
  },
  {
    id: "ai-ml",
    line: "plum",
    title: "AI and machine learning",
    blurb: "From statistics to models that see, read and generate.",
    courses: [
      { slug: "artificial-intelligence", key: "artificialintelligence", name: "Artificial intelligence", icon: "Cpu", tag: "Foundations" },
      { slug: "machine-learning", key: "machinelearning", name: "Machine learning", icon: "SiTensorflow", tag: "Models · data" },
      { slug: "deep-learning", key: "deeplearning", name: "Deep learning", icon: "SiPytorch", tag: "Neural networks" },
      { slug: "natural-language-processing", key: "naturallanguageprocessing", name: "Natural language processing", icon: "SiHuggingface", tag: "Text · LLMs" },
      { slug: "computer-vision", key: "computervision", name: "Computer vision", icon: "SiOpencv", tag: "Images · video" },
    ],
  },
  {
    id: "security",
    line: "red",
    title: "Security and networks",
    blurb: "How machines talk to each other, and how to keep that safe.",
    courses: [
      { slug: "computer-networks", key: "computernetworks", name: "Computer networks", icon: "Network", tag: "TCP/IP · routing" },
      { slug: "cybersecurity-fundamentals", key: "cybersecurityfundamentals", name: "Cybersecurity fundamentals", icon: "ShieldCheck", tag: "Threats · defence" },
      { slug: "ethical-hacking-and-penetration-testing", key: "ethicalhackingandpenetrationtesting", name: "Ethical hacking", icon: "SiKalilinux", tag: "Pen testing" },
      { slug: "cryptography", key: "cryptography", name: "Cryptography", icon: "KeyRound", tag: "Ciphers · keys" },
      { slug: "network-security", key: "networksecurity", name: "Network security", icon: "SiWireshark", tag: "Firewalls · IDS" },
    ],
  },
  {
    id: "data-cloud",
    line: "teal",
    title: "Data and cloud",
    blurb: "Store it, move it, analyse it, run it somewhere else.",
    courses: [
      { slug: "data-science", key: "datascience", name: "Data science", icon: "SiPandas", tag: "Analysis · stats" },
      { slug: "big-data-analytics", key: "bigdataanalytics", name: "Big data analytics", icon: "SiApachespark", tag: "Spark · pipelines" },
      { slug: "cloud-computing-with-aws", key: "cloudcomputingwithaws", name: "Cloud computing with AWS", icon: "Cloud", tag: "Infrastructure" },
      { slug: "devops-and-continuous-integration", key: "devopsandcontinuousintegration", name: "DevOps and CI/CD", icon: "SiDocker", tag: "Pipelines · containers" },
      { slug: "internet-of-things", key: "internetofthings", name: "Internet of things", icon: "SiArduino", tag: "Hardware · sensors" },
    ],
  },
];

export const ALL_COURSES = CATALOG.flatMap((section) =>
  section.courses.map((c) => ({ ...c, section: section.title, line: section.line }))
);

export function slugify(text) {
  return String(text)
    .trim()
    .toLowerCase()
    .replace(/\+/g, "p")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function titleFromSlug(slug) {
  const words = slug.split("-").filter(Boolean);
  if (!words.length) return slug;
  const s = words.join(" ");
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** Resolve a URL slug (preset or free text) to { slug, key, name }. */
export function resolveCourse(rawSlug) {
  const slug = decodeURIComponent(String(rawSlug || "")).toLowerCase();
  const preset = ALL_COURSES.find((c) => c.slug === slug || c.key === slug);
  if (preset) return { slug: preset.slug, key: preset.key, name: preset.name, icon: preset.icon, line: preset.line, section: preset.section };
  return { slug, key: slug.replace(/-/g, ""), name: titleFromSlug(slug), icon: null, line: "blue", section: "Custom route" };
}

/** Old progress keys look like "fullstackwebdevelopment"; find a nice name + link. */
export function courseFromKey(key, savedTitle) {
  const preset = ALL_COURSES.find((c) => c.key === key);
  if (preset) return { slug: preset.slug, name: savedTitle || preset.name };
  return { slug: key, name: savedTitle || key.charAt(0).toUpperCase() + key.slice(1) };
}
