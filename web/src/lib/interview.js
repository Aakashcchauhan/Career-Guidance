// Interview categories. Counts from the old site were invented, so they're gone;
// the page shows how many questions *you* have generated instead.

export const INTERVIEW_CATEGORIES = [
  {
    slug: "frontend",
    title: "Frontend development",
    icon: "LayoutTemplate",
    line: "blue",
    summary: "Frameworks, the browser and how interfaces stay fast.",
    description:
      "Building interactive interfaces: React and hooks, modern JavaScript, CSS layout, state management and performance work that interviewers love to dig into.",
    topics: ["React.js and hooks", "JavaScript ES6+", "CSS and responsive design", "State management", "Performance optimization"],
  },
  {
    slug: "backend",
    title: "Backend development",
    icon: "Server",
    line: "green",
    summary: "APIs, databases, auth and the servers behind them.",
    description:
      "Server-side programming: designing APIs, working with databases, authentication and security, Node.js and Express, and how backend systems are put together.",
    topics: ["API design", "Database systems", "Authentication and security", "Node.js and Express", "Server architecture"],
  },
  {
    slug: "dsa-cpp",
    title: "DSA in C++",
    icon: "Binary",
    line: "amber",
    summary: "Data structures and algorithms, written in C++.",
    description:
      "The core of most coding rounds: arrays to graphs, sorting to dynamic programming, with C++ and the STL as the working language.",
    topics: ["Arrays and strings", "Linked lists", "Trees and graphs", "Sorting and searching", "Dynamic programming", "Recursion and backtracking", "Greedy algorithms", "STL"],
  },
  {
    slug: "system-design",
    title: "System design",
    icon: "Boxes",
    line: "teal",
    summary: "Designing systems that scale and stay up.",
    description:
      "Large-scale design rounds: distributed systems, microservices, sharding, load balancing and caching, and how to talk through the trade-offs.",
    topics: ["Distributed systems", "Microservices", "Database sharding", "Load balancing", "Caching strategies"],
  },
  {
    slug: "behavioral",
    title: "Behavioral",
    icon: "MessagesSquare",
    line: "plum",
    summary: "Leadership, conflict and telling a good STAR story.",
    description:
      "The rounds people under-prepare for: leadership, conflict, projects and teamwork, answered with clear STAR-shaped stories.",
    topics: ["Leadership", "Conflict resolution", "Project management", "Team collaboration", "STAR method"],
  },
  {
    slug: "languages",
    title: "Language-specific",
    icon: "Code",
    line: "red",
    summary: "Python, Java, JavaScript, Go and C# in depth.",
    description:
      "Deep questions on a single language: idioms, memory and runtime behaviour, and best practices across Python, Java, JavaScript, Go and C#.",
    topics: ["Python", "Java", "JavaScript", "Go", "C# and .NET"],
  },
];

export function getCategory(slug) {
  return INTERVIEW_CATEGORIES.find((c) => c.slug === slug) || null;
}
